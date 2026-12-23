export type LanguageCode = 'en-US' | 'fil-PH' | 'taglish';
export type StageTab = 'ideate' | 'script' | 'direct' | 'export';
export type MotionTone = 'explainer' | 'playful' | 'mystery' | 'hype';
export type PassMode = 'final' | 'ink' | 'nd';

export interface IdeaCard {
  id: string;
  title: string;
  lens: string;
  hook: string;
  twist: string;
  visualMoments: string;
  takeaway: string;
  analogy: string;
}

export interface ScriptLine {
  id: string;
  beat: 'Hook' | 'Stakes' | 'Escalation' | 'Pivot' | 'Payoff' | string;
  speaker: 'NARRATOR' | 'CHAR_A' | 'CHAR_B' | string;
  text: string;
  visualCue: string;
}

export interface PropSpec {
  type: string;
  x: number;
  y: number;
  z: number;
  scale: number;
  rotY?: number;
  anim?: 'none' | 'spin' | 'float' | 'bob';
}

export interface ActorSpec {
  id: string;
  name: string;
  outfit: string;
  expr: string;
  poseL: string;
  poseR: string;
  view: 'front' | 'threeQuarter' | 'back';
  facing: number;
  x: number;
  y?: number;
  z: number;
  scale: number;
  seed: number;
  fx: string;
}

export interface ShotSpec {
  id: string;
  label: string;
  beat: string;
  speaker: string;
  subtitle: string;
  startFrame: number;
  endFrame: number;
  stageKind: 'room' | 'outdoor';
  stagePreset: string;
  lighting: string;
  alert: boolean;
  particles: string;
  cameraScale: string;
  props: PropSpec[];
  actors: ActorSpec[];
  visemes: Array<string | null>;
}

export interface StoryboardPlan {
  title: string;
  language: LanguageCode;
  fps: number;
  totalFrames: number;
  motionTone: MotionTone;
  coreTakeaway: string;
  analogy: string;
  shots: ShotSpec[];
  ragApplied: string[];
}

export interface VaultEntry {
  id: string;
  category: string;
  title: string;
  tags: string[];
  text: string;
  engine_presets: string[];
  score?: number;
}

export interface StarterStory {
  id: string;
  title: string;
  subtitle: string;
  language: LanguageCode;
  durationSec: number;
  motionTone: MotionTone;
  coreTakeaway: string;
  analogy: string;
  lines: ScriptLine[];
  plan: StoryboardPlan;
}
