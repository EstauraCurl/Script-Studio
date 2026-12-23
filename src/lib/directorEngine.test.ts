import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  analyzeScriptPacing,
  compileScriptToStoryboard,
  generateOfflineIdeas,
  generateOfflineScriptFromIdea,
  generateVisemeTrack,
  searchDirectingVault,
} from './directorEngine';
import { VALID_CAMERAS, VALID_LIGHTS, VALID_OUTFITS, VALID_OUTDOORS, VALID_ROOMS } from './catalog';
import type { ScriptLine, VaultEntry } from './types';

const vaultPath = path.resolve('references/film_directing_vault.json');
const VAULT: VaultEntry[] = JSON.parse(fs.readFileSync(vaultPath, 'utf8'));

test('analyzeScriptPacing applies 3.7 w/s for English and 3.0 w/s for Filipino/Taglish', () => {
  const sample: ScriptLine[] = [
    { id: '1', beat: 'Hook', speaker: 'NARRATOR', text: 'One two three four five six seven eight nine ten', visualCue: '' },
  ];
  const en = analyzeScriptPacing(sample, 'en-US');
  const fil = analyzeScriptPacing(sample, 'fil-PH');
  assert.equal(en.wordCount, 10);
  assert.equal(en.targetRate, 3.7);
  assert.equal(fil.targetRate, 3.0);
  assert.ok(fil.estimatedSeconds > 0);
});

test('generateVisemeTrack enforces speaker-scoped lip-sync (strictly null for NARRATOR)', () => {
  const narratorTrack = generateVisemeTrack('A Roman soldier stood guard.', 60, 'NARRATOR');
  assert.equal(narratorTrack.length, 60);
  assert.ok(narratorTrack.every((v) => v === null));

  const charTrack = generateVisemeTrack('Bayad po! Isa lang sa kanto.', 60, 'CHAR_A');
  assert.equal(charTrack.length, 60);
  assert.ok(charTrack.some((v) => v !== null));
  // Final 9 frames (0.3s) enforce stillness hold
  assert.ok(charTrack.slice(-9).every((v) => v === null));
});

test('searchDirectingVault ranks jeepney/Filipino blueprints highest for Manila queries', () => {
  const results = searchDirectingVault(VAULT, 'midnight jeepney kanto rearview mirror tagalog', 3);
  assert.equal(results.length, 3);
  assert.ok(results[0].id.includes('jeepney') || results[0].id.includes('ph_'));
});

test('compileScriptToStoryboard produces contiguous valid 3D/2D shots with alternating scales', () => {
  const lines: ScriptLine[] = [
    { id: '1', beat: 'Hook', speaker: 'NARRATOR', text: 'NASA lost a Mars probe over one metric unit typo.', visualCue: 'Mission control' },
    { id: '2', beat: 'Stakes', speaker: 'CHAR_A', text: 'Sending thrust values in pounds right now!', visualCue: 'Engineer pointing' },
    { id: '3', beat: 'Payoff', speaker: 'CHAR_B', text: 'We needed Newtons!', visualCue: 'Red alert' },
  ];
  const plan = compileScriptToStoryboard('Mars Typo', lines, 'en-US', 'explainer', VAULT);
  assert.equal(plan.shots.length, 3);
  assert.equal(plan.shots[0].startFrame, 0);
  assert.equal(plan.shots[1].startFrame, plan.shots[0].endFrame + 1);
  assert.equal(plan.shots[2].startFrame, plan.shots[1].endFrame + 1);
  assert.equal(plan.totalFrames, plan.shots[2].endFrame + 1);
  assert.notEqual(plan.shots[0].cameraScale, plan.shots[1].cameraScale);

  for (const s of plan.shots) {
    assert.ok(VALID_LIGHTS.has(s.lighting));
    assert.ok(VALID_CAMERAS.has(s.cameraScale));
    if (s.stageKind === 'room') assert.ok(VALID_ROOMS.has(s.stagePreset));
    else assert.ok(VALID_OUTDOORS.has(s.stagePreset));
    for (const a of s.actors) {
      assert.ok(VALID_OUTFITS.has(a.outfit));
    }
  }
});

test('generateOfflineIdeas returns 10 ideas in ideas mode and 5 in remix mode', () => {
  const ten = generateOfflineIdeas('coffee machines', 'ideas', 'en-US');
  const five = generateOfflineIdeas('jeepney commute', 'remix', 'taglish');
  assert.equal(ten.length, 10);
  assert.equal(five.length, 5);
  assert.ok(five[0].lens.includes('Contrarian'));

  const draft = generateOfflineScriptFromIdea(five[0], 'taglish');
  assert.equal(draft.lines.length, 5);
});
