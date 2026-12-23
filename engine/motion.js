// Motion helpers: smooth, continuous, physics-grade movement for cameras, props, and 2D character cards.
// Upgraded with action-matched cubic-bezier easing, arc paths, stagger offsets, follow-through settle,
// beat-grid quantization, and Motion Language presets (adapted from iart-ai/motion-skills).
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const ramp = (f, a, b) => clamp((f - a) / Math.max(0.0001, b - a));

/**
 * Exact CSS-equivalent cubic-bezier easing solver (Newton-Raphson with bisection fallback).
 * Ensures discrete animations never feel robotic or linear.
 */
export function cubicBezier(x1, y1, x2, y2) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = (u) => ((ax * u + bx) * u + cx) * u;
  const sampleY = (u) => ((ay * u + by) * u + cy) * u;
  const sampleDX = (u) => (3 * ax * u + 2 * bx) * u + cx;

  return (t) => {
    t = clamp(t);
    if (t === 0 || t === 1) return t;
    let u = t;
    for (let i = 0; i < 6; i++) {
      const dx = sampleDX(u);
      if (Math.abs(dx) < 1e-6) break;
      const err = sampleX(u) - t;
      if (Math.abs(err) < 1e-6) break;
      u -= err / dx;
    }
    if (u < 0 || u > 1 || Number.isNaN(u)) {
      let lo = 0, hi = 1;
      u = t;
      for (let i = 0; i < 14; i++) {
        const x = sampleX(u);
        if (Math.abs(x - t) < 1e-5) break;
        if (x < t) lo = u; else hi = u;
        u = 0.5 * (lo + hi);
      }
    }
    return sampleY(clamp(u));
  };
}

export const M = {
  smooth: (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); },
  easeOut: (t) => 1 - Math.pow(1 - clamp(t), 3),
  easeIn: (t) => Math.pow(clamp(t), 3),
  back: (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; },
  anticip: (t, s = 0.12) => { t = clamp(t); return t < 0.25 ? -s * Math.sin(t / 0.25 * Math.PI) : M.back((t - 0.25) / 0.75); },
  spring: (t, freq = 3, damp = 5) => { t = Math.max(0, t); return 1 - Math.exp(-damp * t) * Math.cos(freq * 2 * Math.PI * t); },
  // Action-matched cubic-bezier curves (reserve linear strictly for infinite loops)
  enter: cubicBezier(0.16, 1, 0.3, 1),        // fast start, gentle confident settle
  exit: cubicBezier(0.7, 0, 0.84, 0),         // gentle lift, brisk exit
  move: cubicBezier(0.65, 0, 0.35, 1),        // symmetric reposition on screen
  overshoot: cubicBezier(0.34, 1.56, 0.64, 1), // playful weight/pop settle
};

/**
 * Tone-Energy Motion Language Presets (Calm↔Kinetic × Soft↔Sharp).
 * Lock ONE preset per short so easing, hold rest, and stagger stay consistent across every cut.
 */
export const MOTION_PRESETS = {
  playful:   { enter: M.overshoot, exit: M.exit, move: M.move, baseUnitFrames: 12, minHoldFrames: 9, staggerFrames: 2, maxStaggerTotalFrames: 18 },
  mystery:   { enter: M.enter,     exit: M.easeIn, move: M.smooth, baseUnitFrames: 18, minHoldFrames: 12, staggerFrames: 3, maxStaggerTotalFrames: 24 },
  explainer: { enter: M.enter,     exit: M.exit, move: M.move, baseUnitFrames: 15, minHoldFrames: 10, staggerFrames: 2, maxStaggerTotalFrames: 20 },
  hype:      { enter: M.overshoot, exit: M.exit, move: M.enter, baseUnitFrames: 9,  minHoldFrames: 9, staggerFrames: 2, maxStaggerTotalFrames: 15 },
};

/**
 * Curved parabolic arc interpolation between two 3D points so entrances and prop tosses
 * follow organic arcs rather than robotic straight lines.
 */
export const arcLerp3 = (a, b, t, arcHeight = 0.45, ease = M.enter) => {
  const u = ease ? ease(t) : clamp(t);
  const p = lerp3(a, b, u);
  p[1] += Math.sin(u * Math.PI) * arcHeight;
  return p;
};

/**
 * Staggered reveal progress (0..1) for item `index` of `count`.
 * Capped so large groups finish cleanly within `maxTotalFrames` (default ~0.6s at 30fps).
 */
export function stagger(f, f0, index, count = 1, {
  dur = 12,
  step = 2,
  maxTotalFrames = 18,
  ease = M.enter,
} = {}) {
  const safeCount = Math.max(1, count);
  const effectiveStep = safeCount > 1
    ? Math.min(step, maxTotalFrames / (safeCount - 1))
    : 0;
  const start = f0 + index * effectiveStep;
  return ease(ramp(f, start, start + Math.max(1, dur)));
}

/**
 * Follow-through / delayed secondary settle for attached props, hair, towels, or charms.
 * Trails the primary motion by `delayFrames` and damps out softly.
 */
export function followThrough(f, f0, { delayFrames = 3, dur = 14, amp = 0.14 } = {}) {
  const d = (f - (f0 + delayFrames)) / Math.max(1, dur);
  if (d <= 0 || d > 1.8) return 0;
  return amp * Math.exp(-3.4 * d) * Math.sin(d * Math.PI * 2.5);
}

/**
 * Beat-grid quantization helper (default 30 fps).
 * Snap cuts, camera kicks, or reaction pops to the nearest musical beat or eighth-note.
 */
export function quantizeBeat(f, bpm = 120, fps = 30, subdivision = 1) {
  const framesPerBeat = (60 / Math.max(1, bpm)) * fps / Math.max(1, subdivision);
  return Math.round(f / framesPerBeat) * framesPerBeat;
}

/** Check whether a frame sits inside the hold/rest window after a key beat (≥0.3s default). */
export const inHold = (f, beatFrame, minHoldFrames = 9) => f >= beatFrame && f < beatFrame + minHoldFrames;

export const spline = (pts, u) => {
  const n = pts.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
  return p1.map((_, k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t));
};

export const camFromKeys = (K, f, { creep = 0.0012, kicks = [] } = {}) => {
  let c;
  if (f <= K[0].f) c = { ...K[0] };
  else if (f >= K[K.length - 1].f) c = { ...K[K.length - 1] };
  else {
    const i = K.findIndex((k, j) => f >= k.f && f <= K[j + 1].f), a = K[i], b = K[i + 1];
    const ease = M[b.ease || 'smooth'] || M.smooth, t = ease((f - a.f) / (b.f - a.f));
    if (b.path) {
      const pts = [a.pos, ...b.path, b.pos];
      c = { pos: spline(pts, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
    } else {
      c = { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
    }
  }
  c.fov *= 1 - creep * Math.max(0, f - K[0].f) * 0.15;
  for (const k of kicks) {
    const d = f - k.f;
    if (d >= 0 && d < 7) {
      const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7);
      c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 2];
      c.roll = (c.roll || 0) + s * 20;
    }
  }
  return c;
};

export const idle = (f, seed = 1) => ({
  bob: 0.006 * Math.sin((f + seed * 11) * 0.11),
  tilt: 1.2 * Math.sin((f + seed * 7) * 0.05),
  headTilt: 1.5 * Math.sin((f + seed * 5) * 0.037 + 1),
  sway: 0.6 * Math.sin((f + seed * 13) * 0.07),
});

export const blinkAt = (f, seed) => {
  const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per;
  return ph < 2 ? 0.5 : ph < 4 ? 1 : 0;
};

export const walk = (f, f0, speed = 1.1, stride = 0.8) => {
  const t = Math.max(0, f - f0) / 30;
  return { dist: t * speed, phase: (t * speed / (2 * stride)) % 1 };
};

/** Squash-and-stretch factor around an impact/pop frame f0 (returns 1 at rest). */
export const squashPop = (f, f0, amp = 0.14) => {
  const d = (f - f0) / 30;
  if (d < 0 || d > 0.6) return 1;
  return 1 + amp * Math.exp(-7 * d) * Math.sin(d * 24);
};

/** Helper to sample precomputed 30 fps visemes array safely. */
export const mouthAt = (visemes, f, speaking = true) => {
  if (!speaking || !visemes || !visemes.length) return null;
  const idx = Math.max(0, Math.min(visemes.length - 1, Math.round(f)));
  return visemes[idx] || 'closed';
};

export const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

/** Gentle sinusoidal sway (±amp rad) for labeled 3D props so they never expose a blank back. */
export const safeSway = (f, amp = 0.28, speed = 0.045) => Math.sin(f * speed) * amp;
