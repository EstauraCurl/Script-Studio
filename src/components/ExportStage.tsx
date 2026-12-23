import React, { useState } from 'react';
import { Camera, Download, FileCode, Film, Grid } from 'lucide-react';
import type { StoryboardPlan } from '../lib/types';
import type { StudioRendererHandle } from './StageMonitor';

interface ExportStageProps {
  plan: StoryboardPlan;
  currentFrame: number;
  rendererRef: React.MutableRefObject<StudioRendererHandle | null>;
  canvasRef: React.MutableRefObject<HTMLCanvasElement | null>;
  onJumpToFrame: (frame: number) => void;
}

interface ContactThumb {
  shotId: string;
  label: string;
  frame: number;
  dataUrl: string;
}

export const ExportStage: React.FC<ExportStageProps> = ({
  plan,
  currentFrame,
  rendererRef,
  canvasRef,
  onJumpToFrame,
}) => {
  const [thumbs, setThumbs] = useState<ContactThumb[]>([]);
  const [buildingSheet, setBuildingSheet] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordPct, setRecordPct] = useState(0);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  function handleBuildContactSheet() {
    const r = rendererRef.current;
    if (!r) {
      setExportMessage('Stage renderer is still initializing.');
      return;
    }
    setExportMessage(null);
    setBuildingSheet(true);
    const results: ContactThumb[] = [];
    for (const shot of plan.shots) {
      const mid = Math.floor((shot.startFrame + shot.endFrame) / 2);
      const dataUrl = r.captureDataUrl(mid, 'final', 'image/jpeg', 0.85);
      results.push({
        shotId: shot.id,
        label: shot.label,
        frame: mid,
        dataUrl,
      });
    }
    // Restore active frame
    r.renderFrame(currentFrame, 'final');
    setThumbs(results);
    setBuildingSheet(false);
  }

  function handleDownloadCurrentPng() {
    const r = rendererRef.current;
    if (!r) return;
    const url = r.captureDataUrl(currentFrame, 'final', 'image/png', 1);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${plan.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-f${currentFrame}.png`;
    a.click();
  }

  function handleDownloadStoryboardJson() {
    const blob = new Blob([JSON.stringify(plan, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${plan.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-storyboard.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleRecordWebm() {
    const r = rendererRef.current;
    const canvas = canvasRef.current;
    if (!r || !canvas) {
      setExportMessage('Stage renderer is not ready yet.');
      return;
    }
    if (typeof MediaRecorder === 'undefined' || typeof canvas.captureStream !== 'function') {
      setExportMessage('MediaRecorder is unavailable in this browser. Use Download PNG or Storyboard JSON instead.');
      return;
    }

    setExportMessage(null);
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(null);
    setRecording(true);
    setRecordPct(0);

    try {
      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_000_000 });
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      const donePromise = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }));
      });

      recorder.start();
      // Render on twos (step 2) like SKILL.md render.py for crisp fast recording
      const step = 2;
      for (let f = 0; f < plan.totalFrames; f += step) {
        r.renderFrame(f, 'final');
        setRecordPct(Math.round(((f + step) / plan.totalFrames) * 100));
        await new Promise((res) => window.setTimeout(res, 38));
      }
      recorder.stop();
      const blob = await donePromise;
      const url = URL.createObjectURL(blob);
      setVideoUrl(url);
      r.renderFrame(currentFrame, 'final');
    } catch (err) {
      setExportMessage(err instanceof Error ? err.message : 'Video recording failed.');
    } finally {
      setRecording(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-[#18181B]">
          Look Check & 9:16 Video Export
        </h1>
        <p className="text-sm text-[#52525B]">
          Inspect every shot on a studio contact sheet first (just like Stage 4 of the skill pipeline), then record a 9:16 WebM video or export your storyboard assets.
        </p>
      </section>

      {exportMessage && (
        <div role="alert" className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
          {exportMessage}
        </div>
      )}

      {/* Primary Render & Export Actions */}
      <section className="bg-white border border-[#E4E0D8] rounded-xl p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#18181B]">Render 9:16 Cartoon Short</h2>
            <p className="text-xs text-[#71717A] font-mono tabular-nums mt-0.5">
              {plan.shots.length} shots · {plan.totalFrames} frames · {(plan.totalFrames / plan.fps).toFixed(1)}s · {plan.fps} fps
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={recording}
            onClick={handleRecordWebm}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D9432B] text-white text-sm font-semibold hover:bg-[#BF3721] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Film className="w-4 h-4" />
            <span>{recording ? `Recording ${recordPct}%...` : 'Render & Record 9:16 Video'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadCurrentPng}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#D8D3C8] bg-[#F7F5F0] text-[#18181B] text-sm font-semibold hover:bg-[#EFECE4] transition-colors cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>Save Frame PNG</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadStoryboardJson}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#D8D3C8] bg-white text-[#18181B] text-sm font-semibold hover:bg-[#EFECE4] transition-colors cursor-pointer"
          >
            <FileCode className="w-4 h-4" />
            <span>Export Storyboard JSON</span>
          </button>
        </div>

        {recording && (
          <div className="w-full h-2 bg-[#EFECE4] rounded-full overflow-hidden">
            <div className="h-full bg-[#D9432B] transition-all" style={{ width: `${Math.min(100, recordPct)}%` }} />
          </div>
        )}

        {videoUrl && (
          <div className="pt-3 border-t border-[#EFECE4] flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#18181B]">Rendered 9:16 Video Ready</p>
              <a
                href={videoUrl}
                download={`${plan.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.webm`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#18181B] text-white text-xs font-semibold hover:bg-[#27272A]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .webm</span>
              </a>
            </div>
            <video controls src={videoUrl} className="w-full max-w-[220px] rounded-lg border border-[#E4E0D8]" />
          </div>
        )}
      </section>

      {/* Look Check Contact Sheet */}
      <section className="bg-white border border-[#E4E0D8] rounded-xl p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#18181B]">Look Check Contact Sheet</h2>
            <p className="text-xs text-[#71717A]">
              Verify framing, ink outlines, lighting, and character expressions across every shot.
            </p>
          </div>
          <button
            type="button"
            disabled={buildingSheet}
            onClick={handleBuildContactSheet}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#18181B] text-white text-xs font-semibold hover:bg-[#27272A] disabled:opacity-60 cursor-pointer"
          >
            <Grid className="w-3.5 h-3.5" />
            <span>{buildingSheet ? 'Rendering Stills...' : 'Render Contact Sheet'}</span>
          </button>
        </div>

        {thumbs.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3" data-testid="contact-sheet-grid">
            {thumbs.map((t) => (
              <button
                key={t.shotId}
                type="button"
                onClick={() => onJumpToFrame(t.frame)}
                className="group text-left flex flex-col gap-1.5 cursor-pointer"
              >
                <div className="aspect-[9/16] rounded-lg overflow-hidden border border-[#E4E0D8] bg-[#18181B] group-hover:border-[#D9432B] transition-colors">
                  <img
                    src={t.dataUrl}
                    alt={`Look check still for ${t.label}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-xs font-semibold text-[#18181B] truncate">{t.label}</span>
                <span className="text-[11px] font-mono tabular-nums text-[#71717A]">Frame {t.frame}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#71717A] py-4 text-center border border-dashed border-[#D8D3C8] rounded-lg">
            Click &ldquo;Render Contact Sheet&rdquo; to inspect every shot side by side.
          </p>
        )}
      </section>
    </div>
  );
};
