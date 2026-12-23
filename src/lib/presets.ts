import { compileScriptToStoryboard } from './directorEngine';
import type { ScriptLine, StarterStory } from './types';

function makeJeepneyStory(): StarterStory {
  const lines: ScriptLine[] = [
    {
      id: 'jp-1',
      beat: 'Hook',
      speaker: 'NARRATOR',
      text: 'Alas-dose ng gabi sa kanto, sumakay si Marco sa pinakamalinis na jeepney sa buong Maynila.',
      visualCue: 'Midnight Manila kanto with glowing jeepney headlights and sari-sari store.',
    },
    {
      id: 'jp-2',
      beat: 'Stakes',
      speaker: 'CHAR_A',
      text: 'Bayad po! Isa lang sa kanto — teka, bakit ang tahimik ng mga pasahero?',
      visualCue: 'Inside moving jeepney cabin, student handing a peso coin forward.',
    },
    {
      id: 'jp-3',
      beat: 'Escalation',
      speaker: 'CHAR_B',
      text: 'Walang babaan hanggang tulay, iho. Tumingin ka sa salamin.',
      visualCue: 'Jeepney driver glances at rearview mirror while night streetlights streak past.',
    },
    {
      id: 'jp-4',
      beat: 'Pivot',
      speaker: 'NARRATOR',
      text: 'Pag-abot sa tulay, wala palang ibang pasahero — at ang sukli sa kamay niya ay bente pesos mula 1968.',
      visualCue: 'Misty provincial bridge confrontation with spinning 1968 coin and shadow guard.',
    },
    {
      id: 'jp-5',
      beat: 'Payoff',
      speaker: 'CHAR_A',
      text: 'Lola! Gumising ako na may mainit na pandesal — pero hawak ko pa rin ang barya!',
      visualCue: 'Warm morning kitchen with steaming pandesal bag and proud Lola.',
    },
  ];

  const plan = compileScriptToStoryboard(
    'The Midnight Jeepney Coin',
    lines,
    'taglish',
    'mystery',
    [],
    {
      coreTakeaway: 'Never ignore the signboard on a midnight ride.',
      analogy: 'Like checking the year on your change only after you step off.',
    },
    [
      {
        label: '1. Midnight Kanto',
        stageKind: 'outdoor',
        stagePreset: 'phKanto',
        lighting: 'phNight',
        particles: 'dust',
        cameraScale: 'establishingWide',
        propType: 'jeepney',
        propAnim: 'bob',
        actors: [
          { id: 'CHAR_A', outfit: 'phStudent', expr: 'thinking', poseL: 'coin', poseR: 'wave', fx: 'none' },
          { id: 'CHAR_B', outfit: 'jeepDriver', expr: 'smug', poseL: 'hang', poseR: 'point', fx: 'none' },
        ],
      },
      {
        label: '2. Inside Jeepney',
        stageKind: 'room',
        stagePreset: 'jeepneyInterior',
        lighting: 'phNight',
        particles: 'none',
        cameraScale: 'mediumTwoShot',
        propType: 'rearviewMirror',
        propAnim: 'float',
        actors: [
          { id: 'CHAR_A', outfit: 'phStudent', expr: 'worried', poseL: 'coin', poseR: 'shrug', fx: 'fxSweat' },
          { id: 'CHAR_B', outfit: 'jeepDriver', expr: 'deadpan', poseL: 'hang', poseR: 'hip', fx: 'none' },
        ],
      },
      {
        label: '3. Mirror Alert',
        stageKind: 'room',
        stagePreset: 'jeepneyInterior',
        lighting: 'labAlert',
        alert: true,
        particles: 'sparks',
        cameraScale: 'closeupReaction',
        propType: 'rearviewMirror',
        propAnim: 'float',
        actors: [
          { id: 'CHAR_A', outfit: 'phStudent', expr: 'shock', poseL: 'panic', poseR: 'panic', fx: 'fxExclaim' },
          { id: 'CHAR_B', outfit: 'jeepDriver', expr: 'grin', poseL: 'point', poseR: 'hang', fx: 'none' },
        ],
      },
      {
        label: '4. Misty Bridge',
        stageKind: 'outdoor',
        stagePreset: 'phBridge',
        lighting: 'phNight',
        particles: 'rain',
        cameraScale: 'dollyPushIn',
        propType: 'pesoCoin',
        propAnim: 'spin',
        actors: [
          { id: 'CHAR_A', outfit: 'phStudent', expr: 'panic', poseL: 'panic', poseR: 'coin', fx: 'fxSweat' },
          { id: 'CHAR_B', outfit: 'shadowGuard', expr: 'deadpan', poseL: 'up', poseR: 'point', fx: 'none' },
        ],
      },
      {
        label: '5. Morning Epilogue',
        stageKind: 'room',
        stagePreset: 'kitchen',
        lighting: 'kitchen',
        particles: 'none',
        cameraScale: 'establishingWide',
        propType: 'pandesalBag',
        propAnim: 'float',
        actors: [
          { id: 'CHAR_A', outfit: 'phStudent', expr: 'shock', poseL: 'coin', poseR: 'up', fx: 'fxLightbulb' },
          { id: 'CHAR_B', outfit: 'lola', expr: 'proud', poseL: 'pandesal', poseR: 'wave', fx: 'none' },
        ],
      },
    ],
  );

  return {
    id: 'midnight-jeepney',
    title: 'The Midnight Jeepney Coin',
    subtitle: 'Filipino supernatural mystery-comedy · Taglish',
    language: 'taglish',
    durationSec: 25,
    motionTone: 'mystery',
    coreTakeaway: plan.coreTakeaway,
    analogy: plan.analogy,
    lines,
    plan,
  };
}

function makeMarsStory(): StarterStory {
  const lines: ScriptLine[] = [
    {
      id: 'ms-1',
      beat: 'Hook',
      speaker: 'NARRATOR',
      text: 'In 1999, NASA lost a 125-million-dollar Mars orbiter over a middle-school math mistake.',
      visualCue: 'Bright Mission Control room with triple console and confident engineers.',
    },
    {
      id: 'ms-2',
      beat: 'Stakes',
      speaker: 'CHAR_A',
      text: 'Trajectory looks spotless! Sending thrust numbers in pound-seconds right now.',
      visualCue: 'Engineer A celebrating at console while Engineer B squints skeptically.',
    },
    {
      id: 'ms-3',
      beat: 'Escalation',
      speaker: 'CHAR_B',
      text: 'Wait — pound-seconds? Our flight computer expects Newton-seconds!',
      visualCue: '4-sided unit block spinning between them as Mission Control flips to red alert.',
    },
    {
      id: 'ms-4',
      beat: 'Pivot',
      speaker: 'NARRATOR',
      text: 'It was like driving 100 miles per hour past a sign meant for kilometers — the probe dipped straight into Mars.',
      visualCue: 'Orbital cutaway of Mars planet and satellite entering fiery atmosphere.',
    },
    {
      id: 'ms-5',
      beat: 'Payoff',
      speaker: 'NARRATOR',
      text: 'Every bolt worked flawlessly. Two brilliant teams just forgot to check the ruler.',
      visualCue: 'Balance scale tipping in Mission Control as both engineers facepalm.',
    },
  ];

  const plan = compileScriptToStoryboard(
    'The $125M Mars Metric Typo',
    lines,
    'en-US',
    'explainer',
    [],
    {
      coreTakeaway: 'Shared assumptions break bigger systems than broken hardware.',
      analogy: 'Reading a speed limit in miles when the road is built for kilometers.',
    },
    [
      {
        label: '1. Mission Control',
        stageKind: 'room',
        stagePreset: 'missionControl',
        lighting: 'lab',
        particles: 'none',
        cameraScale: 'establishingWide',
        propType: 'console',
        propAnim: 'none',
        actors: [
          { id: 'CHAR_A', outfit: 'engA', expr: 'proud', poseL: 'point', poseR: 'clipboard', fx: 'none' },
          { id: 'CHAR_B', outfit: 'engB', expr: 'thinking', poseL: 'thinking', poseR: 'hang', fx: 'none' },
        ],
      },
      {
        label: '2. Unit Mismatch',
        stageKind: 'room',
        stagePreset: 'missionControl',
        lighting: 'lab',
        particles: 'none',
        cameraScale: 'mediumTwoShot',
        propType: 'unitBlock',
        propAnim: 'spin',
        actors: [
          { id: 'CHAR_A', outfit: 'engA', expr: 'celebrate', poseL: 'fistPump', poseR: 'up', fx: 'fxLightbulb' },
          { id: 'CHAR_B', outfit: 'engB', expr: 'skeptical', poseL: 'cross', poseR: 'hang', fx: 'none' },
        ],
      },
      {
        label: '3. Red Alert!',
        stageKind: 'room',
        stagePreset: 'missionControl',
        lighting: 'labAlert',
        alert: true,
        particles: 'sparks',
        cameraScale: 'closeupReaction',
        propType: 'alarmBeacon',
        propAnim: 'bob',
        actors: [
          { id: 'CHAR_A', outfit: 'engA', expr: 'shock', poseL: 'panic', poseR: 'panic', fx: 'fxExclaim' },
          { id: 'CHAR_B', outfit: 'engB', expr: 'panic', poseL: 'facepalm', poseR: 'point', fx: 'fxSweat' },
        ],
      },
      {
        label: '4. Orbital Entry',
        stageKind: 'outdoor',
        stagePreset: 'desert',
        lighting: 'marsBurn',
        particles: 'embers',
        cameraScale: 'dollyPushIn',
        propType: 'satellite',
        propAnim: 'float',
        actors: [
          { id: 'CHAR_A', outfit: 'astronaut', expr: 'worried', poseL: 'shrug', poseR: 'point', fx: 'fxSweat' },
        ],
      },
      {
        label: '5. The Scale Payoff',
        stageKind: 'room',
        stagePreset: 'lab',
        lighting: 'lab',
        particles: 'none',
        cameraScale: 'establishingWide',
        propType: 'balanceScale',
        propAnim: 'float',
        actors: [
          { id: 'CHAR_A', outfit: 'engA', expr: 'deadpan', poseL: 'facepalm', poseR: 'hang', fx: 'none' },
          { id: 'CHAR_B', outfit: 'engB', expr: 'deadpan', poseL: 'shrug', poseR: 'hang', fx: 'none' },
        ],
      },
    ],
  );

  return {
    id: 'mars-metric-typo',
    title: 'The $125M Mars Metric Typo',
    subtitle: 'Engineering explainer satire · English',
    language: 'en-US',
    durationSec: 24,
    motionTone: 'explainer',
    coreTakeaway: plan.coreTakeaway,
    analogy: plan.analogy,
    lines,
    plan,
  };
}

function makeSoldierStory(): StarterStory {
  const lines: ScriptLine[] = [
    {
      id: 'sol-1',
      beat: 'Hook',
      speaker: 'NARRATOR',
      text: 'A Roman soldier stood guard at a wooden bridge for thirty years, refusing to leave his post.',
      visualCue: 'Medieval village and wooden bridge in daylight.',
    },
    {
      id: 'sol-2',
      beat: 'Stakes',
      speaker: 'CHAR_B',
      text: 'The empire collapsed years ago! Come home already!',
      visualCue: 'Roman senator gesturing while the stubborn legionnaire stays planted.',
    },
    {
      id: 'sol-3',
      beat: 'Escalation',
      speaker: 'NARRATOR',
      text: 'Decades passed and townsfolk called him crazy — until workers finally lifted his rusty helmet.',
      visualCue: 'Aged soldier sleeping upright as workers approach.',
    },
    {
      id: 'sol-4',
      beat: 'Payoff',
      speaker: 'NARRATOR',
      text: 'Carved inside were five words: The bridge is not safe. Beneath it, every support had rotted away.',
      visualCue: 'Workers in shock as leaves drift past the old bridge.',
    },
  ];

  const plan = compileScriptToStoryboard(
    'The Soldier Who Never Left',
    lines,
    'en-US',
    'mystery',
    [],
    {
      coreTakeaway: 'Sometimes stubbornness is quiet protection nobody notices.',
      analogy: 'Like a warning sign written where only the brave will read it.',
    },
    [
      {
        label: '1. On Guard',
        stageKind: 'outdoor',
        stagePreset: 'medieval',
        lighting: 'meadow',
        particles: 'leaves',
        cameraScale: 'establishingWide',
        propType: 'parkBench',
        propAnim: 'none',
        actors: [
          { id: 'CHAR_A', outfit: 'legion', expr: 'stubborn', poseL: 'hang', poseR: 'hang', fx: 'none' },
        ],
      },
      {
        label: '2. Refusal',
        stageKind: 'outdoor',
        stagePreset: 'medieval',
        lighting: 'medieval',
        particles: 'leaves',
        cameraScale: 'mediumTwoShot',
        propType: 'none',
        actors: [
          { id: 'CHAR_A', outfit: 'legion', expr: 'stubborn', poseL: 'cross', poseR: 'hang', fx: 'none' },
          { id: 'CHAR_B', outfit: 'toga', expr: 'worried', poseL: 'thumb', poseR: 'hip', fx: 'fxSweat' },
        ],
      },
      {
        label: '3. Thirty Years',
        stageKind: 'outdoor',
        stagePreset: 'phBridge',
        lighting: 'medieval',
        particles: 'dust',
        cameraScale: 'dollyPushIn',
        propType: 'treasureChest',
        propAnim: 'none',
        actors: [
          { id: 'CHAR_A', outfit: 'old', expr: 'snore', poseL: 'hang', poseR: 'hang', fx: 'fxSnore' },
          { id: 'CHAR_B', outfit: 'workA', expr: 'thinking', poseL: 'point', poseR: 'hang', fx: 'none' },
        ],
      },
      {
        label: '4. The Secret',
        stageKind: 'outdoor',
        stagePreset: 'phBridge',
        lighting: 'meadow',
        particles: 'leaves',
        cameraScale: 'closeupReaction',
        propType: 'balanceScale',
        propAnim: 'float',
        actors: [
          { id: 'CHAR_A', outfit: 'workA', expr: 'shock', poseL: 'panic', poseR: 'panic', fx: 'fxExclaim' },
          { id: 'CHAR_B', outfit: 'workB', expr: 'shock', poseL: 'panic', poseR: 'panic', fx: 'fxSweat' },
        ],
      },
    ],
  );

  return {
    id: 'soldier-bridge',
    title: 'The Soldier Who Never Left',
    subtitle: 'Classic kit showcase story · English',
    language: 'en-US',
    durationSec: 20,
    motionTone: 'mystery',
    coreTakeaway: plan.coreTakeaway,
    analogy: plan.analogy,
    lines,
    plan,
  };
}

export const STARTER_STORIES: StarterStory[] = [
  makeJeepneyStory(),
  makeMarsStory(),
  makeSoldierStory(),
];
