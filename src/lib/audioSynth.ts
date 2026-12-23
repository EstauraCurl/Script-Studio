import type { MotionTone } from './types';

/**
 * Lightweight Web Audio synthesizer for preview music bed (-6 dB under VO)
 * and gentle cut/reaction SFX, matching SKILL.md audio mixing rules.
 */
export class StudioAudioBed {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private intervalId: number | null = null;
  private step = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();
      this.masterGain = this.ctx.createGain();
      // -6 dB relative to full-scale voiceover
      this.masterGain.gain.value = 0.16;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  start(tone: MotionTone) {
    this.stop();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const scales: Record<MotionTone, number[]> = {
      playful: [261.63, 329.63, 392.0, 523.25, 392.0, 329.63],
      explainer: [220.0, 261.63, 329.63, 392.0, 329.63, 293.66],
      mystery: [196.0, 233.08, 293.66, 311.13, 293.66, 220.0],
      hype: [293.66, 349.23, 440.0, 587.33, 440.0, 523.25],
    };
    const notes = scales[tone] || scales.explainer;
    const tempoMs = tone === 'hype' ? 240 : tone === 'mystery' ? 420 : 310;
    this.step = 0;

    const triggerNote = () => {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const freq = notes[this.step % notes.length];
      this.step += 1;

      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = tone === 'mystery' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      // Gentle 3.8 kHz low-pass de-harshing per SKILL.md
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.28, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + tempoMs / 1000);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + tempoMs / 1000 + 0.04);
    };

    triggerNote();
    this.intervalId = window.setInterval(triggerNote, tempoMs);
  }

  playShotCutSfx() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.09);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  stop() {
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}
