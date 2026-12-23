#!/usr/bin/env python3
"""Director's Brain & Story Vault RAG Tool (Gemini Embeddings 2 + 5-Lens Fresh Ideas + Gemini Helium).

Searches film directing concepts, scene blueprints, story structures, director styles,
and your own past scripts/plans using:
  1. Gemini Embeddings 2 (`gemini-embedding-2`, 1536-dim MRL, matched title/text & task/query format)
     via the official `google-genai` SDK when GEMINI_API_KEY is set.
  2. Automatic offline weighted lexical fallback when GEMINI_API_KEY is not set.

Also includes:
  - `remix`: 5-Lens Creative Remix Engine (Contrarian, Personal Story, Data/Evidence,
             Practical Playbook, What They Missed) powered by `gemini-helium` via Interactions API.
  - `plan`:  Retrieves best-fit directing grammar & 3D scene blueprints for a script/topic
             to accelerate Studio Visual Planning (`work/PLAN.md`).
  - `add`:   Adds your own story scripts, ideas, or shot plans into a persistent project vault.

Usage:
  python3 tools/director_rag.py search "midnight jeepney mystery reveal" [--category scene_blueprints] [--top-k 5]
  python3 tools/director_rag.py plan "script.txt or topic text" [--style "Filipino mystery comedy"] [--top-k 5]
  python3 tools/director_rag.py remix "topic or path/to/notes.txt" [--lang fil-PH]
  python3 tools/director_rag.py add "My Story Title" path/to/script.txt [--category user_stories] [--tags "jeepney,ep1"]
"""
import argparse
import hashlib
import json
import math
import os
import re
import sys

EMBED_MODEL = "gemini-embedding-2"
EMBED_DIM = 1536
GEN_MODEL = "gemini-helium"

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_VAULT = os.path.normpath(os.path.join(SCRIPT_DIR, "..", "references", "film_directing_vault.json"))


def _tokenize(text):
    return re.findall(r"[a-z0-9\u00C0-\u024F]+", (text or "").lower())


def _content_hash(entry):
    raw = f"{entry.get('title', '')}|{entry.get('text', '')}|{' '.join(entry.get('tags', []))}"
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()[:16]


def load_vault(vault_path, user_vault_path=None):
    entries = []
    if os.path.exists(vault_path):
        with open(vault_path, encoding="utf-8") as fp:
            entries.extend(json.load(fp))
    if user_vault_path and os.path.exists(user_vault_path):
        with open(user_vault_path, encoding="utf-8") as fp:
            entries.extend(json.load(fp))
    return entries


def _embed_single(client, contents):
    """Embed one item with gemini-embedding-2 (never batch multiple docs into one vector)."""
    from google.genai import types
    resp = client.models.embed_content(
        model=EMBED_MODEL,
        contents=contents,
        config=types.EmbedContentConfig(output_dimensionality=EMBED_DIM),
    )
    return list(resp.embeddings[0].values)


def _dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def _sync_vector_index(entries, index_path):
    """Idempotently embed new/changed entries with gemini-embedding-2 and persist index."""
    from google import genai

    existing = {}
    if os.path.exists(index_path):
        try:
            idx_data = json.load(open(index_path, encoding="utf-8"))
            if idx_data.get("model") == EMBED_MODEL and idx_data.get("dimensionality") == EMBED_DIM:
                existing = {e["id"]: e for e in idx_data.get("vectors", [])}
        except Exception:
            existing = {}

    client = genai.Client()
    vectors = []
    dirty = False
    for e in entries:
        h = _content_hash(e)
        cached = existing.get(e["id"])
        if cached and cached.get("hash") == h and len(cached.get("vec", [])) == EMBED_DIM:
            vectors.append(cached)
        else:
            doc_str = f"title: {e['title']} | text: {e['text']} Tags: {', '.join(e.get('tags', []))}"
            vec = _embed_single(client, doc_str)
            vectors.append({"id": e["id"], "hash": h, "vec": vec})
            dirty = True

    if dirty or not os.path.exists(index_path):
        os.makedirs(os.path.dirname(index_path) or ".", exist_ok=True)
        with open(index_path, "w", encoding="utf-8") as fp:
            json.dump({"model": EMBED_MODEL, "dimensionality": EMBED_DIM, "vectors": vectors}, fp)

    return client, {v["id"]: v["vec"] for v in vectors}


def _lexical_score(query, entry):
    q_toks = set(_tokenize(query))
    if not q_toks:
        return 0.0
    title_toks = set(_tokenize(entry.get("title", "")))
    tag_toks = set(_tokenize(" ".join(entry.get("tags", []))))
    body_toks = _tokenize(entry.get("text", "") + " " + " ".join(entry.get("engine_presets", [])))
    body_set = set(body_toks)
    score = 0.0
    for qt in q_toks:
        if qt in title_toks:
            score += 3.0
        if qt in tag_toks:
            score += 2.5
        if qt in body_set:
            score += 1.0 + min(1.5, 0.25 * body_toks.count(qt))
    return score / (math.sqrt(len(q_toks)) + 1e-6)


def search_vault(query, entries, index_path="work/director_index.json", category=None, top_k=5, force_offline=False):
    pool = [e for e in entries if (not category or e.get("category") == category)]
    if not pool:
        return [], "empty"

    if os.environ.get("GEMINI_API_KEY") and not force_offline:
        try:
            client, vec_map = _sync_vector_index(entries, index_path)
            q_vec = _embed_single(client, f"task: search result | query: {query}")
            scored = [(round(_dot(q_vec, vec_map[e["id"]]), 4), e) for e in pool if e["id"] in vec_map]
            scored.sort(key=lambda x: x[0], reverse=True)
            return scored[:top_k], f"gemini-embedding-2 ({EMBED_DIM}d)"
        except Exception as exc:
            print(f"[director_rag] Gemini embedding fallback ({exc}); using offline lexical search.", file=sys.stderr)

    scored = [(round(_lexical_score(query, e), 4), e) for e in pool]
    scored.sort(key=lambda x: x[0], reverse=True)
    return scored[:top_k], "offline-lexical"


def read_text_or_file(val):
    if val and os.path.exists(val) and os.path.isfile(val):
        with open(val, encoding="utf-8") as fp:
            return fp.read().strip()
    return (val or "").strip()


def cmd_search(args):
    entries = load_vault(args.vault, args.user_vault)
    hits, mode = search_vault(args.query, entries, args.index, args.category, args.top_k, args.offline)
    print(f"# Director Vault Search ({mode}) — Query: {args.query}\n")
    for rank, (score, e) in enumerate(hits, 1):
        presets = ", ".join(e.get("engine_presets", []))
        print(f"{rank}. [{e['category']}] {e['title']} (score={score})")
        print(f"   {e['text']}")
        if presets:
            print(f"   Engine presets: {presets}")
        print()


def cmd_plan(args):
    src_text = read_text_or_file(args.source)
    query = f"{args.style} {src_text[:600]}".strip()
    entries = load_vault(args.vault, args.user_vault)
    concepts, mode = search_vault(query, entries, args.index, "directing_concepts", 3, args.offline)
    scenes, _ = search_vault(query, entries, args.index, "scene_blueprints", 3, args.offline)
    styles, _ = search_vault(query, entries, args.index, "director_styles", 2, args.offline)

    print(f"# Studio Visual Plan Strategy ({mode})\n")
    print("## Recommended Director Grammar")
    for _, e in styles:
        print(f"- **{e['title']}**: {e['text']}")
    print("\n## Core Directing Techniques to Apply")
    for _, e in concepts:
        print(f"- **{e['title']}**: {e['text']}")
    print("\n## Matching 3D Scene Blueprints & Engine Presets")
    for _, e in scenes:
        print(f"- **{e['title']}** ({', '.join(e.get('engine_presets', []))}): {e['text']}")


def cmd_remix(args):
    src_text = read_text_or_file(args.source)
    entries = load_vault(args.vault, args.user_vault)
    scenes, mode = search_vault(src_text[:500], entries, args.index, None, 4, args.offline)
    ctx_block = "\n".join(f"- [{e['category']}] {e['title']}: {e['text']}" for _, e in scenes)

    if os.environ.get("GEMINI_API_KEY") and not args.offline:
        from google import genai
        client = genai.Client()
        lang_hint = "Filipino / Tagalog (or natural Taglish)" if args.lang.lower().startswith(("fil", "tl", "tag")) else "English"
        prompt = (
            f"You are an animated short-film director using the 5-Lens Fresh Ideas Remix Engine.\n"
            f"Language: {lang_hint}\n\n"
            f"Retrieved Director & 3D Scene Context:\n{ctx_block}\n\n"
            f"Source Topic / Notes:\n{src_text}\n\n"
            "Generate 5 distinct vertical cartoon short concepts (NO plain summaries) using these exact 5 lenses:\n"
            "1. CONTRARIAN TAKE\n"
            "2. PERSONAL STORY HOOK\n"
            "3. DATA / EVIDENCE ANGLE\n"
            "4. PRACTICAL PLAYBOOK\n"
            "5. WHAT THEY MISSED\n\n"
            "For each lens provide: Punchy Title, Hook Line, Ironic Twist, and a 3-Layer Visual Scene (BG/MG/FG + exact engine presets)."
        )
        interaction = client.interactions.create(model=GEN_MODEL, input=prompt)
        print(interaction.output_text)
        return

    print(f"# 5-Lens Creative Remix Brief ({mode} — set GEMINI_API_KEY for live {GEN_MODEL} generation)\n")
    print("## Retrieved Directing & Scene Context")
    print(ctx_block)
    print("\n## Apply the 5 Lenses to Your Source")
    for lens in [
        "1. Contrarian Take — Challenge the obvious premise with a sharp visual contradiction",
        "2. Personal Story Hook — Anchor in a relatable first-person turning point",
        "3. Data / Evidence Angle — Turn a concrete number into a 3D visual scale/block comparison",
        "4. Practical Playbook — Fast 3-step animated visual checklist",
        "5. What They Missed — Expose the hidden second-order twist nobody mentions",
    ]:
        print(f"- {lens}")


def cmd_add(args):
    body = read_text_or_file(args.source)
    os.makedirs(os.path.dirname(args.user_vault) or ".", exist_ok=True)
    items = []
    if os.path.exists(args.user_vault):
        with open(args.user_vault, encoding="utf-8") as fp:
            items = json.load(fp)
    slug = re.sub(r"[^a-z0-9]+", "_", args.title.lower()).strip("_")[:36] or "entry"
    entry = {
        "id": f"user_{slug}",
        "category": args.category,
        "title": args.title,
        "tags": [t.strip() for t in args.tags.split(",") if t.strip()],
        "text": body[:2400],
        "engine_presets": [p.strip() for p in args.presets.split(",") if p.strip()],
    }
    items = [x for x in items if x.get("id") != entry["id"]]
    items.append(entry)
    with open(args.user_vault, "w", encoding="utf-8") as fp:
        json.dump(items, fp, indent=2, ensure_ascii=False)
    print(f"Saved '{entry['title']}' ({entry['id']}) to {args.user_vault} ({len(items)} total user entries).")


def main():
    p = argparse.ArgumentParser(description="Director's Brain & Story Vault RAG (Gemini Embeddings 2 + 5-Lens Remix)")
    p.add_argument("--vault", default=DEFAULT_VAULT, help="Built-in directing & story vault JSON")
    p.add_argument("--user-vault", default="work/user_story_vault.json", help="Optional user stories/scripts vault JSON")
    p.add_argument("--index", default="work/director_index.json", help="Cached gemini-embedding-2 vector index")
    p.add_argument("--offline", action="store_true", help="Force offline lexical search without API calls")

    sub = p.add_subparsers(dest="cmd", required=True)

    ps = sub.add_parser("search", help="Semantic search across directing concepts, scenes, stories & styles")
    ps.add_argument("query", help="Search query")
    ps.add_argument("--category", default=None, help="Filter by category (directing_concepts, scene_blueprints, story_structures, director_styles, user_stories)")
    ps.add_argument("--top-k", type=int, default=5)
    ps.set_defaults(func=cmd_search)

    pp = sub.add_parser("plan", help="Retrieve directing grammar & 3D scene blueprints for Visual Planning")
    pp.add_argument("source", help="Script file path or topic text")
    pp.add_argument("--style", default="", help="Optional director style hint (e.g. 'Filipino midnight mystery')")
    pp.add_argument("--top-k", type=int, default=5)
    pp.set_defaults(func=cmd_plan)

    pr = sub.add_parser("remix", help="5-Lens Fresh Ideas Remix powered by RAG + gemini-helium")
    pr.add_argument("source", help="Topic, notes, or path to script/article file")
    pr.add_argument("--lang", default="en-US", help="en-US or fil-PH")
    pr.set_defaults(func=cmd_remix)

    pa = sub.add_parser("add", help="Add a custom story, script, or director note to your searchable vault")
    pa.add_argument("title", help="Entry title")
    pa.add_argument("source", help="Text or path to file")
    pa.add_argument("--category", default="user_stories")
    pa.add_argument("--tags", default="")
    pa.add_argument("--presets", default="")
    pa.set_defaults(func=cmd_add)

    args = p.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
