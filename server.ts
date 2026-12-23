import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { prepareWeb } from './scripts/prepare-web.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Ensure skill engine modules (Three.js + stripped toon.ts + roman.js) exist in public/engine
prepareWeb();

// Load Film Directing Knowledge Vault from the GitHub repo
const vaultPath = path.join(__dirname, 'references', 'film_directing_vault.json');
const DIRECTING_VAULT: Array<{
  id: string;
  category: string;
  title: string;
  tags: string[];
  text: string;
  engine_presets: string[];
}> = JSON.parse(fs.readFileSync(vaultPath, 'utf8'));

// Server-side Gemini clients (created once at module scope when GEMINI_API_KEY is configured)
const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());
const ai = hasGeminiKey
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const audioAi = hasGeminiKey
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

function lexicalSearchVault(query: string, topK = 5) {
  const tokens = query
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);

  const scored = DIRECTING_VAULT.map((entry) => {
    const titleL = entry.title.toLowerCase();
    const textL = entry.text.toLowerCase();
    const tagSet = new Set(entry.tags.map((t) => t.toLowerCase()));
    let score = 0;
    for (const tok of tokens) {
      if (tagSet.has(tok)) score += 4;
      if (titleL.includes(tok)) score += 3;
      if (textL.includes(tok)) score += 1.5;
    }
    return { entry, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK).map((s) => ({ ...s.entry, score: s.score }));
}

function requireGemini(res: express.Response): GoogleGenAI | null {
  if (!ai) {
    res.status(503).json({
      error:
        'Gemini API key is not configured on the server. Set GEMINI_API_KEY in Settings > Secrets to use live AI generation, or use the Instant Offline Vault Draft.',
    });
    return null;
  }
  return ai;
}

const app = express();
app.use(express.json({ limit: '4mb' }));

// Serve the assembled Three.js + Beanhead engine directly as native ES modules
app.use('/engine', express.static(path.join(__dirname, 'public', 'engine')));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', geminiConfigured: hasGeminiKey, vaultEntries: DIRECTING_VAULT.length });
});

app.get('/api/vault', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (!q) {
    res.json({ entries: DIRECTING_VAULT });
    return;
  }
  res.json({ entries: lexicalSearchVault(q, 8) });
});

// Stage 2: Ideation (10 Video Ideas OR 5-Lens Creative Remix) via Gemini Helium
app.post('/api/ideate', async (req, res) => {
  const client = requireGemini(res);
  if (!client) return;

  const { topic = '', mode = 'ideas', language = 'en-US', durationSec = 30 } = req.body || {};
  const cleanTopic = String(topic).trim();
  if (!cleanTopic) {
    res.status(400).json({ error: 'Please enter a topic, story spark, or source note.' });
    return;
  }

  const langLabel =
    language === 'fil-PH' ? 'Filipino / Tagalog' : language === 'taglish' ? 'Natural Manila Taglish' : 'English';
  const count = mode === 'remix' ? 5 : 10;
  const modePrompt =
    mode === 'remix'
      ? `Generate exactly 5 derivative cartoon short concepts using the 5-Lens Creative Remix framework: (1) Contrarian Take, (2) Personal Story Hook, (3) Data / Evidence Angle, (4) Practical Playbook, (5) What They Missed.`
      : `Generate exactly 10 original, punchy vertical cartoon short ideas (5-8 word title, paradox hook line stated as fact, ironic twist payoff, and 2-3 visual 3D/2D animation moments).`;

  try {
    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction: `You are a veteran vertical cartoon short director building 9:16 2D-beanhead-in-3D-world animated shorts (${durationSec}s target, language: ${langLabel}). Output crisp, original, filmable concepts with concrete 3D worlds and props. Never reference real living people or copyrighted brand mascots.`,
      input: `Topic / source material: ${cleanTopic}\n\n${modePrompt}\nReturn strictly ${count} ideas in ${langLabel}.`,
      store: false,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            ideas: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  lens: { type: 'string' },
                  hook: { type: 'string' },
                  twist: { type: 'string' },
                  visualMoments: { type: 'string' },
                  takeaway: { type: 'string' },
                  analogy: { type: 'string' },
                },
                required: ['title', 'lens', 'hook', 'twist', 'visualMoments', 'takeaway', 'analogy'],
              },
            },
          },
          required: ['ideas'],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || '{"ideas":[]}');
    res.json({ ideas: parsed.ideas || [] });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gemini ideation failed.';
    res.status(502).json({ error: message });
  }
});

// Stage 3: Beat-timed Multi-Speaker Script Generation via Gemini Helium
app.post('/api/script', async (req, res) => {
  const client = requireGemini(res);
  if (!client) return;

  const { idea, language = 'en-US', durationSec = 30 } = req.body || {};
  if (!idea || !idea.title) {
    res.status(400).json({ error: 'Select or enter an idea before generating a script.' });
    return;
  }

  const targetWords = Math.round(durationSec * (language === 'en-US' ? 3.5 : 2.9));
  const langLabel =
    language === 'fil-PH' ? 'Filipino / Tagalog' : language === 'taglish' ? 'Natural Manila Taglish' : 'English';

  try {
    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction: `You write tight 9:16 animated cartoon scripts following the 5-beat arc: Hook -> Stakes -> Escalation -> Pivot (one consistent everyday analogy) -> Payoff. Total spoken words should be around ${targetWords} words (${durationSec}s in ${langLabel}). Use speakers: "NARRATOR", "CHAR_A", or "CHAR_B". Narrator sets irony; characters speak punchy short dialogue lines.`,
      input: `Write a 5-beat script in ${langLabel} for:\nTitle: ${idea.title}\nHook: ${idea.hook}\nTwist: ${idea.twist}\nVisuals: ${idea.visualMoments || ''}`,
      store: false,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            coreTakeaway: { type: 'string' },
            analogy: { type: 'string' },
            lines: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  beat: { type: 'string' },
                  speaker: { type: 'string' },
                  text: { type: 'string' },
                  visualCue: { type: 'string' },
                },
                required: ['beat', 'speaker', 'text', 'visualCue'],
              },
            },
          },
          required: ['coreTakeaway', 'analogy', 'lines'],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
    res.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gemini script generation failed.';
    res.status(502).json({ error: message });
  }
});

// Stage 4: RAG-Powered 3D World & 2D Beanhead Director via Gemini Helium
app.post('/api/direct', async (req, res) => {
  const client = requireGemini(res);
  if (!client) return;

  const { title = 'Untitled Short', lines = [], language = 'en-US' } = req.body || {};
  if (!Array.isArray(lines) || lines.length === 0) {
    res.status(400).json({ error: 'Add at least one script line before directing.' });
    return;
  }

  const scriptText = lines.map((l: { beat: string; speaker: string; text: string }) => `[${l.beat}] ${l.speaker}: ${l.text}`).join('\n');
  const ragMatches = lexicalSearchVault(`${title} ${scriptText}`, 5);
  const ragContext = ragMatches.map((m) => `- ${m.title}: ${m.text}`).join('\n');

  try {
    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction: `You are the 3D/2D Animation Director for Cartoon Short Kit. Convert each script line into a concrete 9:16 shot using ONLY these valid engine presets:
- stageKind: "room" or "outdoor"
- room stagePreset: missionControl, lab, office, kitchen, courtroom, dungeon, hospital, classroom, newsStudio, spaceship, library, vault, jeepneyInterior
- outdoor stagePreset: meadow, phKanto, phBridge, cityStreet, desert, snow, ocean, medieval
- lighting: meadow, phNight, cityNight, lab, labAlert, kitchen, marsBurn, desert, snow, ocean, medieval, space, launchpad
- particles: none, dust, rain, snow, embers, stars, leaves, sparks
- cameraScale (alternate scales across beats!): establishingWide, mediumTwoShot, closeupReaction, lowAngleHero, dollyPushIn, panAcross
- prop type: jeepney, rearviewMirror, pesoCoin, pandesalBag, console, satellite, planet, car, highwaySign, balanceScale, unitBlock, plasmaBowShock, sofa, tableLamp, wallClock, parkBench, streetFoodCart, laptop, rocket, radarDish, deskChair, coffeeMug, treasureChest, alarmBeacon, bookStack, pottedPlant
- actor outfit: legion, old, toga, king, victorian, pirate, engA, engB, scientist, doctor, astronaut, judge, detective, ceo, reporter, builder, pilot, chef, student, grad, civA, civB, civC, workA, workB, phStudent, jeepDriver, lola, shadowGuard
- expr: neutral, proud, worried, shock, panic, celebrate, smug, skeptical, thinking, deadpan, laugh, grin, stubborn, snore
- poseL / poseR: hang, point, shrug, panic, thinking, salute, fistPump, clap, facepalm, wave, hip, up, cross, thumb, slump, handsBehind, typing
- fx: none, fxSweat, fxLightbulb, fxExclaim, fxSnore, fxZ, fxCrack

Film Directing RAG Vault guidance:
${ragContext}`,
      input: `Direct a shot-by-shot 9:16 storyboard for "${title}" (${language}):\n${scriptText}`,
      store: false,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            motionTone: { type: 'string' },
            shots: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  label: { type: 'string' },
                  stageKind: { type: 'string' },
                  stagePreset: { type: 'string' },
                  lighting: { type: 'string' },
                  alert: { type: 'boolean' },
                  particles: { type: 'string' },
                  cameraScale: { type: 'string' },
                  propType: { type: 'string' },
                  propAnim: { type: 'string' },
                  actors: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        id: { type: 'string' },
                        outfit: { type: 'string' },
                        expr: { type: 'string' },
                        poseL: { type: 'string' },
                        poseR: { type: 'string' },
                        fx: { type: 'string' },
                      },
                      required: ['id', 'outfit', 'expr', 'poseL', 'poseR', 'fx'],
                    },
                  },
                },
                required: ['label', 'stageKind', 'stagePreset', 'lighting', 'alert', 'particles', 'cameraScale', 'actors'],
              },
            },
          },
          required: ['motionTone', 'shots'],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
    res.json({ ...parsed, ragApplied: ragMatches.map((r) => r.title) });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gemini directing failed.';
    res.status(502).json({ error: message });
  }
});

// Voiceover Synthesis via Gemini 3.8 Flash Lite TTS (audioAi on v1beta)
app.post('/api/tts', async (req, res) => {
  if (!audioAi) {
    res.status(503).json({
      error:
        'Gemini API key is not configured on the server. Set GEMINI_API_KEY in Settings > Secrets to generate Gemini TTS voiceover.',
    });
    return;
  }

  const { text = '', language = 'en-US', voice = 'Puck', style = '' } = req.body || {};
  const cleanText = String(text).trim();
  if (!cleanText) {
    res.status(400).json({ error: 'Script text is empty.' });
    return;
  }

  const langCode = language === 'fil-PH' || language === 'taglish' ? 'fil-PH' : 'en-US';
  const defaultStyle =
    langCode === 'fil-PH'
      ? 'Natural, expressive Filipino storyteller speaking conversational Manila Tagalog with lively TikTok/Shorts pacing'
      : 'Expressive, crisp animated short narrator with punchy storytelling cadence and warm delivery';

  try {
    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: cleanText,
          annotations: [
            {
              type: 'speech_metadata',
              style: style || defaultStyle,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: langCode,
            voice: voice || 'Puck',
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: 'Gemini TTS returned no audio data.' });
      return;
    }
    res.json({
      audioBase64: audio.data,
      mimeType: audio.mime_type || 'audio/wav',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gemini TTS generation failed.';
    res.status(502).json({ error: message });
  }
});

async function startServer() {
  if (IS_PROD) {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Beanhead Studio listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
