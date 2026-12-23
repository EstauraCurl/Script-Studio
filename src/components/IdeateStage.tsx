import React, { useEffect, useState } from 'react';
import { ArrowRight, Sparkles, Layers } from 'lucide-react';
import type { IdeaCard, LanguageCode, StarterStory } from '../lib/types';
import { generateOfflineIdeas } from '../lib/directorEngine';

interface IdeateStageProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  durationSec: number;
  onDurationChange: (sec: number) => void;
  starterStories: StarterStory[];
  activeStarterId: string;
  onLoadStarter: (story: StarterStory) => void;
  ideas: IdeaCard[];
  onIdeasChange: (ideas: IdeaCard[]) => void;
  onPickIdea: (idea: IdeaCard) => void;
}

export const IdeateStage: React.FC<IdeateStageProps> = ({
  language,
  onLanguageChange,
  durationSec,
  onDurationChange,
  starterStories,
  activeStarterId,
  onLoadStarter,
  ideas,
  onIdeasChange,
  onPickIdea,
}) => {
  const [mode, setMode] = useState<'ideas' | 'remix'>('ideas');
  const [topic, setTopic] = useState('Why late-night Manila jeepney commuters always check the 1968 coin');
  const [loadingAi, setLoadingAi] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const match = starterStories.find((s) => s.id === activeStarterId);
    if (match) {
      setTopic(`${match.title} — ${match.coreTakeaway}`);
    }
  }, [activeStarterId, starterStories]);

  async function handleGenerateWithGemini() {
    setErrorMsg(null);
    if (!topic.trim()) {
      setErrorMsg('Enter a topic, story spark, or source text first.');
      return;
    }
    setLoadingAi(true);
    try {
      const resp = await fetch('/api/ideate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, mode, language, durationSec }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setErrorMsg(data.error || 'Could not generate ideas with Gemini.');
        return;
      }
      const next: IdeaCard[] = (data.ideas || []).map((item: Omit<IdeaCard, 'id'>, idx: number) => ({
        ...item,
        id: `ai-${Date.now()}-${idx}`,
      }));
      onIdeasChange(next);
    } catch {
      setErrorMsg('Network error reaching /api/ideate.');
    } finally {
      setLoadingAi(false);
    }
  }

  function handleOfflineDraft() {
    setErrorMsg(null);
    if (!topic.trim()) {
      setErrorMsg('Enter a topic or source note first.');
      return;
    }
    onIdeasChange(generateOfflineIdeas(topic, mode, language));
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-2">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#18181B] text-balance">
          Turn a Story Spark into a 9:16 Beanhead Short
        </h1>
        <p className="text-sm sm:text-[15px] text-[#52525B] max-w-2xl leading-relaxed">
          Start with a ready-made animated short below, generate 10 viral concepts, or run the 5-Lens Creative Remix on your own notes. Every concept compiles directly into the 3D world and 2D Beanhead engine on the right.
        </p>
      </section>

      {/* Built-in Ready-to-Render Stories */}
      <section aria-labelledby="starter-heading" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 id="starter-heading" className="text-base font-bold text-[#18181B]">
            Ready-to-Render Studio Shorts
          </h2>
          <span className="text-xs text-[#71717A]">Click any story to load live 3D worlds</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {starterStories.map((story) => {
            const active = story.id === activeStarterId;
            return (
              <button
                key={story.id}
                type="button"
                onClick={() => onLoadStarter(story)}
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'bg-white border-[#D9432B] ring-1 ring-[#D9432B]/25'
                    : 'bg-white border-[#E4E0D8] hover:border-[#C6C0B4]'
                }`}
              >
                <p className="text-sm font-bold text-[#18181B] leading-snug">{story.title}</p>
                <p className="text-xs text-[#71717A] mt-1.5 leading-relaxed">{story.subtitle}</p>
                <p className="text-xs text-[#52525B] font-mono tabular-nums mt-3">
                  {story.plan.shots.length} shots · {story.durationSec}s · {story.motionTone}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <hr className="border-[#E4E0D8]" />

      {/* Ideation & 5-Lens Remix Composer */}
      <section aria-labelledby="ideate-heading" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="ideate-heading" className="text-base font-bold text-[#18181B]">
            Ideate or 5-Lens Remix
          </h2>

          <div className="inline-flex bg-[#EFECE4] p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setMode('ideas')}
              aria-pressed={mode === 'ideas'}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'ideas' ? 'bg-white text-[#18181B] shadow-xs' : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              10 Story Ideas
            </button>
            <button
              type="button"
              onClick={() => setMode('remix')}
              aria-pressed={mode === 'remix'}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'remix' ? 'bg-white text-[#18181B] shadow-xs' : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              5-Lens Remix
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="lang-select" className="text-xs font-semibold text-[#52525B]">
              Language & VO Pacing
            </label>
            <select
              id="lang-select"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
              className="px-3 py-2.5 bg-white border border-[#D8D3C8] rounded-lg text-sm text-[#18181B]"
            >
              <option value="en-US">English (en-US · ~3.7 words/s)</option>
              <option value="fil-PH">Filipino / Tagalog (fil-PH · ~3.0 words/s)</option>
              <option value="taglish">Manila Taglish (fil-PH · ~3.0 words/s)</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="dur-select" className="text-xs font-semibold text-[#52525B]">
              Target Short Length
            </label>
            <select
              id="dur-select"
              value={durationSec}
              onChange={(e) => onDurationChange(Number(e.target.value))}
              className="px-3 py-2.5 bg-white border border-[#D8D3C8] rounded-lg text-sm text-[#18181B]"
            >
              <option value={20}>20 seconds (~60–75 words)</option>
              <option value={30}>30 seconds (~90–110 words)</option>
              <option value={45}>45 seconds (~135–165 words)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="topic-input" className="text-xs font-semibold text-[#52525B]">
            {mode === 'remix' ? 'Source Topic, Article, or Notes to Remix' : 'Topic or Story Theme'}
          </label>
          <textarea
            id="topic-input"
            rows={3}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., A mysterious midnight jeepney in Manila, NASA's metric mix-up, or a stubborn Roman bridge guard..."
            className="w-full px-3.5 py-2.5 bg-white border border-[#D8D3C8] rounded-lg text-sm text-[#18181B] leading-relaxed focus:outline-none focus:border-[#D9432B]"
          />
        </div>

        {errorMsg && (
          <div role="alert" className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
            {errorMsg}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleOfflineDraft}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#18181B] text-white text-sm font-semibold hover:bg-[#27272A] transition-colors cursor-pointer"
          >
            <Layers className="w-4 h-4" />
            <span>{mode === 'remix' ? 'Generate 5-Lens Remix (Instant)' : 'Generate 10 Ideas (Instant)'}</span>
          </button>

          <button
            type="button"
            disabled={loadingAi}
            onClick={handleGenerateWithGemini}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#D8D3C8] bg-white text-[#18181B] text-sm font-semibold hover:bg-[#EFECE4] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#D9432B]" />
            <span>{loadingAi ? 'Generating with Gemini...' : 'Generate with Gemini AI'}</span>
          </button>
        </div>
      </section>

      {/* Generated Idea Cards */}
      {ideas.length > 0 && (
        <section aria-labelledby="ideas-list-heading" className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <h2 id="ideas-list-heading" className="text-base font-bold text-[#18181B]">
              Generated Concepts
            </h2>
            <span className="text-xs text-[#71717A] font-mono tabular-nums">{ideas.length} options</span>
          </div>

          <div className="divide-y divide-[#E4E0D8] border border-[#E4E0D8] rounded-xl bg-white overflow-hidden">
            {ideas.map((idea) => (
              <article key={idea.id} className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex flex-col gap-1.5 min-w-0">
                  <p className="text-xs font-medium text-[#71717A]">{idea.lens}</p>
                  <h3 className="text-sm font-bold text-[#18181B]">{idea.title}</h3>
                  <p className="text-xs sm:text-sm text-[#3F3F46] leading-relaxed">
                    <span className="font-semibold text-[#18181B]">Hook:</span> {idea.hook}
                  </p>
                  <p className="text-xs text-[#52525B] leading-relaxed">
                    <span className="font-semibold text-[#18181B]">Twist:</span> {idea.twist}
                  </p>
                  <p className="text-xs text-[#71717A]">
                    Visual beats: {idea.visualMoments}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onPickIdea(idea)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#D9432B] text-white text-xs font-semibold hover:bg-[#BF3721] transition-colors whitespace-nowrap shrink-0 self-start cursor-pointer"
                >
                  <span>Develop Script</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
