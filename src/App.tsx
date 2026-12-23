import React, { useEffect, useRef, useState } from 'react';
import { TopBar } from './components/TopBar';
import { StageMonitor, type StudioRendererHandle } from './components/StageMonitor';
import { IdeateStage } from './components/IdeateStage';
import { ScriptStage } from './components/ScriptStage';
import { DirectStage } from './components/DirectStage';
import { ExportStage } from './components/ExportStage';
import { STARTER_STORIES } from './lib/presets';
import {
  compileScriptToStoryboard,
  generateOfflineScriptFromIdea,
  type AiShotOverride,
} from './lib/directorEngine';
import type {
  IdeaCard,
  LanguageCode,
  MotionTone,
  ScriptLine,
  ShotSpec,
  StageTab,
  StarterStory,
  StoryboardPlan,
  VaultEntry,
} from './lib/types';

export function App() {
  const initial = STARTER_STORIES[0];

  const [activeTab, setActiveTab] = useState<StageTab>('ideate');
  const [activeStarterId, setActiveStarterId] = useState<string>(initial.id);
  const [title, setTitle] = useState<string>(initial.title);
  const [language, setLanguage] = useState<LanguageCode>(initial.language);
  const [durationSec, setDurationSec] = useState<number>(initial.durationSec);
  const [motionTone, setMotionTone] = useState<MotionTone>(initial.motionTone);
  const [coreTakeaway, setCoreTakeaway] = useState<string>(initial.coreTakeaway);
  const [analogy, setAnalogy] = useState<string>(initial.analogy);
  const [lines, setLines] = useState<ScriptLine[]>(initial.lines);
  const [ideas, setIdeas] = useState<IdeaCard[]>([]);
  const [plan, setPlan] = useState<StoryboardPlan>(initial.plan);
  const [currentFrame, setCurrentFrame] = useState<number>(0);
  const [selectedShotId, setSelectedShotId] = useState<string>(initial.plan.shots[0]?.id || 'shot-1');
  const [ttsAudioUrl, setTtsAudioUrl] = useState<string | null>(null);
  const [vault, setVault] = useState<VaultEntry[]>([]);
  const [directingAi, setDirectingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const rendererRef = useRef<StudioRendererHandle | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Load real Film Directing Knowledge Vault from /api/vault
  useEffect(() => {
    fetch('/api/vault')
      .then((r) => (r.ok ? r.json() : { entries: [] }))
      .then((d) => setVault(d.entries || []))
      .catch(() => {});
  }, []);

  function handleLoadStarter(story: StarterStory) {
    setActiveStarterId(story.id);
    setTitle(story.title);
    setLanguage(story.language);
    setDurationSec(story.durationSec);
    setMotionTone(story.motionTone);
    setCoreTakeaway(story.coreTakeaway);
    setAnalogy(story.analogy);
    setLines(story.lines);
    setPlan(story.plan);
    setCurrentFrame(0);
    setSelectedShotId(story.plan.shots[0]?.id || 'shot-1');
    setTtsAudioUrl(null);
  }

  function handlePickIdea(idea: IdeaCard) {
    const draft = generateOfflineScriptFromIdea(idea, language);
    setActiveStarterId('');
    setTitle(idea.title);
    setCoreTakeaway(draft.coreTakeaway);
    setAnalogy(draft.analogy);
    setLines(draft.lines);
    const nextPlan = compileScriptToStoryboard(idea.title, draft.lines, language, motionTone, vault, {
      coreTakeaway: draft.coreTakeaway,
      analogy: draft.analogy,
    });
    setPlan(nextPlan);
    setCurrentFrame(0);
    setSelectedShotId(nextPlan.shots[0]?.id || 'shot-1');
    setActiveTab('script');
  }

  function handleBuildStoryboard() {
    setAiError(null);
    const nextPlan = compileScriptToStoryboard(title, lines, language, motionTone, vault, {
      coreTakeaway,
      analogy,
    });
    setPlan(nextPlan);
    setCurrentFrame(0);
    setSelectedShotId(nextPlan.shots[0]?.id || 'shot-1');
    setActiveTab('direct');
  }

  async function handleDirectWithGemini() {
    setAiError(null);
    setDirectingAi(true);
    try {
      const resp = await fetch('/api/direct', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, lines, language }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setAiError(data.error || 'Gemini auto-directing failed.');
        return;
      }
      const nextTone = (['explainer', 'playful', 'mystery', 'hype'].includes(data.motionTone)
        ? data.motionTone
        : motionTone) as MotionTone;
      setMotionTone(nextTone);
      const nextPlan = compileScriptToStoryboard(
        title,
        lines,
        language,
        nextTone,
        vault,
        { coreTakeaway, analogy },
        data.shots as AiShotOverride[],
      );
      setPlan(nextPlan);
      setCurrentFrame(0);
      setSelectedShotId(nextPlan.shots[0]?.id || 'shot-1');
      setActiveTab('direct');
    } catch {
      setAiError('Network error contacting /api/direct.');
    } finally {
      setDirectingAi(false);
    }
  }

  function handleSelectShot(shotId: string, startFrame: number) {
    setSelectedShotId(shotId);
    setCurrentFrame(startFrame);
  }

  function handleUpdateShot(shotId: string, updater: (shot: ShotSpec) => ShotSpec) {
    setPlan((prev) => ({
      ...prev,
      shots: prev.shots.map((s) => (s.id === shotId ? updater(s) : s)),
    }));
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F7F5F0] text-[#18181B]">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onQuickExport={() => setActiveTab('export')}
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex flex-col lg:flex-row items-start gap-8">
          {/* Left Workspace Column */}
          <div className="flex-1 min-w-0 w-full">
            {activeTab === 'ideate' && (
              <IdeateStage
                language={language}
                onLanguageChange={setLanguage}
                durationSec={durationSec}
                onDurationChange={setDurationSec}
                starterStories={STARTER_STORIES}
                activeStarterId={activeStarterId}
                onLoadStarter={handleLoadStarter}
                ideas={ideas}
                onIdeasChange={setIdeas}
                onPickIdea={handlePickIdea}
              />
            )}

            {activeTab === 'script' && (
              <ScriptStage
                title={title}
                onTitleChange={setTitle}
                language={language}
                motionTone={motionTone}
                onMotionToneChange={setMotionTone}
                coreTakeaway={coreTakeaway}
                onCoreTakeawayChange={setCoreTakeaway}
                analogy={analogy}
                onAnalogyChange={setAnalogy}
                lines={lines}
                onLinesChange={setLines}
                ttsAudioUrl={ttsAudioUrl}
                onTtsAudioUrl={setTtsAudioUrl}
                onBuildStoryboard={handleBuildStoryboard}
                onDirectWithGemini={handleDirectWithGemini}
                directingAi={directingAi}
                aiError={aiError}
              />
            )}

            {activeTab === 'direct' && (
              <DirectStage
                plan={plan}
                selectedShotId={selectedShotId}
                onSelectShot={handleSelectShot}
                onUpdateShot={handleUpdateShot}
                vault={vault}
              />
            )}

            {activeTab === 'export' && (
              <ExportStage
                plan={plan}
                currentFrame={currentFrame}
                rendererRef={rendererRef}
                canvasRef={canvasRef}
                onJumpToFrame={(f) => setCurrentFrame(f)}
              />
            )}
          </div>

          {/* Right Persistent 9:16 Live Skill Engine Monitor */}
          <StageMonitor
            plan={plan}
            currentFrame={currentFrame}
            onFrameChange={setCurrentFrame}
            selectedShotId={selectedShotId}
            onSelectShot={handleSelectShot}
            ttsAudioUrl={ttsAudioUrl}
            rendererRef={rendererRef}
            canvasRef={canvasRef}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
