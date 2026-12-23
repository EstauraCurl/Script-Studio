import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Subtitles, Maximize2 } from 'lucide-react';
import type { PassMode, StoryboardPlan } from '../lib/types';
import { StudioAudioBed } from '../lib/audioSynth';

export interface StudioRendererHandle {
  loadPlan: (plan: StoryboardPlan) => void;
  renderFrame: (frame: number, passMode?: PassMode) => void;
  captureDataUrl: (frame: number, passMode?: PassMode, mime?: string, quality?: number) => string;
  afterDraw: (cb: () => void) => number;
  dispose: () => void;
  canvas: HTMLCanvasElement;
  isSoftwareGl: boolean;
}

interface StageMonitorProps {
  plan: StoryboardPlan;
  currentFrame: number;
  onFrameChange: (frame: number) => void;
  selectedShotId: string;
  onSelectShot: (shotId: string, startFrame: number) => void;
  ttsAudioUrl: string | null;
  rendererRef: React.MutableRefObject<StudioRendererHandle | null>;
  canvasRef: React.MutableRefObject<HTMLCanvasElement | null>;
}

export const StageMonitor: React.FC<StageMonitorProps> = ({
  plan,
  currentFrame,
  onFrameChange,
  selectedShotId,
  onSelectShot,
  ttsAudioUrl,
  rendererRef,
  canvasRef,
}) => {
  const [engineReady, setEngineReady] = useState(false);
  const [engineError, setEngineError] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [passMode, setPassMode] = useState<PassMode>('final');
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [showSafeZone, setShowSafeZone] = useState(false);
  const [soundOn, setSoundOn] = useState(false);

  const planRef = useRef(plan);
  const frameRef = useRef(currentFrame);
  const passRef = useRef(passMode);
  const playingRef = useRef(playing);
  const soundRef = useRef(soundOn);
  const timerRef = useRef<number | null>(null);
  const lastShotIdRef = useRef<string>('');
  const audioBedRef = useRef<StudioAudioBed | null>(null);
  const ttsElRef = useRef<HTMLAudioElement | null>(null);

  planRef.current = plan;
  frameRef.current = currentFrame;
  passRef.current = passMode;
  playingRef.current = playing;
  soundRef.current = soundOn;

  const activeShot =
    plan.shots.find((s) => currentFrame >= s.startFrame && currentFrame <= s.endFrame) ||
    plan.shots[0];

  // Mount real GitHub skill engine renderer ONCE on stable canvas ref
  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setPlaying(false);
      setEngineError('WebGL rendering context paused. Reload to resume.');
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    (async () => {
      try {
        const modUrl = new URL('/engine/studio-renderer.js', window.location.origin).href;
        const mod = await import(/* @vite-ignore */ modUrl);
        if (cancelled) return;
        const instance: StudioRendererHandle = new mod.StudioRenderer(canvas);
        rendererRef.current = instance;
        instance.loadPlan(planRef.current);
        instance.renderFrame(frameRef.current, passRef.current);
        setEngineReady(true);
      } catch (err) {
        if (!cancelled) {
          setEngineError(err instanceof Error ? err.message : 'Failed to initialize 3D skill engine.');
        }
      }
    })();

    return () => {
      cancelled = true;
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        window.cancelAnimationFrame(timerRef.current);
      }
      audioBedRef.current?.stop();
      rendererRef.current?.dispose();
      rendererRef.current = null;
    };
  }, [canvasRef, rendererRef]);

  // Reload plan whenever storyboard changes
  useEffect(() => {
    const r = rendererRef.current;
    if (!r || !engineReady) return;
    r.loadPlan(plan);
    const bounded = Math.min(frameRef.current, Math.max(0, plan.totalFrames - 1));
    r.renderFrame(bounded, passMode);
  }, [plan, engineReady, passMode, rendererRef]);

  // Render on demand when frame or pass mode changes while paused
  useEffect(() => {
    const r = rendererRef.current;
    if (!r || !engineReady || playing) return;
    r.renderFrame(currentFrame, passMode);
  }, [currentFrame, passMode, engineReady, playing, rendererRef]);

  // Software-WebGL-safe playback loop paced via afterDraw()
  useEffect(() => {
    const r = rendererRef.current;
    if (!playing || !r || !engineReady) {
      audioBedRef.current?.stop();
      if (ttsElRef.current) {
        ttsElRef.current.pause();
      }
      return;
    }

    if (soundRef.current) {
      if (!audioBedRef.current) audioBedRef.current = new StudioAudioBed();
      audioBedRef.current.start(planRef.current.motionTone);
      if (ttsElRef.current && ttsAudioUrl) {
        ttsElRef.current.currentTime = frameRef.current / planRef.current.fps;
        void ttsElRef.current.play().catch(() => {});
      }
    }

    let alive = true;
    const step = () => {
      if (!alive || !playingRef.current || !rendererRef.current) return;
      const total = Math.max(1, planRef.current.totalFrames);
      const next = (frameRef.current + 1) % total;
      frameRef.current = next;
      rendererRef.current.renderFrame(next, passRef.current);
      onFrameChange(next);

      const shotNow = planRef.current.shots.find((s) => next >= s.startFrame && next <= s.endFrame);
      if (shotNow && shotNow.id !== lastShotIdRef.current) {
        lastShotIdRef.current = shotNow.id;
        if (soundRef.current) audioBedRef.current?.playShotCutSfx();
      }

      timerRef.current = rendererRef.current.afterDraw(step);
    };

    timerRef.current = r.afterDraw(step);

    return () => {
      alive = false;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        window.cancelAnimationFrame(timerRef.current);
      }
      audioBedRef.current?.stop();
      if (ttsElRef.current) ttsElRef.current.pause();
    };
  }, [playing, engineReady, onFrameChange, rendererRef, ttsAudioUrl]);

  const maxFrame = Math.max(0, plan.totalFrames - 1);
  const timecode = (currentFrame / (plan.fps || 30)).toFixed(2);
  const totalSec = (plan.totalFrames / (plan.fps || 30)).toFixed(1);

  return (
    <aside
      aria-label="9:16 Live Stage Monitor"
      className="w-full lg:w-[376px] xl:w-[396px] shrink-0 lg:sticky lg:top-16 flex flex-col gap-3"
      data-state={playing ? 'playing' : 'paused'}
      data-frame={currentFrame}
      data-shot={activeShot?.id || ''}
    >
      {ttsAudioUrl && <audio ref={ttsElRef} src={ttsAudioUrl} preload="auto" />}

      <div className="bg-white border border-[#E4E0D8] rounded-xl p-3.5 flex flex-col gap-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-[#18181B] truncate">{plan.title}</h2>
            <p className="text-[11px] text-[#71717A] font-mono tabular-nums truncate mt-0.5">
              {timecode}s / {totalSec}s · Frame {currentFrame} · {activeShot?.label || 'Shot 1'}
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setShowSubtitles((v) => !v)}
              aria-label="Toggle Subtitles"
              aria-pressed={showSubtitles}
              className={`p-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                showSubtitles
                  ? 'bg-[#18181B] text-white border-[#18181B]'
                  : 'bg-[#F7F5F0] text-[#52525B] border-[#E4E0D8] hover:text-[#18181B]'
              }`}
              title="Toggle 9:16 Captions"
            >
              <Subtitles className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowSafeZone((v) => !v)}
              aria-label="Toggle 9:16 Safe Area Guide"
              aria-pressed={showSafeZone}
              className={`p-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                showSafeZone
                  ? 'bg-[#18181B] text-white border-[#18181B]'
                  : 'bg-[#F7F5F0] text-[#52525B] border-[#E4E0D8] hover:text-[#18181B]'
              }`}
              title="9:16 TikTok/Reels Safe Zone"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSoundOn((v) => !v)}
              aria-label={soundOn ? 'Mute Audio Bed' : 'Enable Audio Bed'}
              aria-pressed={soundOn}
              className={`p-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                soundOn
                  ? 'bg-[#D9432B] text-white border-[#D9432B]'
                  : 'bg-[#F7F5F0] text-[#52525B] border-[#E4E0D8] hover:text-[#18181B]'
              }`}
              title="Toggle Music Bed (-6 dB) & Voiceover"
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* 9:16 Vertical Stage Viewport */}
        <div
          className="relative mx-auto w-full max-w-[264px] xl:max-w-[276px] aspect-[9/16] bg-[#18181B] rounded-lg overflow-hidden border border-[#27272A]"
          data-testid="stage-viewport"
        >
          <canvas
            ref={canvasRef}
            data-testid="studio-canvas"
            className="block w-full h-full object-contain"
          />

          {!engineReady && !engineError && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#18181B] text-[#E4E4E7] text-xs font-medium px-4 text-center">
              Loading 3D World & Beanhead Engine...
            </div>
          )}

          {engineError && (
            <div role="alert" className="absolute inset-0 flex items-center justify-center bg-[#2A1418] text-[#FECDD3] text-xs p-4 text-center">
              {engineError}
            </div>
          )}

          {/* Optional 9:16 TikTok/Shorts Safe-Area Frame Guide */}
          {showSafeZone && (
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute top-0 inset-x-0 h-[12%] bg-black/35 border-b border-dashed border-white/60" />
              <div className="absolute bottom-0 inset-x-0 h-[22%] bg-black/35 border-t border-dashed border-white/60" />
              <div className="absolute top-[12%] bottom-[22%] right-0 w-[18%] bg-black/25 border-l border-dashed border-white/50" />
            </div>
          )}

          {/* Clean single subtitle track positioned safely in 9:16 lower safe zone */}
          {showSubtitles && activeShot?.subtitle && engineReady && (
            <div className="pointer-events-none absolute inset-x-2.5 bottom-[11%] flex justify-center">
              <p className="bg-black/75 text-white text-[12px] leading-snug font-semibold text-center px-2.5 py-1.5 rounded-md max-w-[94%]">
                {activeShot.subtitle}
              </p>
            </div>
          )}
        </div>

        {/* Timeline Scrubber */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs text-[#71717A]">
            <label htmlFor="timeline-scrubber" className="font-medium text-[#52525B]">
              Timeline
            </label>
            <span className="font-mono tabular-nums">
              {activeShot?.speaker === 'NARRATOR' ? 'Narrator (Silent Acting)' : `${activeShot?.speaker || 'Lead'} (Lip-Synced)`}
            </span>
          </div>
          <input
            id="timeline-scrubber"
            type="range"
            min={0}
            max={maxFrame}
            value={Math.min(currentFrame, maxFrame)}
            onChange={(e) => {
              setPlaying(false);
              onFrameChange(Number(e.target.value));
            }}
            className="w-full cursor-pointer"
          />
        </div>

        {/* Transport Controls */}
        <div className="grid grid-cols-[auto_1fr_auto] gap-2">
          <button
            type="button"
            aria-label="Previous Frame"
            onClick={() => {
              setPlaying(false);
              onFrameChange(currentFrame > 0 ? currentFrame - 1 : maxFrame);
            }}
            className="px-3 py-2 rounded-lg border border-[#E4E0D8] bg-[#F7F5F0] text-[#18181B] hover:bg-[#EFECE4] transition-colors cursor-pointer"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#18181B] text-white text-sm font-semibold hover:bg-[#27272A] transition-colors cursor-pointer"
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{playing ? 'Pause Preview' : 'Play 9:16 Preview'}</span>
          </button>

          <button
            type="button"
            aria-label="Next Frame"
            onClick={() => {
              setPlaying(false);
              onFrameChange(currentFrame < maxFrame ? currentFrame + 1 : 0);
            }}
            className="px-3 py-2 rounded-lg border border-[#E4E0D8] bg-[#F7F5F0] text-[#18181B] hover:bg-[#EFECE4] transition-colors cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        {/* Shot Strip & Render Pass Selector */}
        <div className="pt-2 border-t border-[#EFECE4] flex flex-col gap-2.5">
          <div className="flex flex-wrap gap-1.5">
            {plan.shots.map((shot) => {
              const isCurrent = shot.id === activeShot?.id || shot.id === selectedShotId;
              return (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    onSelectShot(shot.id, shot.startFrame);
                  }}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-[#D9432B] text-white'
                      : 'bg-[#F7F5F0] text-[#52525B] hover:text-[#18181B] hover:bg-[#EFECE4]'
                  }`}
                >
                  {shot.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[#71717A]">Render Pass</span>
            <div className="inline-flex bg-[#F7F5F0] p-0.5 rounded-lg border border-[#E4E0D8]">
              {(
                [
                  { id: 'final', label: 'Final Ink' },
                  { id: 'ink', label: 'Outlines' },
                  { id: 'nd', label: 'Normal/Depth' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPassMode(m.id)}
                  aria-pressed={passMode === m.id}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    passMode === m.id ? 'bg-white text-[#18181B] shadow-xs' : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
