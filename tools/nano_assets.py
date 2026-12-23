#!/usr/bin/env python3
"""Generate 2D transparent character/prop sprites, layered SVGs, or 2K seamless 3D textures
using Gemini Nano Banana 3 (gemini-nano-banana-3, v1beta, Paid tier).
"""
import argparse
import base64
import os
import sys

STYLE_2D = (
    "Flat 2D vector cartoon illustration in a whimsical storybook style, bold dark plum outlines "
    "(#241726), clean flat cel fills with subtle two-tone shading, crisp edges, no drop shadow, "
    "centered full silhouette."
)
STYLE_TEX = (
    "Seamless tileable 2D hand-painted cartoon game texture, flat gouache color blocks with crisp "
    "dark ink seams, subtle surface grain, evenly lit top-down orthographic view, no perspective."
)


def main():
    p = argparse.ArgumentParser(description="Nano Banana 3 asset generator for cartoon-audio-short")
    p.add_argument("prompt", help="Subject description")
    p.add_argument("--mode", choices=["prop", "character", "svg", "texture"], default="prop")
    p.add_argument("--out", required=True, help="Output file path (.png or .svg)")
    p.add_argument("--size", default="2K", choices=["1K", "2K", "4K"], help="Output resolution")
    args = p.parse_args()

    if not os.environ.get("GEMINI_API_KEY"):
        print("ERROR: GEMINI_API_KEY is not set.", file=sys.stderr)
        sys.exit(2)

    from google import genai
    client = genai.Client(http_options={"api_version": "v1beta"})

    if args.mode in ("prop", "character"):
        interaction = client.interactions.create(
            model="gemini-nano-banana-3",
            input=f"{STYLE_2D} Subject: {args.prompt}.",
            response_format={"type": "image", "background": "transparent", "mime_type": "image/png", "image_size": args.size},
        )
    elif args.mode == "svg":
        interaction = client.interactions.create(
            model="gemini-nano-banana-3",
            input=f"{STYLE_2D} Layered SVG asset: {args.prompt}.",
            generation_config={"image_config": {"task": "svg_layering"}},
        )
    else:
        interaction = client.interactions.create(
            model="gemini-nano-banana-3",
            input=f"{STYLE_TEX} Material: {args.prompt}.",
            response_format={"type": "image", "mime_type": "image/png", "image_size": args.size},
        )

    os.makedirs(os.path.dirname(args.out) or ".", exist_ok=True)
    if args.mode == "svg" and interaction.output_text and "<svg" in interaction.output_text:
        with open(args.out, "w", encoding="utf-8") as fp:
            fp.write(interaction.output_text)
        print(f"Wrote SVG {args.out}")
        return

    if interaction.output_image and interaction.output_image.data:
        with open(args.out, "wb") as fp:
            fp.write(base64.b64decode(interaction.output_image.data))
        print(f"Wrote image {args.out} ({interaction.output_image.mime_type})")
    else:
        print("ERROR: No image or SVG returned by gemini-nano-banana-3.", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
