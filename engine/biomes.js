// Studio-Grade 3D Biome Lighting Presets, Procedural Outdoor Environments (makeOutdoorStage), and Atmospheric Particles.
import * as THREE from './lib/three.module.js';

const grad = (() => {
  const d = new Uint8Array([105, 105, 105, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 2, 1);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();
const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ gradientMap: grad, color, ...extra });
const addM = (parent, geo, mat, x = 0, y = 0, z = 0, opts = {}) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = opts.cast ?? true;
  m.receiveShadow = opts.receive ?? true;
  if (opts.ndSkip) m.userData.ndSkip = true;
  parent.add(m);
  return m;
};

export const BIOME_LIGHTS = {
  space: {
    sky: '#22345c', ground: '#0b0e1a', hemi: 1.60, sun: '#fff4dc', sunI: 2.9,
    fog: '#0c1022', fogNear: 90, fogFar: 600,
    skyTop: '#050814', skyHor: '#121b38', sunDisc: '#fff7d6', sunSize: 0.005,
    sat: 1.15, gain: '#ffffff', lift: '#02040a', vig: 0.20,
    waterDeep: '#0a1428', waterShal: '#1a2e52', glint: '#ffffff', az: 82, el: 28, shadowExt: 34,
  },
  launchpad: {
    sky: '#ffe3b3', ground: '#8c6d4e', hemi: 1.30, sun: '#fff1cc', sunI: 2.5,
    fog: '#f5cfa0', fogNear: 45, fogFar: 420,
    skyTop: '#246fb8', skyHor: '#f8cc92', sunDisc: '#fff5c0', sunSize: 0.007,
    sat: 1.15, gain: '#fffaf0', lift: '#060300', vig: 0.16,
    waterDeep: '#1d6b87', waterShal: '#46a6b8', glint: '#fff4cc', az: 60, el: 42, shadowExt: 38,
  },
  lab: {
    sky: '#e2f0ff', ground: '#4a5a72', hemi: 1.95, sun: '#ffffff', sunI: 2.4,
    fog: '#c4d4e6', fogNear: 40, fogFar: 220,
    skyTop: '#6c88ab', skyHor: '#cfe0f0', sunDisc: '#ffffff', sunSize: 0.0,
    sat: 1.10, gain: '#ffffff', lift: '#04060a', vig: 0.14,
    waterDeep: '#2b6b88', waterShal: '#6ec4db', glint: '#ffffff', az: 85, el: 50, shadowExt: 24,
  },
  labAlert: {
    sky: '#ffb8b8', ground: '#7c3440', hemi: 2.05, sun: '#ff7b66', sunI: 2.8,
    fog: '#5a1e28', fogNear: 35, fogFar: 200,
    skyTop: '#280a12', skyHor: '#6b1c26', sunDisc: '#ff5533', sunSize: 0.0,
    sat: 1.22, gain: '#ffe8e0', lift: '#100204', vig: 0.22,
    waterDeep: '#2b1218', waterShal: '#5a1e28', glint: '#ffaa66', az: 85, el: 48, shadowExt: 24,
  },
  kitchen: {
    sky: '#fff6e0', ground: '#b8946e', hemi: 1.65, sun: '#fff8e8', sunI: 2.2,
    fog: '#f5ead6', fogNear: 35, fogFar: 180,
    skyTop: '#ffe9c4', skyHor: '#fff5e0', sunDisc: '#ffffff', sunSize: 0.0,
    sat: 1.12, gain: '#fffdf8', lift: '#050402', vig: 0.14,
    waterDeep: '#2b6b88', waterShal: '#6ec4db', glint: '#ffffff', az: 75, el: 55, shadowExt: 20,
  },
  marsBurn: {
    sky: '#ff9a5a', ground: '#6e2412', hemi: 1.35, sun: '#ffd080', sunI: 3.0,
    fog: '#b83c1c', fogNear: 28, fogFar: 240,
    skyTop: '#52140c', skyHor: '#e85a24', sunDisc: '#ffe088', sunSize: 0.008,
    sat: 1.25, gain: '#fff2e2', lift: '#0e0400', vig: 0.24,
    waterDeep: '#4a180c', waterShal: '#8c2f14', glint: '#ffcf66', az: 145, el: 28, shadowExt: 34,
  },
  desert: {
    sky: '#ffdfa8', ground: '#b87642', hemi: 1.45, sun: '#fff0c8', sunI: 2.9,
    fog: '#f2c185', fogNear: 48, fogFar: 260,
    skyTop: '#3872b8', skyHor: '#f7c588', sunDisc: '#fff3b8', sunSize: 0.006,
    sat: 1.15, gain: '#fffaf2', lift: '#040200', vig: 0.14,
    waterDeep: '#6a4c36', waterShal: '#b88856', glint: '#fff0cc', az: 120, el: 38, shadowExt: 32,
  },
  meadow: {
    sky: '#cceaff', ground: '#5c8f47', hemi: 1.55, sun: '#fff8e0', sunI: 2.7,
    fog: '#c4e4ff', fogNear: 55, fogFar: 280,
    skyTop: '#2c82d6', skyHor: '#b8e3ff', sunDisc: '#fff7c2', sunSize: 0.005,
    sat: 1.16, gain: '#ffffff', lift: '#020402', vig: 0.12,
    waterDeep: '#1d78a8', waterShal: '#5ec9e6', glint: '#ffffff', az: 70, el: 48, shadowExt: 32,
  },
  cityNight: {
    sky: '#4b689c', ground: '#242c3d', hemi: 1.45, sun: '#ffd899', sunI: 2.1,
    fog: '#1c2640', fogNear: 38, fogFar: 200,
    skyTop: '#0d152b', skyHor: '#2b3d66', sunDisc: '#ffe9b8', sunSize: 0.003,
    sat: 1.18, gain: '#f5f8ff', lift: '#04060d', vig: 0.22,
    waterDeep: '#101829', waterShal: '#243659', glint: '#ffd166', az: 95, el: 34, shadowExt: 28,
  },
  snow: {
    sky: '#d9eeff', ground: '#a6c4de', hemi: 1.75, sun: '#ffffff', sunI: 2.6,
    fog: '#d2e8fa', fogNear: 48, fogFar: 240,
    skyTop: '#4c88c4', skyHor: '#dceeff', sunDisc: '#ffffff', sunSize: 0.005,
    sat: 1.08, gain: '#ffffff', lift: '#04080e', vig: 0.14,
    waterDeep: '#22527a', waterShal: '#62a4cc', glint: '#ffffff', az: 65, el: 40, shadowExt: 32,
  },
  ocean: {
    sky: '#c2f0ff', ground: '#1d7ca8', hemi: 1.60, sun: '#fff7dc', sunI: 2.8,
    fog: '#a8e2f5', fogNear: 50, fogFar: 280,
    skyTop: '#1d76c4', skyHor: '#a8e8fa', sunDisc: '#fff5b8', sunSize: 0.006,
    sat: 1.18, gain: '#ffffff', lift: '#000408', vig: 0.12,
    waterDeep: '#13608c', waterShal: '#36b5cc', glint: '#ffffff', az: 75, el: 44, shadowExt: 34,
  },
  phNight: {
    sky: '#2c3d66', ground: '#1a2033', hemi: 1.55, sun: '#ffd28a', sunI: 2.3,
    fog: '#18223a', fogNear: 24, fogFar: 180,
    skyTop: '#0b1024', skyHor: '#1e2c4d', sunDisc: '#fff0c8', sunSize: 0.005,
    sat: 1.20, gain: '#fff8ec', lift: '#060914', vig: 0.22,
    waterDeep: '#0d1629', waterShal: '#1c2c4d', glint: '#ffd28a', az: 68, el: 34, shadowExt: 32,
  },
  medieval: {
    sky: '#ffd9a8', ground: '#6e5c4a', hemi: 1.45, sun: '#ffe3b3', sunI: 2.7,
    fog: '#d9b58c', fogNear: 45, fogFar: 240,
    skyTop: '#3c5d8c', skyHor: '#f0b87a', sunDisc: '#ffe299', sunSize: 0.007,
    sat: 1.14, gain: '#fff8f0', lift: '#040200', vig: 0.18,
    waterDeep: '#224259', waterShal: '#4c788c', glint: '#ffe8b3', az: 110, el: 34, shadowExt: 32,
  },
};

// ---------- Procedural 3D Outdoor Environment Builder (6 Complete Ready-to-Shoot Sets) ----------
function makeTree(type = 'oak') {
  const g = new THREE.Group();
  if (type === 'pine' || type === 'snowPine') {
    addM(g, new THREE.CylinderGeometry(0.14, 0.22, 1.3, 8), toon('#6e472b'), 0, 0.65, 0);
    const leafCol = type === 'snowPine' ? '#2f6354' : '#2d7a47';
    addM(g, new THREE.ConeGeometry(1.15, 1.8, 8), toon(leafCol), 0, 1.75, 0);
    addM(g, new THREE.ConeGeometry(0.88, 1.5, 8), toon(leafCol), 0, 2.65, 0);
    addM(g, new THREE.ConeGeometry(0.58, 1.2, 8), toon(type === 'snowPine' ? '#f0f7ff' : leafCol), 0, 3.45, 0);
  } else if (type === 'palm') {
    // Curved tropical coconut/palm trunk + arching fronds
    for (let i = 0; i < 6; i++) {
      const seg = addM(g, new THREE.CylinderGeometry(0.13 - i * 0.01, 0.16 - i * 0.01, 0.65, 7), toon(i % 2 ? '#7d5432' : '#6b4527'), Math.sin(i * 0.22) * 0.35, 0.32 + i * 0.58, 0);
      seg.rotation.z = -0.08 * i;
    }
    const topX = Math.sin(5 * 0.22) * 0.35, topY = 3.55;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const fr = new THREE.Group();
      fr.position.set(topX, topY, 0); fr.rotation.y = a;
      const leaf = addM(fr, new THREE.BoxGeometry(1.55, 0.08, 0.42), toon(k % 2 ? '#3c8f47' : '#2e7538'), 0.72, -0.14, 0, { cast: false });
      leaf.rotation.z = -0.34;
      g.add(fr);
    }
    for (const [cx, cz] of [[0.14, 0.12], [-0.12, 0.10], [0, -0.14]]) addM(g, new THREE.SphereGeometry(0.12, 8, 6), toon('#5a3921'), topX + cx, topY - 0.18, cz, { cast: false });
  } else {
    addM(g, new THREE.CylinderGeometry(0.16, 0.26, 1.6, 8), toon('#784c2c'), 0, 0.8, 0);
    addM(g, new THREE.SphereGeometry(1.05, 12, 10), toon('#469648'), 0, 2.25, 0);
    addM(g, new THREE.SphereGeometry(0.76, 10, 8), toon('#5cb052'), -0.58, 2.0, 0.25);
    addM(g, new THREE.SphereGeometry(0.72, 10, 8), toon('#3a823c'), 0.58, 2.05, -0.2);
  }
  return g;
}

function makeBuildingTex(base = '#455a78', lit = '#ffe28a') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base; ctx.fillRect(0, 0, 256, 512);
  let s = 31; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let y = 24; y < 460; y += 52) {
    for (let x = 24; x < 224; x += 54) {
      ctx.fillStyle = rnd() > 0.28 ? lit : '#1e2838';
      ctx.fillRect(x, y, 34, 32);
      ctx.strokeStyle = '#141b26'; ctx.lineWidth = 4;
      ctx.strokeRect(x, y, 34, 32);
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * Build a complete, inked 3D outdoor stage in one call.
 * preset: 'cityStreet' | 'meadow' | 'desert' | 'snow' | 'ocean' | 'medieval'
 */

/**
 * Procedural Painted Sky Dome & Horizon Silhouette Backdrop (ndSkip: true, zero ink-pass specks).
 * Adds zenith-to-horizon gradient, glowing sun or moon, painterly clouds or twinkling stars,
 * and a distant mountain or city-skyline silhouette ring so worlds never end in an empty void.
 */
export function makeSkyBackdrop(preset = 'meadow', { radius = 92 } = {}) {
  const lightKey = ({ cityStreet: 'cityNight', phKanto: 'phNight', phBridge: 'phNight' }[preset]) || preset;
  const b = BIOME_LIGHTS[lightKey] || BIOME_LIGHTS.meadow;
  const isNight = lightKey === 'phNight' || lightKey === 'cityNight' || lightKey === 'space';
  const isCity = preset === 'cityStreet' || preset === 'phKanto';

  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d');
  const gradSky = ctx.createLinearGradient(0, 0, 0, 340);
  gradSky.addColorStop(0, b.skyTop || '#1d65b8');
  gradSky.addColorStop(0.68, b.skyHor || '#b8e8ff');
  gradSky.addColorStop(1, b.fog || b.skyHor || '#b8e8ff');
  ctx.fillStyle = gradSky;
  ctx.fillRect(0, 0, 1024, 512);

  let s = 97;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);

  if (isNight) {
    // Twinkling stars in upper hemisphere
    for (let i = 0; i < 140; i++) {
      const x = rnd() * 1024, y = rnd() * 215, r = 0.8 + rnd() * 1.8;
      ctx.fillStyle = i % 5 === 0 ? '#ffe8a3' : 'rgba(235,244,255,0.85)';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    // Soft glowing moon with halo
    const mx = 540, my = 128;
    const mg = ctx.createRadialGradient(mx, my, 12, mx, my, 92);
    mg.addColorStop(0, 'rgba(255,246,214,0.95)');
    mg.addColorStop(0.32, 'rgba(255,232,175,0.34)');
    mg.addColorStop(1, 'rgba(255,232,175,0)');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 92, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8dc'; ctx.beginPath(); ctx.arc(mx, my, 24, 0, Math.PI * 2); ctx.fill();
  } else {
    // Warm sun glow & painterly cloud puffs
    const sx = 520, sy = 148;
    const sg = ctx.createRadialGradient(sx, sy, 14, sx, sy, 115);
    sg.addColorStop(0, 'rgba(255,250,220,0.92)');
    sg.addColorStop(0.4, 'rgba(255,236,180,0.28)');
    sg.addColorStop(1, 'rgba(255,236,180,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 115, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    for (let i = 0; i < 12; i++) {
      const cx = (i * 88 + 30) % 1024, cy = 125 + (i % 3) * 34;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 42, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 24, cy + 5, 26, 12, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 26, cy + 4, 28, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Distant horizon silhouette ring (skyline for cities, layered ridges for nature/bridge)
  const horY = 268;
  if (isCity) {
    ctx.fillStyle = isNight ? '#111930' : '#4a6485';
    for (let x = 0; x < 1024; x += 42) {
      const bh = 28 + Math.floor(rnd() * 68);
      ctx.fillRect(x, horY - bh, 38, bh + 100);
      if (isNight) {
        ctx.fillStyle = 'rgba(255,220,130,0.45)';
        for (let wy = horY - bh + 8; wy < horY - 6; wy += 14) {
          if (rnd() > 0.35) ctx.fillRect(x + 6, wy, 7, 6);
          if (rnd() > 0.35) ctx.fillRect(x + 22, wy, 7, 6);
        }
        ctx.fillStyle = '#111930';
      }
    }
  } else {
    ctx.fillStyle = isNight ? '#131d36' : 'rgba(60,92,120,0.36)';
    ctx.beginPath(); ctx.moveTo(0, horY + 90);
    for (let x = 0; x <= 1024; x += 32) {
      const y = horY - 14 - Math.sin(x * 0.018) * 26 - Math.cos(x * 0.043) * 14;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(1024, horY + 90); ctx.closePath(); ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 16), mat);
  dome.userData.ndSkip = true;
  dome.renderOrder = -10;
  return dome;
}

export function makeOutdoorStage(preset = 'meadow', opts = {}) {
  const g = new THREE.Group();
  const floorSize = opts.size ?? 140;
  if (opts.sky !== false) g.add(makeSkyBackdrop(preset, { radius: Math.max(75, floorSize * 0.65) }));

  if (preset === 'cityStreet') {
    addM(g, new THREE.PlaneGeometry(floorSize, floorSize), toon('#3c4352'), 0, 0, 0, { cast: false }).rotation.x = -Math.PI / 2;
    // Asphalt road + sidewalks + dashed lane line
    addM(g, new THREE.BoxGeometry(4.4, 0.06, 95), toon('#2c303a'), 0, 0.03, -24, { cast: false });
    for (const sx of [-3.5, 3.5]) addM(g, new THREE.BoxGeometry(2.6, 0.16, 95), toon('#788394'), sx, 0.08, -24, { cast: false });
    for (let z = 8; z > -60; z -= 4.2) addM(g, new THREE.BoxGeometry(0.18, 0.08, 1.8), toon('#ffd166'), 0, 0.05, z, { cast: false });
    // Stylized multi-story buildings lining both sides
    const cols = ['#4a5e78', '#5c4b6e', '#3e6373', '#6e524b', '#3b4c66', '#546478'];
    const specs = [[-6.8, -5, 4.2, 10, 4.5], [6.8, -6, 4.4, 11.5, 4.5], [-7.2, -16, 4.8, 14, 5], [7.0, -18, 4.6, 13, 5], [-7.5, -28, 5.0, 16, 5.2], [7.4, -30, 5.2, 15, 5.2]];
    specs.forEach(([x, z, w, h, d], i) => {
      const mat = new THREE.MeshToonMaterial({ gradientMap: grad, map: makeBuildingTex(cols[i % cols.length], '#ffe28a') });
      addM(g, new THREE.BoxGeometry(w, h, d), mat, x, h / 2, z);
      addM(g, new THREE.BoxGeometry(w + 0.25, 0.35, d + 0.25), toon('#2a3240'), x, h + 0.18, z);
    });
  } else if (preset === 'meadow') {
    addM(g, new THREE.PlaneGeometry(floorSize, floorSize), toon('#68b054'), 0, 0, 0, { cast: false }).rotation.x = -Math.PI / 2;
    // Winding dirt path + rustic wooden fence + wildflower clusters
    addM(g, new THREE.BoxGeometry(2.8, 0.04, 80), toon('#d6b27c'), 0, 0.02, -22, { cast: false });
    for (const sx of [-2.4, 2.4]) {
      for (let z = -3; z >= -18; z -= 3.0) addM(g, new THREE.BoxGeometry(0.14, 0.92, 0.14), toon('#8c5e35'), sx, 0.46, z);
      addM(g, new THREE.BoxGeometry(0.08, 0.10, 15.2), toon('#a67549'), sx, 0.72, -10.5, { cast: false });
      addM(g, new THREE.BoxGeometry(0.08, 0.10, 15.2), toon('#a67549'), sx, 0.38, -10.5, { cast: false });
    }
    const flCols = ['#ffd166', '#ff6b8b', '#ffffff', '#72efdd'];
    for (let i = 0; i < 14; i++) {
      const fx = (i % 2 ? 1 : -1) * (2.9 + (i % 4) * 0.7), fz = -2.5 - i * 1.4;
      addM(g, new THREE.SphereGeometry(0.11, 6, 6), toon(flCols[i % flCols.length]), fx, 0.12, fz, { cast: false });
    }
    // Rolling hills in background
    for (const [hx, hz, r] of [[-12, -26, 9], [11, -28, 10], [0, -40, 14]]) {
      const hill = addM(g, new THREE.SphereGeometry(r, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), toon('#559c44'), hx, -0.5, hz, { cast: false });
      hill.scale.set(1.4, 0.45, 1.0);
    }
    // Trees & puffy cartoon clouds
    for (const [tx, tz, tp] of [[-4.2, -5.5, 'oak'], [4.5, -7.5, 'pine'], [-5.5, -14, 'pine'], [5.2, -16, 'oak'], [-3.8, -22, 'oak']]) {
      const tr = makeTree(tp); tr.position.set(tx, 0, tz); g.add(tr);
    }
    for (const [cx, cy, cz] of [[-5, 10.5, -24], [6, 12, -30], [0, 11.5, -38]]) {
      const cl = new THREE.Group(); cl.position.set(cx, cy, cz);
      for (const [dx, dy, r] of [[-1.1, 0, 1.0], [0, 0.35, 1.35], [1.2, 0, 0.95]]) {
        addM(cl, new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), dx, dy, 0, { cast: false, ndSkip: true });
      }
      g.add(cl);
    }
  } else if (preset === 'desert') {
    addM(g, new THREE.PlaneGeometry(floorSize, floorSize), toon('#dea062'), 0, 0, 0, { cast: false }).rotation.x = -Math.PI / 2;
    for (const [mx, mz, mw, mh] of [[-12, -18, 7, 4.4], [11.5, -24, 8, 5.2], [-14, -38, 10, 6.4], [13, -42, 9, 5.6]]) {
      addM(g, new THREE.CylinderGeometry(mw * 0.62, mw, mh, 7), toon('#b86238'), mx, mh / 2, mz);
    }
    for (const [cx, cz, ch] of [[-3.4, -4.0, 1.8], [3.5, -6.5, 2.1], [-4.2, -13.5, 1.9], [4.1, -17.0, 2.2]]) {
      const cg = new THREE.Group(); const cMat = toon('#4d8c4a');
      addM(cg, new THREE.CylinderGeometry(0.16, 0.18, ch, 10), cMat, 0, ch / 2, 0);
      addM(cg, new THREE.CylinderGeometry(0.11, 0.11, 0.65, 8), cMat, -0.28, ch * 0.58, 0).rotation.z = 0.55;
      addM(cg, new THREE.CylinderGeometry(0.11, 0.11, 0.55, 8), cMat, 0.26, ch * 0.45, 0).rotation.z = -0.55;
      cg.position.set(cx, 0, cz); g.add(cg);
    }
  } else if (preset === 'snow') {
    addM(g, new THREE.PlaneGeometry(floorSize, floorSize), toon('#eaf4fc'), 0, 0, 0, { cast: false }).rotation.x = -Math.PI / 2;
    // Alpine mountain peaks
    for (const [mx, mz, r, h] of [[-11, -30, 9, 13], [10, -34, 10, 15], [0, -44, 14, 18]]) {
      addM(g, new THREE.ConeGeometry(r, h, 7), toon('#7895b2'), mx, h / 2, mz, { cast: false });
      addM(g, new THREE.ConeGeometry(r * 0.42, h * 0.42, 7), toon('#ffffff'), mx, h * 0.79, mz, { cast: false });
    }
    for (const [tx, tz] of [[-4.0, -5], [4.2, -7], [-5.4, -14], [5.0, -16], [-3.5, -22]]) {
      const tr = makeTree('snowPine'); tr.position.set(tx, 0, tz); g.add(tr);
    }
  } else if (preset === 'ocean') {
    // Stylized turquoise ocean + wooden harbor pier
    addM(g, new THREE.PlaneGeometry(floorSize, floorSize), toon('#2698c4'), 0, -0.45, 0, { cast: false }).rotation.x = -Math.PI / 2;
    // Wave crest highlights
    for (let z = -4; z > -42; z -= 5) {
      addM(g, new THREE.BoxGeometry(22, 0.04, 0.22), new THREE.MeshBasicMaterial({ color: '#9ee8ff', transparent: true, opacity: 0.55 }), (z % 2 ? 2 : -2), -0.42, z, { cast: false, ndSkip: true });
    }
    // Wooden pier deck in foreground
    addM(g, new THREE.BoxGeometry(4.4, 0.22, 12), toon('#9c683e'), 0, -0.11, 0);
    for (const [px, pz] of [[-1.9, 4], [1.9, 4], [-1.9, -4], [1.9, -4]]) {
      addM(g, new THREE.CylinderGeometry(0.18, 0.2, 1.4, 10), toon('#6e4526'), px, 0.15, pz);
    }
    // Distant tropical island cliff
    const isl = addM(g, new THREE.ConeGeometry(9, 7, 8), toon('#4c8f52'), 6, 3.0, -34, { cast: false });
    isl.scale.set(1.6, 0.7, 1.0);
  } else if (preset === 'phKanto') {
    // Asphalt barangay street with sidewalks, curbs, and yellow dashed lane markers
    addM(g, new THREE.PlaneGeometry(floorSize, floorSize), toon('#262c38'), 0, 0, 0, { cast: false }).rotation.x = -Math.PI / 2;
    addM(g, new THREE.BoxGeometry(5.2, 0.06, 96), toon('#222630'), 0, 0.03, -24, { cast: false });
    for (const sx of [-4.2, 4.2]) {
      addM(g, new THREE.BoxGeometry(3.2, 0.18, 96), toon('#6b7585'), sx, 0.09, -24, { cast: false });
      addM(g, new THREE.BoxGeometry(0.18, 0.22, 96), toon('#8c96a6'), sx > 0 ? 2.65 : -2.65, 0.11, -24, { cast: false });
    }
    for (let z = 8; z > -60; z -= 4.2) {
      addM(g, new THREE.BoxGeometry(0.18, 0.08, 1.9), toon('#ffd166'), 0, 0.05, z, { cast: false });
    }

    // Left: Warmly lit Filipino Sari-Sari Store
    const store = new THREE.Group();
    store.position.set(-5.2, 0, -5.8);
    addM(store, new THREE.BoxGeometry(4.0, 3.6, 4.4), toon('#a8d8c8'), 0, 1.8, 0);
    addM(store, new THREE.BoxGeometry(4.2, 0.45, 4.6), toon('#3b6e68'), 0, 3.82, 0);
    // Corrugated metal awning sloping toward street (+X)
    const awning = addM(store, new THREE.BoxGeometry(1.55, 0.10, 4.4), toon('#b84a39'), 2.68, 2.66, 0);
    awning.rotation.z = -0.28;
    // Barred window counter + warm interior recess + colorful product jars
    addM(store, new THREE.BoxGeometry(0.32, 0.18, 2.5), toon('#7a4b2a'), 2.10, 1.25, 0);
    addM(store, new THREE.PlaneGeometry(2.2, 1.15), new THREE.MeshBasicMaterial({ color: '#ffdf9e' }), 2.02, 1.92, 0, { cast: false, ndSkip: true }).rotation.y = Math.PI / 2;
    for (let bz = -0.9; bz <= 0.9; bz += 0.36) {
      addM(store, new THREE.CylinderGeometry(0.02, 0.02, 1.18, 6), toon('#262d38'), 2.08, 1.92, bz, { cast: false });
    }
    const jarCols = ['#e63946', '#ffd166', '#2ec4b6', '#ff9f1c', '#9b5de5'];
    for (let i = 0; i < 5; i++) {
      addM(store, new THREE.CylinderGeometry(0.11, 0.11, 0.28, 10), toon(jarCols[i]), 2.05, 1.48, -0.76 + i * 0.38, { cast: false });
    }
    // Hanging warm bulb + translucent halo (ndSkip: true)
    addM(store, new THREE.CylinderGeometry(0.015, 0.015, 0.36, 6), toon('#262d38'), 2.45, 2.46, 0, { cast: false });
    addM(store, new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff3b0' }), 2.45, 2.26, 0, { cast: false, ndSkip: true });
    addM(store, new THREE.SphereGeometry(0.42, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.24, depthWrite: false }), 2.45, 2.26, 0, { cast: false, receive: false, ndSkip: true });
    g.add(store);

    // Right: Covered Barangay Waiting Shed with bench
    const shed = new THREE.Group();
    shed.position.set(4.8, 0, -5.2);
    const sRoof = addM(shed, new THREE.BoxGeometry(2.4, 0.14, 3.8), toon('#3a6ea5'), 0, 2.95, 0);
    sRoof.rotation.z = 0.16;
    addM(shed, new THREE.BoxGeometry(0.24, 2.75, 3.6), toon('#d8dde6'), 0.95, 1.38, 0);
    for (const pz of [-1.6, 1.6]) {
      addM(shed, new THREE.CylinderGeometry(0.08, 0.08, 2.85, 8), toon('#4a5568'), -0.85, 1.42, pz);
    }
    addM(shed, new THREE.BoxGeometry(0.72, 0.14, 3.1), toon('#a67549'), 0.35, 0.72, 0);
    for (const lz of [-1.2, 1.2]) addM(shed, new THREE.BoxGeometry(0.62, 0.68, 0.16), toon('#5a6575'), 0.35, 0.34, lz);
    g.add(shed);

    // Concrete electric posts + sodium-vapor streetlamps + sagging overhead power lines (ndSkip: true)
    const postPositions = [[-3.1, -1.5], [3.1, -1.5], [-3.1, -15.5], [3.1, -15.5], [-3.1, -29.5], [3.1, -29.5]];
    for (const [px, pz] of postPositions) {
      addM(g, new THREE.CylinderGeometry(0.11, 0.16, 6.8, 8), toon('#7b8594'), px, 3.4, pz);
      addM(g, new THREE.BoxGeometry(1.15, 0.10, 0.12), toon('#525b68'), px, 6.35, pz, { cast: false });
      const armDir = px < 0 ? 1 : -1;
      addM(g, new THREE.BoxGeometry(0.95, 0.08, 0.08), toon('#525b68'), px + armDir * 0.45, 5.65, pz, { cast: false });
      addM(g, new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffe6a3' }), px + armDir * 0.85, 5.56, pz, { cast: false, ndSkip: true });
      addM(g, new THREE.ConeGeometry(1.5, 4.8, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#ffd28a', transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide }), px + armDir * 0.85, 3.15, pz, { cast: false, receive: false, ndSkip: true });
    }
    const lineMat = new THREE.LineBasicMaterial({ color: '#1a202c' });
    const addWire = (p0, p1, sag = 0.65) => {
      const pts = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        const x = p0[0] + (p1[0] - p0[0]) * t;
        const y = p0[1] + (p1[1] - p0[1]) * t - Math.sin(t * Math.PI) * sag;
        const z = p0[2] + (p1[2] - p0[2]) * t;
        pts.push(new THREE.Vector3(x, y, z));
      }
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat);
      line.userData.ndSkip = true;
      g.add(line);
    };
    for (const dz of [-1.5, -15.5]) {
      addWire([-3.1, 6.35, dz], [-3.1, 6.35, dz - 14], 0.72);
      addWire([3.1, 6.35, dz], [3.1, 6.35, dz - 14], 0.72);
      addWire([-3.1, 6.15, dz], [3.1, 6.15, dz], 0.45);
    }

    // Tropical palm trees + roadside planter bushes & barangay drum bin
    for (const [tx, tz, tp] of [[-6.8, -11.5, 'palm'], [6.4, -11.5, 'palm'], [-7.4, -23.5, 'oak'], [7.0, -23.5, 'palm']]) {
      const tr = makeTree(tp); tr.position.set(tx, 0, tz); tr.scale.setScalar(1.32); g.add(tr);
    }
    for (const [bx, bz] of [[-3.3, -9.2], [3.3, -9.0]]) {
      addM(g, new THREE.SphereGeometry(0.45, 8, 6), toon('#2f6e3e'), bx, 0.36, bz, { cast: false });
      addM(g, new THREE.SphereGeometry(0.34, 8, 6), toon('#3e854d'), bx + 0.3, 0.30, bz + 0.15, { cast: false });
    }
    addM(g, new THREE.CylinderGeometry(0.24, 0.22, 0.72, 10), toon('#3a6ea5'), 3.15, 0.45, -2.8);
  } else if (preset === 'phBridge') {
    // Dark mist / river surface below bridge
    addM(g, new THREE.PlaneGeometry(floorSize, floorSize), toon('#121c33'), 0, -3.2, 0, { cast: false }).rotation.x = -Math.PI / 2;
    for (let z = 6; z > -46; z -= 8) {
      addM(g, new THREE.PlaneGeometry(42, 3.5), new THREE.MeshBasicMaterial({ color: '#456491', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }), 0, -2.4, z, { cast: false, receive: false, ndSkip: true }).rotation.x = -Math.PI / 2;
    }
    // Provincial concrete bridge deck (wide unobstructed center stage for BalanceScale3D + characters)
    addM(g, new THREE.BoxGeometry(7.6, 0.55, 88), toon('#5a6473'), 0, -0.275, -20, { cast: false });
    addM(g, new THREE.BoxGeometry(5.6, 0.05, 88), toon('#38404d'), 0, 0.025, -20, { cast: false });
    for (let z = 8; z > -54; z -= 4.4) {
      addM(g, new THREE.BoxGeometry(0.16, 0.06, 1.8), toon('#ffd166'), 0, 0.04, z, { cast: false });
    }
    // Steel truss side guardrails & vertical girders + vintage bridge lamps
    const steelMat = toon('#3a4556');
    const rivetMat = toon('#64748b');
    for (const sx of [-3.55, 3.55]) {
      addM(g, new THREE.BoxGeometry(0.32, 0.34, 88), toon('#788394'), sx, 0.17, -20);
      addM(g, new THREE.BoxGeometry(0.18, 0.18, 88), steelMat, sx, 1.18, -20);
      addM(g, new THREE.BoxGeometry(0.22, 0.24, 88), steelMat, sx, 4.45, -20);
      for (let z = 6; z > -48; z -= 6.0) {
        addM(g, new THREE.BoxGeometry(0.24, 4.5, 0.24), steelMat, sx, 2.25, z);
        // Diagonal truss X-bracing between girders
        const diag1 = addM(g, new THREE.BoxGeometry(0.12, 4.8, 0.12), rivetMat, sx, 2.25, z - 3.0, { cast: false });
        diag1.rotation.x = 0.72;
        const diag2 = addM(g, new THREE.BoxGeometry(0.12, 4.8, 0.12), rivetMat, sx, 2.25, z - 3.0, { cast: false });
        diag2.rotation.x = -0.72;
      }
      // Spaced vintage bridge lamps with warm glowing globes & soft cones (ndSkip: true)
      for (let z = 2; z > -44; z -= 12.0) {
        addM(g, new THREE.CylinderGeometry(0.06, 0.08, 4.9, 8), steelMat, sx * 0.94, 2.45, z);
        addM(g, new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffebb3' }), sx * 0.94, 5.05, z, { cast: false, ndSkip: true });
        addM(g, new THREE.SphereGeometry(0.58, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd28a', transparent: true, opacity: 0.20, depthWrite: false }), sx * 0.94, 5.05, z, { cast: false, receive: false, ndSkip: true });
      }
    }
    // Overhead cross-beams connecting the steel truss
    for (let z = 0; z > -44; z -= 12.0) {
      addM(g, new THREE.BoxGeometry(7.3, 0.24, 0.24), steelMat, 0, 4.55, z, { cast: false });
    }
  } else if (preset === 'medieval') {
    addM(g, new THREE.PlaneGeometry(floorSize, floorSize), toon('#8f8472'), 0, 0, 0, { cast: false }).rotation.x = -Math.PI / 2;
    // Stone castle curtain wall + crenellations + twin guard towers
    addM(g, new THREE.BoxGeometry(16, 4.8, 1.4), toon('#a69b8a'), 0, 2.4, -9.5);
    for (let x = -7; x <= 7; x += 2.0) addM(g, new THREE.BoxGeometry(0.95, 0.75, 1.5), toon('#b8ad9c'), x, 5.15, -9.5);
    for (const sx of [-6.5, 6.5]) {
      addM(g, new THREE.CylinderGeometry(1.65, 1.85, 7.2, 12), toon('#9c9180'), sx, 3.6, -9.5);
      addM(g, new THREE.ConeGeometry(2.05, 2.6, 12), toon('#782828'), sx, 8.4, -9.5);
      // Fluttering crimson banner
      addM(g, new THREE.BoxGeometry(0.75, 2.2, 0.08), toon('#c9342b'), sx, 4.2, -7.75);
    }
  }
  return g;
}

const PARTICLE_COLORS = {
  dust: '#f2dec0',
  snow: '#ffffff',
  embers: '#ff7b29',
  rain: '#b8dcff',
  fireflies: '#ffe866',
  stars: '#e6f0ff',
  leaves: '#e68a2e',
  sparks: '#fff08a',
};

export function makeParticles(scene, type = 'dust', { count = 140, area = 28, height = 14, size = 0.09, seed = 7 } = {}) {
  let s = seed >>> 0 || 1;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);

  const geo = type === 'rain'
    ? new THREE.CylinderGeometry(0.012, 0.012, 0.55, 4)
    : type === 'leaves'
      ? new THREE.BoxGeometry(size * 1.8, size * 0.3, size * 1.1)
      : new THREE.SphereGeometry(size, 6, 5);
  const mat = new THREE.MeshBasicMaterial({
    color: PARTICLE_COLORS[type] || '#ffffff',
    transparent: true,
    opacity: type === 'rain' ? 0.55 : 0.88,
  });

  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.userData.ndSkip = true;
  mesh.castShadow = false;
  mesh.receiveShadow = false;

  const data = [];
  for (let i = 0; i < count; i++) {
    data.push({
      x: (rnd() - 0.5) * area,
      y: rnd() * height,
      z: (rnd() - 0.5) * area,
      sp: 0.4 + rnd() * 0.9,
      ph: rnd() * Math.PI * 2,
      sc: 0.6 + rnd() * 0.8,
    });
  }
  mesh.userData.pData = { type, area, height, data, dummy: new THREE.Object3D() };
  scene.add(mesh);
  return mesh;
}

export function updateParticles(mesh, f, center = [0, 0, 0]) {
  if (!mesh || !mesh.userData.pData) return;
  const { type, height, data, dummy } = mesh.userData.pData;
  const t = f / 30;
  for (let i = 0; i < data.length; i++) {
    const p = data[i];
    let x = p.x, y = p.y, z = p.z;
    if (type === 'snow' || type === 'leaves') {
      y = ((p.y - t * (type === 'leaves' ? 1.8 : 1.4) * p.sp) % height + height) % height;
      x += Math.sin(t * 1.5 + p.ph) * 0.6;
      if (type === 'leaves') dummy.rotation.set(t * 2 + p.ph, t * 1.5, p.ph);
    } else if (type === 'rain') {
      y = ((p.y - t * 14.0 * p.sp) % height + height) % height;
    } else if (type === 'embers' || type === 'sparks') {
      y = ((p.y + t * (type === 'sparks' ? 4.2 : 2.4) * p.sp) % height + height) % height;
      x += Math.sin(t * 2.4 + p.ph) * 0.42;
    } else if (type === 'stars') {
      x += Math.sin(t * 0.15 * p.sp + p.ph) * 0.15;
    } else {
      x += Math.sin(t * 0.6 * p.sp + p.ph) * 0.5;
      y += Math.cos(t * 0.5 * p.sp + p.ph) * 0.35;
    }
    dummy.position.set(center[0] + x, center[1] + y, center[2] + z);
    dummy.scale.setScalar(p.sc);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
}

export function imgTex(url, rx = 1, ry = 1) {
  const t = new THREE.TextureLoader().load(url);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
