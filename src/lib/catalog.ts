export interface OptionItem {
  value: string;
  label: string;
}

export const ROOM_PRESETS: OptionItem[] = [
  { value: 'missionControl', label: 'Mission Control' },
  { value: 'jeepneyInterior', label: 'Jeepney Cabin (Scrolling)' },
  { value: 'lab', label: 'Science Lab' },
  { value: 'office', label: 'Modern Office' },
  { value: 'kitchen', label: 'Cozy Kitchen' },
  { value: 'courtroom', label: 'Courtroom' },
  { value: 'newsStudio', label: 'News Studio' },
  { value: 'classroom', label: 'Classroom' },
  { value: 'hospital', label: 'Hospital Room' },
  { value: 'library', label: 'Library' },
  { value: 'spaceship', label: 'Spaceship Bridge' },
  { value: 'dungeon', label: 'Stone Dungeon' },
  { value: 'vault', label: 'Bank Vault' },
];

export const OUTDOOR_PRESETS: OptionItem[] = [
  { value: 'phKanto', label: 'Manila Kanto Street' },
  { value: 'phBridge', label: 'Misty Provincial Bridge' },
  { value: 'meadow', label: 'Sunny Meadow' },
  { value: 'cityStreet', label: 'City Street' },
  { value: 'medieval', label: 'Medieval Village' },
  { value: 'desert', label: 'Desert Canyon' },
  { value: 'snow', label: 'Snowy Peaks' },
  { value: 'ocean', label: 'Ocean Coast' },
];

export const LIGHTING_PRESETS: OptionItem[] = [
  { value: 'meadow', label: 'Bright Daylight' },
  { value: 'phNight', label: 'Manila Midnight Mist' },
  { value: 'lab', label: 'Crisp Studio Lab' },
  { value: 'labAlert', label: 'Red Alert Crisis' },
  { value: 'kitchen', label: 'Warm Morning' },
  { value: 'cityNight', label: 'City Night' },
  { value: 'space', label: 'Deep Space' },
  { value: 'marsBurn', label: 'Mars Atmospheric Entry' },
  { value: 'launchpad', label: 'Golden Launchpad' },
  { value: 'medieval', label: 'Historical Dusk' },
  { value: 'desert', label: 'Desert Sun' },
  { value: 'snow', label: 'Crisp Winter' },
  { value: 'ocean', label: 'Coastal Breeze' },
];

export const PARTICLE_PRESETS: OptionItem[] = [
  { value: 'none', label: 'None' },
  { value: 'dust', label: 'Floating Dust' },
  { value: 'rain', label: 'Night Rain' },
  { value: 'leaves', label: 'Autumn Leaves' },
  { value: 'sparks', label: 'Alert Sparks' },
  { value: 'embers', label: 'Warm Embers' },
  { value: 'snow', label: 'Falling Snow' },
  { value: 'stars', label: 'Starfield' },
];

export const CAMERA_SCALES: OptionItem[] = [
  { value: 'establishingWide', label: 'Establishing Wide' },
  { value: 'mediumTwoShot', label: 'Medium Two-Shot' },
  { value: 'closeupReaction', label: 'Close-Up Reaction' },
  { value: 'lowAngleHero', label: 'Low-Angle Hero' },
  { value: 'dollyPushIn', label: 'Dolly Push-In' },
  { value: 'panAcross', label: 'Lateral Pan' },
];

export const PROP_PRESETS: OptionItem[] = [
  { value: 'none', label: 'No Hero Prop' },
  { value: 'jeepney', label: 'Philippine Jeepney' },
  { value: 'rearviewMirror', label: 'Jeepney Rearview Mirror' },
  { value: 'pesoCoin', label: '1968 ₱20 Coin' },
  { value: 'pandesalBag', label: 'Steaming Pandesal Bag' },
  { value: 'console', label: 'Mission Control Console' },
  { value: 'unitBlock', label: '4-Sided Unit Block (N/LB)' },
  { value: 'satellite', label: 'Orbital Satellite' },
  { value: 'planet', label: 'Red Planet' },
  { value: 'plasmaBowShock', label: 'Plasma Bow Shock' },
  { value: 'balanceScale', label: 'Balance Scale' },
  { value: 'highwaySign', label: 'Highway Sign' },
  { value: 'car', label: 'Cartoon Car' },
  { value: 'streetFoodCart', label: 'Street Food Cart' },
  { value: 'sofa', label: 'Living Room Sofa' },
  { value: 'laptop', label: 'Open Laptop' },
  { value: 'wallClock', label: 'Wall Clock' },
  { value: 'tableLamp', label: 'Table Lamp' },
  { value: 'parkBench', label: 'Park Bench' },
  { value: 'rocket', label: 'Launch Rocket' },
  { value: 'radarDish', label: 'Radar Dish' },
  { value: 'deskChair', label: 'Desk & Chair' },
  { value: 'coffeeMug', label: 'Steaming Coffee Mug' },
  { value: 'treasureChest', label: 'Treasure Chest' },
  { value: 'alarmBeacon', label: 'Alarm Beacon' },
  { value: 'bookStack', label: 'Book Stack' },
  { value: 'pottedPlant', label: 'Potted Plant' },
];

export const OUTFIT_PRESETS: OptionItem[] = [
  { value: 'phStudent', label: 'Student (Backpack)' },
  { value: 'jeepDriver', label: 'Jeepney Driver (Bimpo)' },
  { value: 'lola', label: 'Lola (Floral & Bun)' },
  { value: 'shadowGuard', label: 'Shadow Guard (Glowing Eyes)' },
  { value: 'engA', label: 'Engineer A (Headset)' },
  { value: 'engB', label: 'Engineer B (Headset)' },
  { value: 'scientist', label: 'Scientist (Lab Coat)' },
  { value: 'astronaut', label: 'Astronaut' },
  { value: 'legion', label: 'Roman Legionnaire' },
  { value: 'old', label: 'Aged Soldier' },
  { value: 'toga', label: 'Roman Senator' },
  { value: 'king', label: 'King' },
  { value: 'victorian', label: 'Victorian' },
  { value: 'pirate', label: 'Pirate' },
  { value: 'doctor', label: 'Doctor' },
  { value: 'judge', label: 'Judge' },
  { value: 'detective', label: 'Detective' },
  { value: 'ceo', label: 'Executive CEO' },
  { value: 'reporter', label: 'News Reporter' },
  { value: 'builder', label: 'Builder' },
  { value: 'pilot', label: 'Pilot' },
  { value: 'chef', label: 'Chef' },
  { value: 'student', label: 'College Student' },
  { value: 'grad', label: 'Graduate' },
  { value: 'civA', label: 'Civilian A' },
  { value: 'civB', label: 'Civilian B' },
  { value: 'civC', label: 'Civilian C' },
  { value: 'workA', label: 'Worker A' },
  { value: 'workB', label: 'Worker B' },
];

export const EXPRESSION_PRESETS: OptionItem[] = [
  { value: 'neutral', label: 'Neutral' },
  { value: 'proud', label: 'Proud' },
  { value: 'worried', label: 'Worried' },
  { value: 'shock', label: 'Shock' },
  { value: 'panic', label: 'Panic' },
  { value: 'celebrate', label: 'Celebrate' },
  { value: 'smug', label: 'Smug' },
  { value: 'skeptical', label: 'Skeptical' },
  { value: 'thinking', label: 'Thinking' },
  { value: 'deadpan', label: 'Deadpan' },
  { value: 'laugh', label: 'Laugh' },
  { value: 'grin', label: 'Grin' },
  { value: 'stubborn', label: 'Stubborn' },
  { value: 'snore', label: 'Snoring' },
];

export const POSE_PRESETS: OptionItem[] = [
  { value: 'hang', label: 'Relaxed (Empty)' },
  { value: 'point', label: 'Point' },
  { value: 'shrug', label: 'Shrug' },
  { value: 'panic', label: 'Panic Wave' },
  { value: 'thinking', label: 'Chin Think' },
  { value: 'facepalm', label: 'Facepalm' },
  { value: 'up', label: 'Raise Hand' },
  { value: 'fistPump', label: 'Fist Pump' },
  { value: 'wave', label: 'Wave' },
  { value: 'hip', label: 'Hand on Hip' },
  { value: 'cross', label: 'Crossed Arm' },
  { value: 'thumb', label: 'Thumb Point' },
  { value: 'salute', label: 'Salute' },
  { value: 'typing', label: 'Typing' },
  { value: 'slump', label: 'Slump' },
  { value: 'handsBehind', label: 'Hands Behind Back' },
  { value: 'coin', label: 'Hold Coin (Prop)' },
  { value: 'pandesal', label: 'Hold Pandesal (Prop)' },
  { value: 'clipboard', label: 'Hold Clipboard (Prop)' },
  { value: 'coffee', label: 'Hold Coffee (Prop)' },
  { value: 'phone', label: 'Hold Phone (Prop)' },
  { value: 'mic', label: 'Hold Mic (Prop)' },
  { value: 'magnifier', label: 'Hold Magnifier (Prop)' },
];

export const FX_PRESETS: OptionItem[] = [
  { value: 'none', label: 'No FX' },
  { value: 'fxSweat', label: 'Sweat Drops' },
  { value: 'fxLightbulb', label: 'Lightbulb Idea' },
  { value: 'fxExclaim', label: 'Exclamation (!)' },
  { value: 'fxSnore', label: 'Floating Zzz' },
  { value: 'fxCrack', label: 'Impact Crack' },
];

export const VOICE_PRESETS: OptionItem[] = [
  { value: 'Puck', label: 'Puck (Upbeat Storyteller)' },
  { value: 'Kore', label: 'Kore (Crisp & Authoritative)' },
  { value: 'Zephyr', label: 'Zephyr (Bright & Energetic)' },
  { value: 'Charon', label: 'Charon (Deep Documentary)' },
];

export const VALID_ROOMS = new Set(ROOM_PRESETS.map((r) => r.value));
export const VALID_OUTDOORS = new Set(OUTDOOR_PRESETS.map((o) => o.value));
export const VALID_LIGHTS = new Set(LIGHTING_PRESETS.map((l) => l.value));
export const VALID_OUTFITS = new Set(OUTFIT_PRESETS.map((o) => o.value));
export const VALID_PROPS = new Set(PROP_PRESETS.map((p) => p.value));
export const VALID_CAMERAS = new Set(CAMERA_SCALES.map((c) => c.value));
