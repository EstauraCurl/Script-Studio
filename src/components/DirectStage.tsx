import React, { useMemo, useState } from 'react';
import { BookOpen, Plus, Trash2 } from 'lucide-react';
import {
  CAMERA_SCALES,
  EXPRESSION_PRESETS,
  FX_PRESETS,
  LIGHTING_PRESETS,
  OUTDOOR_PRESETS,
  OUTFIT_PRESETS,
  PARTICLE_PRESETS,
  POSE_PRESETS,
  PROP_PRESETS,
  ROOM_PRESETS,
} from '../lib/catalog';
import { searchDirectingVault } from '../lib/directorEngine';
import type { ActorSpec, ShotSpec, StoryboardPlan, VaultEntry } from '../lib/types';

interface DirectStageProps {
  plan: StoryboardPlan;
  selectedShotId: string;
  onSelectShot: (shotId: string, startFrame: number) => void;
  onUpdateShot: (shotId: string, updater: (shot: ShotSpec) => ShotSpec) => void;
  vault: VaultEntry[];
}

export const DirectStage: React.FC<DirectStageProps> = ({
  plan,
  selectedShotId,
  onSelectShot,
  onUpdateShot,
  vault,
}) => {
  const [vaultQuery, setVaultQuery] = useState('');

  const shot = plan.shots.find((s) => s.id === selectedShotId) || plan.shots[0];

  const vaultMatches = useMemo(() => {
    const q = vaultQuery.trim() || `${plan.title} ${shot?.stagePreset || ''} ${shot?.subtitle || ''}`;
    return searchDirectingVault(vault, q, 4);
  }, [vault, vaultQuery, plan.title, shot?.stagePreset, shot?.subtitle]);

  if (!shot) return null;

  const primaryProp = shot.props[0];

  function handleStageKindChange(kind: 'room' | 'outdoor') {
    onUpdateShot(shot.id, (s) => ({
      ...s,
      stageKind: kind,
      stagePreset: kind === 'room' ? 'missionControl' : 'phKanto',
    }));
  }

  function handlePropTypeChange(type: string) {
    onUpdateShot(shot.id, (s) => {
      if (type === 'none') return { ...s, props: [] };
      const existing = s.props[0];
      return {
        ...s,
        props: [
          {
            type,
            x: existing?.x ?? 0,
            y: type === 'planet' || type === 'satellite' || type === 'rearviewMirror' ? 2.15 : 0,
            z: existing?.z ?? -1.7,
            scale: type === 'jeepney' ? 0.72 : type === 'planet' ? 0.52 : 0.92,
            anim: existing?.anim ?? (type === 'pesoCoin' || type === 'unitBlock' ? 'spin' : 'float'),
          },
        ],
      };
    });
  }

  function updateActor(idx: number, patch: Partial<ActorSpec>) {
    onUpdateShot(shot.id, (s) => ({
      ...s,
      actors: s.actors.map((a, i) => (i === idx ? { ...a, ...patch } : a)),
    }));
  }

  function addActor() {
    if (shot.actors.length >= 3) return;
    onUpdateShot(shot.id, (s) => ({
      ...s,
      actors: [
        ...s.actors,
        {
          id: s.actors.length === 0 ? 'CHAR_A' : s.actors.length === 1 ? 'CHAR_B' : 'CHAR_C',
          name: `Actor ${s.actors.length + 1}`,
          outfit: 'civA',
          expr: 'neutral',
          poseL: 'hang',
          poseR: 'wave',
          view: 'front',
          facing: s.actors.length % 2 === 0 ? 1 : -1,
          x: s.actors.length === 0 ? -0.9 : s.actors.length === 1 ? 0.95 : 0,
          z: s.actors.length === 2 ? -0.35 : 0.25,
          scale: 0.94,
          seed: 11 + s.actors.length * 7,
          fx: 'none',
        },
      ],
    }));
  }

  function removeActor(idx: number) {
    if (shot.actors.length <= 1) return;
    onUpdateShot(shot.id, (s) => ({
      ...s,
      actors: s.actors.filter((_, i) => i !== idx),
    }));
  }

  function applyVaultPreset(entry: VaultEntry) {
    onUpdateShot(shot.id, (s) => {
      const next = { ...s };
      for (const preset of entry.engine_presets) {
        if (ROOM_PRESETS.some((r) => r.value === preset)) {
          next.stageKind = 'room';
          next.stagePreset = preset;
        } else if (OUTDOOR_PRESETS.some((o) => o.value === preset)) {
          next.stageKind = 'outdoor';
          next.stagePreset = preset;
        } else if (LIGHTING_PRESETS.some((l) => l.value === preset)) {
          next.lighting = preset;
          next.alert = preset === 'labAlert';
        }
      }
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-[#18181B]">
            Direct 3D Worlds & 2D Beanhead Cast
          </h1>
          <span className="text-xs text-[#71717A] font-mono tabular-nums">
            Shot {shot.label} · Frames {shot.startFrame}–{shot.endFrame}
          </span>
        </div>
        <p className="text-sm text-[#52525B]">
          Every change below updates the live 9:16 Three.js world and Beanhead characters immediately.
        </p>
      </section>

      {/* Shot Strip */}
      <div className="flex flex-wrap gap-2">
        {plan.shots.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onSelectShot(s.id, s.startFrame)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              s.id === shot.id
                ? 'bg-[#18181B] text-white border-[#18181B]'
                : 'bg-white text-[#52525B] border-[#E4E0D8] hover:text-[#18181B]'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* 3D World, Lighting, Camera & Hero Prop */}
      <section className="bg-white border border-[#E4E0D8] rounded-xl p-4 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#18181B]">3D Stage, Lighting & Camera</h2>
          <div className="inline-flex bg-[#F7F5F0] p-0.5 rounded-lg border border-[#E4E0D8]">
            <button
              type="button"
              onClick={() => handleStageKindChange('room')}
              aria-pressed={shot.stageKind === 'room'}
              className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                shot.stageKind === 'room' ? 'bg-white text-[#18181B] shadow-xs' : 'text-[#52525B]'
              }`}
            >
              Indoor Room (13)
            </button>
            <button
              type="button"
              onClick={() => handleStageKindChange('outdoor')}
              aria-pressed={shot.stageKind === 'outdoor'}
              className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                shot.stageKind === 'outdoor' ? 'bg-white text-[#18181B] shadow-xs' : 'text-[#52525B]'
              }`}
            >
              Outdoor World (8)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="stage-preset" className="text-xs font-semibold text-[#52525B]">
              {shot.stageKind === 'room' ? '3D Room Preset' : '3D Outdoor Biome'}
            </label>
            <select
              id="stage-preset"
              value={shot.stagePreset}
              onChange={(e) => onUpdateShot(shot.id, (s) => ({ ...s, stagePreset: e.target.value }))}
              className="px-2.5 py-2 bg-[#F7F5F0] border border-[#D8D3C8] rounded-lg text-xs font-medium text-[#18181B]"
            >
              {(shot.stageKind === 'room' ? ROOM_PRESETS : OUTDOOR_PRESETS).map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="light-preset" className="text-xs font-semibold text-[#52525B]">
              Biome Lighting
            </label>
            <select
              id="light-preset"
              value={shot.lighting}
              onChange={(e) => onUpdateShot(shot.id, (s) => ({ ...s, lighting: e.target.value }))}
              className="px-2.5 py-2 bg-[#F7F5F0] border border-[#D8D3C8] rounded-lg text-xs font-medium text-[#18181B]"
            >
              {LIGHTING_PRESETS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="camera-scale" className="text-xs font-semibold text-[#52525B]">
              Camera Choreography
            </label>
            <select
              id="camera-scale"
              value={shot.cameraScale}
              onChange={(e) => onUpdateShot(shot.id, (s) => ({ ...s, cameraScale: e.target.value }))}
              className="px-2.5 py-2 bg-[#F7F5F0] border border-[#D8D3C8] rounded-lg text-xs font-medium text-[#18181B]"
            >
              {CAMERA_SCALES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="particle-preset" className="text-xs font-semibold text-[#52525B]">
              Atmospheric Particles
            </label>
            <select
              id="particle-preset"
              value={shot.particles}
              onChange={(e) => onUpdateShot(shot.id, (s) => ({ ...s, particles: e.target.value }))}
              className="px-2.5 py-2 bg-[#F7F5F0] border border-[#D8D3C8] rounded-lg text-xs font-medium text-[#18181B]"
            >
              {PARTICLE_PRESETS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="prop-preset" className="text-xs font-semibold text-[#52525B]">
              3D Hero Prop
            </label>
            <select
              id="prop-preset"
              value={primaryProp?.type || 'none'}
              onChange={(e) => handlePropTypeChange(e.target.value)}
              className="px-2.5 py-2 bg-[#F7F5F0] border border-[#D8D3C8] rounded-lg text-xs font-medium text-[#18181B]"
            >
              {PROP_PRESETS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="prop-anim" className="text-xs font-semibold text-[#52525B]">
              Prop Motion / Room Alert
            </label>
            <div className="flex items-center gap-2">
              <select
                id="prop-anim"
                disabled={!primaryProp}
                value={primaryProp?.anim || 'none'}
                onChange={(e) =>
                  onUpdateShot(shot.id, (s) => ({
                    ...s,
                    props: s.props.map((p, i) =>
                      i === 0 ? { ...p, anim: e.target.value as 'none' | 'spin' | 'float' | 'bob' } : p,
                    ),
                  }))
                }
                className="flex-1 px-2.5 py-2 bg-[#F7F5F0] border border-[#D8D3C8] rounded-lg text-xs font-medium text-[#18181B] disabled:opacity-50"
              >
                <option value="none">Static</option>
                <option value="float">Float Sway</option>
                <option value="spin">360° Spin</option>
                <option value="bob">Bounce Bob</option>
              </select>

              <button
                type="button"
                onClick={() => onUpdateShot(shot.id, (s) => ({ ...s, alert: !s.alert }))}
                aria-pressed={shot.alert}
                className={`px-2.5 py-2 rounded-lg text-xs font-semibold border whitespace-nowrap cursor-pointer ${
                  shot.alert
                    ? 'bg-[#D9432B] text-white border-[#D9432B]'
                    : 'bg-[#F7F5F0] text-[#52525B] border-[#D8D3C8]'
                }`}
              >
                Alert
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2D Beanhead Cast Editor */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#18181B]">2D Beanhead Cast ({shot.actors.length}/3)</h2>
          {shot.actors.length < 3 && (
            <button
              type="button"
              onClick={addActor}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#D8D3C8] bg-white text-xs font-semibold text-[#18181B] hover:bg-[#EFECE4] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Character</span>
            </button>
          )}
        </div>

        <div className="flex flex-col gap-3">
          {shot.actors.map((actor, idx) => (
            <div key={`${shot.id}-actor-${idx}`} className="bg-white border border-[#E4E0D8] rounded-xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#18181B]">
                  {actor.id} · Screen {actor.x < 0 ? 'Left' : actor.x > 0 ? 'Right' : 'Center'}
                </p>
                {shot.actors.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Remove ${actor.id}`}
                    onClick={() => removeActor(idx)}
                    className="p-1 text-[#71717A] hover:text-[#D9432B] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-[#52525B]">Archetype Outfit</label>
                  <select
                    aria-label={`${actor.id} outfit`}
                    value={actor.outfit}
                    onChange={(e) => updateActor(idx, { outfit: e.target.value })}
                    className="px-2 py-1.5 bg-[#F7F5F0] border border-[#D8D3C8] rounded-md text-xs text-[#18181B]"
                  >
                    {OUTFIT_PRESETS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-[#52525B]">Expression</label>
                  <select
                    aria-label={`${actor.id} expression`}
                    value={actor.expr}
                    onChange={(e) => updateActor(idx, { expr: e.target.value })}
                    className="px-2 py-1.5 bg-[#F7F5F0] border border-[#D8D3C8] rounded-md text-xs text-[#18181B]"
                  >
                    {EXPRESSION_PRESETS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-[#52525B]">Reaction FX</label>
                  <select
                    aria-label={`${actor.id} reaction FX`}
                    value={actor.fx}
                    onChange={(e) => updateActor(idx, { fx: e.target.value })}
                    className="px-2 py-1.5 bg-[#F7F5F0] border border-[#D8D3C8] rounded-md text-xs text-[#18181B]"
                  >
                    {FX_PRESETS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-[#52525B]">Left Arm Pose</label>
                  <select
                    aria-label={`${actor.id} left arm`}
                    value={actor.poseL}
                    onChange={(e) => updateActor(idx, { poseL: e.target.value })}
                    className="px-2 py-1.5 bg-[#F7F5F0] border border-[#D8D3C8] rounded-md text-xs text-[#18181B]"
                  >
                    {POSE_PRESETS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-[#52525B]">Right Arm Pose</label>
                  <select
                    aria-label={`${actor.id} right arm`}
                    value={actor.poseR}
                    onChange={(e) => updateActor(idx, { poseR: e.target.value })}
                    className="px-2 py-1.5 bg-[#F7F5F0] border border-[#D8D3C8] rounded-md text-xs text-[#18181B]"
                  >
                    {POSE_PRESETS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-[#52525B]">View Angle</label>
                  <select
                    aria-label={`${actor.id} view`}
                    value={actor.view}
                    onChange={(e) => updateActor(idx, { view: e.target.value as ActorSpec['view'] })}
                    className="px-2 py-1.5 bg-[#F7F5F0] border border-[#D8D3C8] rounded-md text-xs text-[#18181B]"
                  >
                    <option value="front">Front</option>
                    <option value="threeQuarter">3/4 Turn</option>
                    <option value="back">Back View</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Film Directing RAG Vault */}
      <section className="bg-white border border-[#E4E0D8] rounded-xl p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#D9432B]" />
            <h2 className="text-sm font-bold text-[#18181B]">Film Directing Knowledge Vault (RAG)</h2>
          </div>
          <input
            type="search"
            aria-label="Search directing vault"
            value={vaultQuery}
            onChange={(e) => setVaultQuery(e.target.value)}
            placeholder="Search blueprints (e.g., jeepney, mars, push-in)..."
            className="px-3 py-1.5 bg-[#F7F5F0] border border-[#D8D3C8] rounded-lg text-xs text-[#18181B] w-full sm:w-64"
          />
        </div>

        <div className="divide-y divide-[#EFECE4]">
          {vaultMatches.map((entry) => (
            <div key={entry.id} className="py-3 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#18181B]">{entry.title}</p>
                <p className="text-xs text-[#52525B] mt-1 leading-relaxed">{entry.text}</p>
              </div>
              {entry.engine_presets.some(
                (p) =>
                  ROOM_PRESETS.some((r) => r.value === p) ||
                  OUTDOOR_PRESETS.some((o) => o.value === p) ||
                  LIGHTING_PRESETS.some((l) => l.value === p),
              ) && (
                <button
                  type="button"
                  onClick={() => applyVaultPreset(entry)}
                  className="px-3 py-1.5 rounded-md border border-[#D8D3C8] bg-[#F7F5F0] text-xs font-semibold text-[#18181B] hover:bg-[#EFECE4] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Apply Look
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
