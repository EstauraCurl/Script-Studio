import {
  VALID_CAMERAS,
  VALID_LIGHTS,
  VALID_OUTFITS,
  VALID_OUTDOORS,
  VALID_PROPS,
  VALID_ROOMS,
} from './catalog';
import type {
  ActorSpec,
  IdeaCard,
  LanguageCode,
  MotionTone,
  PropSpec,
  ScriptLine,
  ShotSpec,
  StoryboardPlan,
  VaultEntry,
} from './types';

export const STUDIO_FPS = 30;
const SCALE_CYCLE = [
  'establishingWide',
  'mediumTwoShot',
  'closeupReaction',
  'dollyPushIn',
  'lowAngleHero',
  'panAcross',
];

export interface PacingAnalysis {
  wordCount: number;
  targetRate: number;
  estimatedSeconds: number;
  estimatedFrames: number;
  status: 'tight' | 'balanced' | 'dense';
}

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

export function analyzeScriptPacing(lines: ScriptLine[], language: LanguageCode): PacingAnalysis {
  const wordCount = lines.reduce((sum, l) => sum + countWords(l.text), 0);
  // Exact SKILL.md rates: ~3.7 w/s English, ~3.0 w/s Filipino/Tagalog/Taglish
  const targetRate = language === 'en-US' ? 3.7 : 3.0;
  const estimatedSeconds = Math.max(4, Number((wordCount / targetRate).toFixed(1)));
  const estimatedFrames = Math.max(STUDIO_FPS * 4, Math.round(estimatedSeconds * STUDIO_FPS));
  const status = wordCount < 35 ? 'tight' : wordCount > 180 ? 'dense' : 'balanced';
  return { wordCount, targetRate, estimatedSeconds, estimatedFrames, status };
}

/**
 * Speaker-Scoped Lip-Sync (SKILL.md rule):
 * Narrator frames are strictly null so 2D characters act silently during narration
 * and lip-sync ONLY on their own spoken dialogue lines.
 */
export function generateVisemeTrack(
  text: string,
  frameCount: number,
  speaker: string,
): Array<string | null> {
  const safeCount = Math.max(1, Math.floor(frameCount));
  const isNarrator = !speaker || speaker.trim().toUpperCase() === 'NARRATOR';
  if (isNarrator) {
    return Array.from({ length: safeCount }, () => null);
  }

  const shapes = ['mid', 'open', 'wide', 'o', 'smile', 'closed'];
  const chars = text.toLowerCase().replace(/[^a-z0-9\s]/g, '');
  const holdFrames = 9; // 0.3s stillness hold at end of beat (SKILL.md)
  const speakFrames = Math.max(1, safeCount - holdFrames);
  const track: Array<string | null> = [];

  for (let f = 0; f < safeCount; f++) {
    if (f >= speakFrames) {
      track.push(null);
      continue;
    }
    const charIdx = Math.min(chars.length - 1, Math.floor((f / speakFrames) * Math.max(1, chars.length)));
    const ch = chars[charIdx] || ' ';
    if (ch === ' ') {
      track.push('closed');
    } else if ('o0u'.includes(ch)) {
      track.push('o');
    } else if ('ae'.includes(ch)) {
      track.push('open');
    } else if ('iy'.includes(ch)) {
      track.push('wide');
    } else {
      track.push(shapes[(f + charIdx) % 4]);
    }
  }
  return track;
}

export function searchDirectingVault(vault: VaultEntry[], query: string, topK = 5): VaultEntry[] {
  if (!Array.isArray(vault) || vault.length === 0) return [];
  const tokens = query
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2);

  if (tokens.length === 0) return vault.slice(0, topK);

  const scored = vault.map((entry) => {
    const titleL = entry.title.toLowerCase();
    const textL = entry.text.toLowerCase();
    const tagSet = new Set(entry.tags.map((t) => t.toLowerCase()));
    let score = 0;
    for (const tok of tokens) {
      if (tagSet.has(tok)) score += 4;
      if (titleL.includes(tok)) score += 3;
      if (textL.includes(tok)) score += 1.5;
    }
    return { ...entry, score };
  });

  scored.sort((a, b) => (b.score || 0) - (a.score || 0));
  return scored.slice(0, topK);
}

interface ThemeGuess {
  stageKind: 'room' | 'outdoor';
  stagePreset: string;
  lighting: string;
  particles: string;
  propType: string;
  outfitA: string;
  outfitB: string;
}

function inferThemeFromText(text: string): ThemeGuess {
  const lower = text.toLowerCase();
  if (/jeep|kanto|manila|bayad|coin|peso|pandesal|lola|tagalog|commute/.test(lower)) {
    return {
      stageKind: lower.includes('inside') || lower.includes('mirror') || lower.includes('cabin') ? 'room' : 'outdoor',
      stagePreset: lower.includes('inside') || lower.includes('mirror') || lower.includes('cabin') ? 'jeepneyInterior' : 'phKanto',
      lighting: 'phNight',
      particles: 'dust',
      propType: lower.includes('mirror') ? 'rearviewMirror' : lower.includes('coin') || lower.includes('peso') ? 'pesoCoin' : 'jeepney',
      outfitA: 'phStudent',
      outfitB: 'jeepDriver',
    };
  }
  if (/mars|space|nasa|orbit|rocket|satellite|metric|engineer|mission|launch/.test(lower)) {
    return {
      stageKind: 'room',
      stagePreset: 'missionControl',
      lighting: 'lab',
      particles: 'none',
      propType: lower.includes('unit') || lower.includes('metric') ? 'unitBlock' : lower.includes('planet') || lower.includes('mars') ? 'planet' : 'console',
      outfitA: 'engA',
      outfitB: 'engB',
    };
  }
  if (/roman|soldier|bridge|empire|helmet|medieval|king|castle|sword/.test(lower)) {
    return {
      stageKind: 'outdoor',
      stagePreset: 'medieval',
      lighting: 'medieval',
      particles: 'leaves',
      propType: 'treasureChest',
      outfitA: 'legion',
      outfitB: 'toga',
    };
  }
  if (/kitchen|chef|cook|broth|food|coffee|pandesal|restaurant/.test(lower)) {
    return {
      stageKind: 'room',
      stagePreset: 'kitchen',
      lighting: 'kitchen',
      particles: 'none',
      propType: 'pandesalBag',
      outfitA: 'chef',
      outfitB: 'civB',
    };
  }
  if (/court|judge|law|trial|guilty|verdict/.test(lower)) {
    return {
      stageKind: 'room',
      stagePreset: 'courtroom',
      lighting: 'lab',
      particles: 'none',
      propType: 'balanceScale',
      outfitA: 'judge',
      outfitB: 'detective',
    };
  }
  if (/office|boss|ceo|meeting|startup|clock|laptop|work/.test(lower)) {
    return {
      stageKind: 'room',
      stagePreset: 'office',
      lighting: 'meadow',
      particles: 'none',
      propType: 'laptop',
      outfitA: 'ceo',
      outfitB: 'civA',
    };
  }
  if (/news|breaking|anchor|tv|studio|broadcast/.test(lower)) {
    return {
      stageKind: 'room',
      stagePreset: 'newsStudio',
      lighting: 'lab',
      particles: 'none',
      propType: 'console',
      outfitA: 'reporter',
      outfitB: 'civB',
    };
  }
  return {
    stageKind: 'outdoor',
    stagePreset: 'meadow',
    lighting: 'meadow',
    particles: 'leaves',
    propType: 'balanceScale',
    outfitA: 'civA',
    outfitB: 'civB',
  };
}

export interface AiShotOverride {
  label?: string;
  stageKind?: string;
  stagePreset?: string;
  lighting?: string;
  alert?: boolean;
  particles?: string;
  cameraScale?: string;
  propType?: string;
  propAnim?: string;
  actors?: Array<{
    id?: string;
    outfit?: string;
    expr?: string;
    poseL?: string;
    poseR?: string;
    fx?: string;
  }>;
}

export function compileScriptToStoryboard(
  title: string,
  lines: ScriptLine[],
  language: LanguageCode,
  motionTone: MotionTone,
  vault: VaultEntry[],
  meta: { coreTakeaway?: string; analogy?: string } = {},
  aiOverrides?: AiShotOverride[],
): StoryboardPlan {
  const safeLines = lines.length > 0
    ? lines
    : [{ id: 'line-1', beat: 'Hook', speaker: 'NARRATOR', text: title || 'A surprising story begins.', visualCue: '' }];

  const targetRate = language === 'en-US' ? 3.7 : 3.0;
  const fullContext = `${title} ${safeLines.map((l) => `${l.text} ${l.visualCue}`).join(' ')}`;
  const globalTheme = inferThemeFromText(fullContext);
  const ragMatches = searchDirectingVault(vault, fullContext, 4);

  let cursor = 0;
  const shots: ShotSpec[] = safeLines.map((line, idx) => {
    const words = Math.max(6, countWords(line.text));
    // Minimum 2.4s (72 frames) per shot so 0.3s hold beats land cleanly
    const durFrames = Math.max(72, Math.round((words / targetRate + 0.55) * STUDIO_FPS));
    const startFrame = cursor;
    const endFrame = cursor + durFrames - 1;
    cursor = endFrame + 1;

    const lineTheme = inferThemeFromText(`${line.text} ${line.visualCue} ${title}`);
    const ov = aiOverrides && aiOverrides[idx] ? aiOverrides[idx] : undefined;

    const stageKind: 'room' | 'outdoor' =
      ov?.stageKind === 'room' || ov?.stageKind === 'outdoor'
        ? ov.stageKind
        : lineTheme.stageKind;

    const rawPreset = ov?.stagePreset || lineTheme.stagePreset;
    const stagePreset =
      stageKind === 'room'
        ? (VALID_ROOMS.has(rawPreset) ? rawPreset : 'missionControl')
        : (VALID_OUTDOORS.has(rawPreset) ? rawPreset : 'meadow');

    const rawLight = ov?.lighting || lineTheme.lighting;
    const lighting = VALID_LIGHTS.has(rawLight) ? rawLight : 'meadow';
    const isClimax = idx === safeLines.length - 2 || line.beat.toLowerCase().includes('escalat') || line.beat.toLowerCase().includes('pivot');
    const alert = typeof ov?.alert === 'boolean' ? ov.alert : (isClimax && lighting === 'labAlert');

    const cameraScale =
      ov?.cameraScale && VALID_CAMERAS.has(ov.cameraScale)
        ? ov.cameraScale
        : SCALE_CYCLE[idx % SCALE_CYCLE.length];

    const propType =
      ov?.propType && VALID_PROPS.has(ov.propType)
        ? ov.propType
        : lineTheme.propType;

    const props: PropSpec[] =
      propType && propType !== 'none'
        ? [
            {
              type: propType,
              x: 0,
              y: propType === 'planet' || propType === 'satellite' || propType === 'rearviewMirror' ? 2.15 : 0,
              z: -1.7,
              scale: propType === 'jeepney' ? 0.72 : propType === 'planet' ? 0.52 : 0.9,
              anim: (ov?.propAnim as PropSpec['anim']) || (propType === 'pesoCoin' || propType === 'unitBlock' ? 'spin' : 'float'),
            },
          ]
        : [];

    // Preserve 180-degree eyeline continuity: CHAR_A screen-left facing right (+1), CHAR_B screen-right facing left (-1)
    const defaultActors: ActorSpec[] = [
      {
        id: 'CHAR_A',
        name: 'Lead',
        outfit: VALID_OUTFITS.has(globalTheme.outfitA) ? globalTheme.outfitA : 'civA',
        expr: idx === 0 ? 'proud' : idx === safeLines.length - 1 ? 'celebrate' : isClimax ? 'shock' : 'thinking',
        poseL: idx === 0 ? 'point' : isClimax ? 'panic' : 'hip',
        poseR: idx === safeLines.length - 1 ? 'fistPump' : 'hang',
        view: 'front',
        facing: 1,
        x: -0.95,
        z: 0.25,
        scale: 0.94,
        seed: 7,
        fx: isClimax ? 'fxSweat' : idx === safeLines.length - 1 ? 'fxLightbulb' : 'none',
      },
      {
        id: 'CHAR_B',
        name: 'Counterpart',
        outfit: VALID_OUTFITS.has(globalTheme.outfitB) ? globalTheme.outfitB : 'civB',
        expr: idx === 0 ? 'skeptical' : isClimax ? 'worried' : 'deadpan',
        poseL: 'hang',
        poseR: isClimax ? 'facepalm' : 'shrug',
        view: 'front',
        facing: -1,
        x: 0.98,
        z: 0.25,
        scale: 0.94,
        seed: 19,
        fx: 'none',
      },
    ];

    const actors: ActorSpec[] =
      ov?.actors && ov.actors.length > 0
        ? ov.actors.slice(0, 3).map((a, aIdx) => ({
            id: a.id || (aIdx === 0 ? 'CHAR_A' : 'CHAR_B'),
            name: aIdx === 0 ? 'Lead' : 'Counterpart',
            outfit: a.outfit && VALID_OUTFITS.has(a.outfit) ? a.outfit : defaultActors[aIdx % 2].outfit,
            expr: a.expr || defaultActors[aIdx % 2].expr,
            poseL: a.poseL || 'hang',
            poseR: a.poseR || 'hang',
            view: 'front',
            facing: aIdx === 0 ? 1 : -1,
            x: ov.actors!.length === 1 ? 0 : aIdx === 0 ? -0.95 : 0.98,
            z: 0.25,
            scale: 0.94,
            seed: (aIdx + 1) * 7,
            fx: a.fx || 'none',
          }))
        : defaultActors;

    return {
      id: `shot-${idx + 1}`,
      label: ov?.label || `${idx + 1}. ${line.beat}`,
      beat: line.beat,
      speaker: line.speaker,
      subtitle: line.text,
      startFrame,
      endFrame,
      stageKind,
      stagePreset,
      lighting,
      alert,
      particles: ov?.particles || lineTheme.particles,
      cameraScale,
      props,
      actors,
      visemes: generateVisemeTrack(line.text, durFrames, line.speaker),
    };
  });

  return {
    title: title || 'Untitled Cartoon Short',
    language,
    fps: STUDIO_FPS,
    totalFrames: Math.max(STUDIO_FPS, cursor),
    motionTone,
    coreTakeaway: meta.coreTakeaway || 'One tiny overlooked detail changes the entire outcome.',
    analogy: meta.analogy || 'Like checking the label only after you arrive.',
    shots,
    ragApplied: ragMatches.map((m) => m.title),
  };
}

export function generateOfflineIdeas(
  topic: string,
  mode: 'ideas' | 'remix',
  language: LanguageCode,
): IdeaCard[] {
  const clean = topic.trim() || 'everyday urban mysteries';
  const isTaglish = language === 'taglish' || language === 'fil-PH';

  if (mode === 'remix') {
    const lenses = [
      {
        lens: '1. Contrarian Take',
        title: isTaglish ? `Mali pala ang akala tungkol sa ${clean}` : `Everyone Got ${clean} Completely Backwards`,
        hook: isTaglish
          ? `Akala ng lahat normal lang ang ${clean} — hanggang may nakapansin sa isang maliit na detalye.`
          : `Everyone assumes ${clean} works the obvious way — until one tiny clue flips the whole story.`,
        twist: isTaglish
          ? `Ang iniiwasan nilang mali ang siya palang nagligtas sa kanila.`
          : `The supposed flaw was actually the secret safety feature all along.`,
        visualMoments: 'Wide establishing room -> spinning balance scale insert -> deadpan facepalm reveal.',
      },
      {
        lens: '2. Personal Story Hook',
        title: isTaglish ? `Alas-Dose sa Kanto: ${clean}` : `Midnight Shift: The Night ${clean} Broke`,
        hook: isTaglish
          ? `Gabi na at pauwi na sana siya, pero biglang nagbago ang lahat dahil sa ${clean}.`
          : `It was 11:55 PM when one ordinary decision about ${clean} turned bizarre.`,
        twist: isTaglish
          ? `Pagdating ng umaga, hawak pa rin niya ang ebidensya mula 1968.`
          : `By sunrise, a single physical object on the desk proves it really happened.`,
        visualMoments: 'Moody midnight kanto street -> rearview mirror close-up -> warm morning kitchen epilogue.',
      },
      {
        lens: '3. Data / Evidence Angle',
        title: isTaglish ? `Isang Maling Numero sa ${clean}` : `The One-Decimal Mistake Behind ${clean}`,
        hook: isTaglish
          ? `Isang tuldok lang ang naiba sa ${clean}, pero milyon agad ang kapalit.`
          : `One tiny mismatch in ${clean} quietly snowballed into a massive disaster.`,
        twist: isTaglish
          ? `Hindi malaking pagsabog ang dahilan — kundi dalawang magkaibang ruler.`
          : `Nobody failed the big test — two teams just measured with different rulers.`,
        visualMoments: 'Bright mission control -> spinning 4-sided N/LB unit block -> red alert console panic.',
      },
      {
        lens: '4. Practical Playbook',
        title: isTaglish ? `3-Step Checklist Bago Mag-${clean}` : `The 3-Second Rule That Fixes ${clean}`,
        hook: isTaglish
          ? `Kaya laging sablay sa ${clean}? Nakakalimutan ang unang hakbang.`
          : `Most people stumble on ${clean} because they skip one 3-second habit.`,
        twist: isTaglish
          ? `Mas mabilis ka pang matatapos kapag tumigil ka muna ng tatlong segundo.`
          : `Pausing for three seconds makes the entire process twice as fast.`,
        visualMoments: 'Crisp office desk -> laptop prop zoom -> upbeat lightbulb celebration.',
      },
      {
        lens: '5. What They Missed',
        title: isTaglish ? `Ang Nakatagong Epekto ng ${clean}` : `The Hidden Side Effect of ${clean}`,
        hook: isTaglish
          ? `Pinag-uusapan ng lahat ang ${clean}, pero walang tumitingin sa ilalim.`
          : `Everyone stares at the headline of ${clean} — nobody looks underneath.`,
        twist: isTaglish
          ? `Nasa ilalim pala ang totoong dahilan kung bakit gumagana ito.`
          : `The quiet mechanism underneath was doing 90% of the work the whole time.`,
        visualMoments: 'Establishing wide -> low-angle hero reveal -> dramatic pull-back payoff.',
      },
    ];
    return lenses.map((item, i) => ({
      id: `remix-${i + 1}`,
      ...item,
      takeaway: item.twist,
      analogy: `Comparing ${clean} to a two-sided balance scale.`,
    }));
  }

  const angles = [
    'The Hidden Warning Inside',
    'Why Nobody Checked Underneath',
    'The Midnight Shortcut Backfired',
    'Two Teams, Two Different Rulers',
    'The 1968 Clue Nobody Noticed',
    'The Loudest Expert Was Wrong',
    'Three Seconds Before Disaster',
    'The Quiet Guard Who Knew',
    'Why The Cheapest Fix Won',
    'What Really Happened At 11:55',
  ];

  return angles.map((prefix, i) => ({
    id: `idea-${i + 1}`,
    title: `${prefix}: ${clean.slice(0, 34)}`,
    lens: `Idea #${i + 1}`,
    hook: isTaglish
      ? `Akala ng lahat tapos na ang usapan sa ${clean}, pero may isang nakakagulat na katotohanan.`
      : `Everyone thought ${clean} was a simple routine — until one tiny detail exposed the truth.`,
    twist: isTaglish
      ? `Sa huli, ang pinakamaliit na detalye pala ang nagpabago sa buong kwento.`
      : `In the final second, the smallest overlooked object flips everything upside down.`,
    visualMoments: 'Wide 3D world intro -> character reaction two-shot -> spinning 3D hero prop close-up -> payoff reveal.',
    takeaway: `Pay attention to the quiet clues in ${clean}.`,
    analogy: 'Like checking the underside of a bridge before stepping across.',
  }));
}

export function generateOfflineScriptFromIdea(
  idea: IdeaCard,
  language: LanguageCode,
): { coreTakeaway: string; analogy: string; lines: ScriptLine[] } {
  const isFil = language === 'fil-PH' || language === 'taglish';
  const lines: ScriptLine[] = [
    {
      id: 'beat-1',
      beat: 'Hook',
      speaker: 'NARRATOR',
      text: idea.hook,
      visualCue: idea.visualMoments,
    },
    {
      id: 'beat-2',
      beat: 'Stakes',
      speaker: 'CHAR_A',
      text: isFil
        ? 'Sigurado ka ba dito? Parang may kakaiba talaga sa nangyayari.'
        : 'Wait — are you sure about this? Something does not add up here.',
      visualCue: 'Medium two-shot, Character A pointing while Character B shrugs.',
    },
    {
      id: 'beat-3',
      beat: 'Escalation',
      speaker: 'CHAR_B',
      text: isFil
        ? 'Relax ka lang, paulit-ulit ko nang ginagawa ito araw-araw!'
        : 'Relax! We have done it this exact way a hundred times before.',
      visualCue: 'Close-up smug reaction followed by warning prop insert.',
    },
    {
      id: 'beat-4',
      beat: 'Pivot',
      speaker: 'NARRATOR',
      text: isFil
        ? `Pero parang ${idea.analogy.toLowerCase()} — isang maliit na detalye lang ang kulang.`
        : `Think of it like ${idea.analogy.toLowerCase()} — one tiny oversight tips the whole scale.`,
      visualCue: 'Dolly push-in on spinning 3D prop as lighting shifts dramatically.',
    },
    {
      id: 'beat-5',
      beat: 'Payoff',
      speaker: 'NARRATOR',
      text: idea.twist,
      visualCue: 'Wide payoff reveal with deadpan reaction and visual button.',
    },
  ];

  return {
    coreTakeaway: idea.takeaway,
    analogy: idea.analogy,
    lines,
  };
}
