import React, { useState } from 'react';
import { Plus, Trash2, Mic, Clapperboard, Sparkles } from 'lucide-react';
import type { LanguageCode, MotionTone, ScriptLine } from '../lib/types';
import { analyzeScriptPacing } from '../lib/directorEngine';
import { VOICE_PRESETS } from '../lib/catalog';

interface ScriptStageProps {
  title: string;
  onTitleChange: (title: string) => void;
  language: LanguageCode;
  motionTone: MotionTone;
  onMotionToneChange: (tone: MotionTone) => void;
  coreTakeaway: string;
  onCoreTakeawayChange: (val: string) => void;
  analogy: string;
  onAnalogyChange: (val: string) => void;
  lines: ScriptLine[];
  onLinesChange: (lines: ScriptLine[]) => void;
  ttsAudioUrl: string | null;
  onTtsAudioUrl: (url: string | null) => void;
  onBuildStoryboard: () => void;
  onDirectWithGemini: () => Promise<void>;
  directingAi: boolean;
  aiError: string | null;
}

export const ScriptStage: React.FC<ScriptStageProps> = ({
  title,
  onTitleChange,
  language,
  motionTone,
  onMotionToneChange,
  coreTakeaway,
  onCoreTakeawayChange,
  analogy,
  onAnalogyChange,
  lines,
  onLinesChange,
  ttsAudioUrl,
  onTtsAudioUrl,
  onBuildStoryboard,
  onDirectWithGemini,
  directingAi,
  aiError,
}) => {
  const [voice, setVoice] = useState('Puck');
  const [ttsLoading, setTtsLoading] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);

  const pacing = analyzeScriptPacing(lines, language);

  function updateLine(id: string, patch: Partial<ScriptLine>) {
    onLinesChange(lines.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }

  function addLine() {
    onLinesChange([
      ...lines,
      {
        id: `beat-${Date.now()}`,
        beat: 'Escalation',
        speaker: 'CHAR_A',
        text: '',
        visualCue: 'Medium shot with expressive pose.',
      },
    ]);
  }

  function removeLine(id: string) {
    if (lines.length <= 1) return;
    onLinesChange(lines.filter((l) => l.id !== id));
  }

  async function handleGenerateVoiceover() {
    setTtsError(null);
    const spoken = lines
      .map((l) => l.text.trim())
      .filter(Boolean)
      .join(' ');
    if (!spoken) {
      setTtsError('Write at least one script line before generating voiceover.');
      return;
    }

    setTtsLoading(true);
    try {
      const resp = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: spoken, language, voice }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setTtsError(data.error || 'Gemini TTS failed.');
        return;
      }
      onTtsAudioUrl(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
    } catch {
      setTtsError('Network error contacting /api/tts.');
    } finally {
      setTtsLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-[#18181B]">
            Script & Speaker-Scoped Voiceover
          </h1>
          <p className="text-xs text-[#52525B] font-mono tabular-nums">
            {pacing.wordCount} words · {pacing.estimatedSeconds}s est. · {pacing.targetRate} w/s ({language})
          </p>
        </div>
        <p className="text-sm text-[#52525B]">
          Narrator lines keep 2D characters acting silently; character lines (`CHAR_A` / `CHAR_B`) trigger automatic Beanhead lip-sync visemes.
        </p>
      </section>

      {/* Story Spine */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white border border-[#E4E0D8] rounded-xl p-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="script-title" className="text-xs font-semibold text-[#52525B]">
            Short Title
          </label>
          <input
            id="script-title"
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            className="px-3 py-2 bg-[#F7F5F0] border border-[#D8D3C8] rounded-lg text-sm font-medium text-[#18181B]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="motion-tone" className="text-xs font-semibold text-[#52525B]">
            Motion Language Lock
          </label>
          <select
            id="motion-tone"
            value={motionTone}
            onChange={(e) => onMotionToneChange(e.target.value as MotionTone)}
            className="px-3 py-2 bg-[#F7F5F0] border border-[#D8D3C8] rounded-lg text-sm text-[#18181B]"
          >
            <option value="explainer">Explainer (Crisp & Snappy)</option>
            <option value="playful">Playful (Bouncy Overshoot)</option>
            <option value="mystery">Mystery (Slow Creeping Glide)</option>
            <option value="hype">Hype (Fast Beat-Synced Cuts)</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="core-takeaway" className="text-xs font-semibold text-[#52525B]">
            Core Takeaway (One Sentence)
          </label>
          <input
            id="core-takeaway"
            type="text"
            value={coreTakeaway}
            onChange={(e) => onCoreTakeawayChange(e.target.value)}
            className="px-3 py-2 bg-[#F7F5F0] border border-[#D8D3C8] rounded-lg text-sm text-[#18181B]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="everyday-analogy" className="text-xs font-semibold text-[#52525B]">
            Consistent Everyday Analogy
          </label>
          <input
            id="everyday-analogy"
            type="text"
            value={analogy}
            onChange={(e) => onAnalogyChange(e.target.value)}
            className="px-3 py-2 bg-[#F7F5F0] border border-[#D8D3C8] rounded-lg text-sm text-[#18181B]"
          />
        </div>
      </section>

      {/* Beat-by-Beat Script Lines */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#18181B]">Beat-by-Beat Dialogue & Narration</h2>
          <button
            type="button"
            onClick={addLine}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8D3C8] bg-white text-xs font-semibold text-[#18181B] hover:bg-[#EFECE4] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Beat</span>
          </button>
        </div>

        <div className="flex flex-col gap-3">
          {lines.map((line, idx) => (
            <div key={line.id} className="bg-white border border-[#E4E0D8] rounded-xl p-4 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono tabular-nums text-[#71717A]">0{idx + 1}.</span>
                  <select
                    aria-label={`Beat type for line ${idx + 1}`}
                    value={line.beat}
                    onChange={(e) => updateLine(line.id, { beat: e.target.value })}
                    className="px-2.5 py-1 bg-[#F7F5F0] border border-[#D8D3C8] rounded-md text-xs font-semibold text-[#18181B]"
                  >
                    <option value="Hook">Hook</option>
                    <option value="Stakes">Stakes</option>
                    <option value="Escalation">Escalation</option>
                    <option value="Pivot">Pivot</option>
                    <option value="Payoff">Payoff</option>
                  </select>

                  <select
                    aria-label={`Speaker for line ${idx + 1}`}
                    value={line.speaker}
                    onChange={(e) => updateLine(line.id, { speaker: e.target.value })}
                    className="px-2.5 py-1 bg-[#F7F5F0] border border-[#D8D3C8] rounded-md text-xs font-semibold text-[#18181B]"
                  >
                    <option value="NARRATOR">Narrator (Silent Acting)</option>
                    <option value="CHAR_A">Character A (Lip-Sync)</option>
                    <option value="CHAR_B">Character B (Lip-Sync)</option>
                  </select>
                </div>

                {lines.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Remove beat ${idx + 1}`}
                    onClick={() => removeLine(line.id)}
                    className="p-1.5 text-[#71717A] hover:text-[#D9432B] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <textarea
                aria-label={`Spoken line ${idx + 1}`}
                rows={2}
                value={line.text}
                onChange={(e) => updateLine(line.id, { text: e.target.value })}
                placeholder="Write spoken dialogue or narration..."
                className="w-full px-3 py-2 bg-[#F7F5F0] border border-[#D8D3C8] rounded-lg text-sm text-[#18181B] leading-relaxed"
              />

              <input
                aria-label={`Visual cue for beat ${idx + 1}`}
                type="text"
                value={line.visualCue}
                onChange={(e) => updateLine(line.id, { visualCue: e.target.value })}
                placeholder="Visual staging cue (e.g., Jeepney interior, rearview mirror reveal, Mission Control red alert)"
                className="w-full px-3 py-1.5 bg-white border border-[#E4E0D8] rounded-lg text-xs text-[#52525B]"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Voiceover Generator (Gemini TTS) */}
      <section className="bg-white border border-[#E4E0D8] rounded-xl p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#18181B]">Gemini TTS Voiceover</h2>
            <p className="text-xs text-[#71717A]">
              Synthesizes real 24kHz WAV voiceover in {language === 'en-US' ? 'English (en-US)' : 'Filipino / Taglish (fil-PH)'}.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              aria-label="TTS Voice Cast"
              value={voice}
              onChange={(e) => setVoice(e.target.value)}
              className="px-2.5 py-2 bg-[#F7F5F0] border border-[#D8D3C8] rounded-lg text-xs font-medium text-[#18181B]"
            >
              {VOICE_PRESETS.map((v) => (
                <option key={v.value} value={v.value}>
                  {v.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={ttsLoading}
              onClick={handleGenerateVoiceover}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D8D3C8] bg-[#F7F5F0] text-xs font-semibold text-[#18181B] hover:bg-[#EFECE4] disabled:opacity-60 cursor-pointer"
            >
              <Mic className="w-3.5 h-3.5 text-[#D9432B]" />
              <span>{ttsLoading ? 'Synthesizing...' : 'Generate Voiceover'}</span>
            </button>
          </div>
        </div>

        {ttsError && (
          <div role="alert" className="p-2.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
            {ttsError}
          </div>
        )}

        {ttsAudioUrl && (
          <audio controls src={ttsAudioUrl} className="w-full h-9" />
        )}
      </section>

      {aiError && (
        <div role="alert" className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
          {aiError}
        </div>
      )}

      {/* Primary Action: Compile Script -> 3D/2D Storyboard */}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="button"
          onClick={onBuildStoryboard}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D9432B] text-white text-sm font-semibold hover:bg-[#BF3721] transition-colors cursor-pointer"
        >
          <Clapperboard className="w-4 h-4" />
          <span>Build 3D Storyboard Now</span>
        </button>

        <button
          type="button"
          disabled={directingAi}
          onClick={onDirectWithGemini}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#D8D3C8] bg-white text-[#18181B] text-sm font-semibold hover:bg-[#EFECE4] disabled:opacity-60 transition-colors cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#D9432B]" />
          <span>{directingAi ? 'Directing with RAG + Gemini...' : 'Auto-Direct with RAG + Gemini'}</span>
        </button>
      </div>
    </div>
  );
};
