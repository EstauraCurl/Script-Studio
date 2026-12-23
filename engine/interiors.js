// Studio-Grade Modular 3D Room Builder: 12 Indoor Presets with Procedural Floors, Architectural Trim, Clean Light Panels & Built-In Set Dressing.
import * as THREE from './lib/three.module.js';

const grad = (() => {
  const d = new Uint8Array([110, 110, 110, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 2, 1);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();
const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ gradientMap: grad, color, ...extra });

export const ROOM_PRESETS = {
  lab:            { wall: '#dbe6f2', trim: '#7b8fa6', floor: '#556578', floorStyle: 'tile',  ceiling: '#eef4fa', lampCol: '#fff7dc', accent: '#4cc9f0' },
  missionControl: { wall: '#3e5370', trim: '#26354a', floor: '#35465e', floorStyle: 'tile',  ceiling: '#2d3d54', lampCol: '#fff2d1', accent: '#4cc9f0' },
  office:         { wall: '#f0e6d2', trim: '#8c6b4a', floor: '#8a6440', floorStyle: 'wood',  ceiling: '#faf5eb', lampCol: '#fff2cc', accent: '#ffd166' },
  kitchen:        { wall: '#fff3d9', trim: '#d99a5b', floor: '#d6bc98', floorStyle: 'tile',  ceiling: '#fffaf0', lampCol: '#fff5d6', accent: '#ff9f68' },
  courtroom:      { wall: '#784e30', trim: '#4f301b', floor: '#613f26', floorStyle: 'wood',  ceiling: '#e6dcc8', lampCol: '#ffe8b3', accent: '#e0b34c' },
  dungeon:        { wall: '#4d4a46', trim: '#32302d', floor: '#3d3b38', floorStyle: 'stone', ceiling: '#2b2926', lampCol: '#ff9d47', accent: '#ff9d47' },
  // 6 Brand-New Indoor Room Presets!
  hospital:       { wall: '#e4f4f2', trim: '#56a3a6', floor: '#b8d4d2', floorStyle: 'tile',  ceiling: '#f4fbfa', lampCol: '#ffffff', accent: '#2ec4b6' },
  classroom:      { wall: '#f5ebd6', trim: '#9c6e44', floor: '#a67b50', floorStyle: 'wood',  ceiling: '#faf6ec', lampCol: '#fff6db', accent: '#ffd166' },
  newsStudio:     { wall: '#233859', trim: '#16243d', floor: '#1d2d4a', floorStyle: 'tile',  ceiling: '#192640', lampCol: '#e0f4ff', accent: '#ff9f1c' },
  spaceship:      { wall: '#465469', trim: '#293342', floor: '#323d4f', floorStyle: 'tile',  ceiling: '#2b3445', lampCol: '#c7f0ff', accent: '#5ce1e6' },
  library:        { wall: '#6e4730', trim: '#472a18', floor: '#5c3924', floorStyle: 'wood',  ceiling: '#ded0b8', lampCol: '#ffe8b3', accent: '#e6b84a' },
  vault:          { wall: '#5b6675', trim: '#39424f', floor: '#464f5c', floorStyle: 'stone', ceiling: '#3c4552', lampCol: '#fff3c4', accent: '#ffd166' },
  jeepneyInterior:{ wall: '#3e4c63', trim: '#c7d2de', floor: '#38414f', floorStyle: 'ribbed', ceiling: '#d9e2ec', lampCol: '#fff4cf', accent: '#ffd166' },
};

function addBox(parent, w, h, d, color, x, y, z, opts = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), opts.mat || toon(color));
  m.position.set(x, y, z);
  m.castShadow = opts.cast ?? true;
  m.receiveShadow = opts.receive ?? true;
  if (opts.ndSkip) m.userData.ndSkip = true;
  parent.add(m);
  return m;
}

function makeFloorTex(base, style = 'tile') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base; ctx.fillRect(0, 0, 512, 512);
  if (style === 'wood') {
    for (let y = 0; y < 512; y += 64) {
      ctx.fillStyle = (y / 64) % 2 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
      ctx.fillRect(0, y, 512, 64);
      ctx.strokeStyle = 'rgba(30,15,5,0.32)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    }
  } else if (style === 'ribbed') {
    for (let x = 0; x < 512; x += 24) {
      ctx.fillStyle = (x / 24) % 2 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.16)';
      ctx.fillRect(x, 0, 12, 512);
    }
    ctx.strokeStyle = 'rgba(200,220,240,0.12)'; ctx.lineWidth = 2;
    for (let y = 0; y < 512; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
  } else if (style === 'stone') {
    ctx.strokeStyle = 'rgba(15,18,24,0.38)'; ctx.lineWidth = 4;
    for (let y = 0; y < 512; y += 64) {
      const off = ((y / 64) % 2) * 64;
      for (let x = -64; x < 512; x += 128) {
        ctx.fillStyle = ((x + y) % 256 === 0) ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
        ctx.fillRect(x + off, y, 128, 64);
        ctx.strokeRect(x + off, y, 128, 64);
      }
    }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let x = 0; x < 512; x += 64) for (let y = 0; y < 512; y += 64) {
      if (((x + y) / 64) % 2 === 0) ctx.fillRect(x, y, 64, 64);
    }
    ctx.strokeStyle = 'rgba(15,24,38,0.30)'; ctx.lineWidth = 3;
    for (let i = 0; i <= 512; i += 64) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function makeScreenTex(kind, alertMode = false) {
  const tc = document.createElement('canvas'); tc.width = 1024; tc.height = 512;
  const g = tc.getContext('2d');
  if (kind === 'hospital') {
    g.fillStyle = '#0f2629'; g.fillRect(0, 0, 1024, 512);
    g.strokeStyle = 'rgba(46,196,182,0.22)'; g.lineWidth = 2;
    for (let x = 0; x <= 1024; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
    g.strokeStyle = '#06d6a0'; g.lineWidth = 10;
    g.beginPath(); g.moveTo(20, 260); g.lineTo(280, 260); g.lineTo(320, 110); g.lineTo(360, 390); g.lineTo(400, 260);
    g.lineTo(660, 260); g.lineTo(700, 110); g.lineTo(740, 390); g.lineTo(780, 260); g.lineTo(1000, 260); g.stroke();
  } else if (kind === 'newsStudio') {
    const gr = g.createLinearGradient(0, 0, 1024, 512);
    gr.addColorStop(0, '#0e2242'); gr.addColorStop(1, '#1b4a7a');
    g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    // Stylized abstract globe rings & continents (text-free!)
    g.strokeStyle = 'rgba(92,225,230,0.35)'; g.lineWidth = 5;
    for (const r of [150, 220, 290]) { g.beginPath(); g.arc(512, 256, r, 0, Math.PI * 2); g.stroke(); }
    g.fillStyle = 'rgba(255,159,28,0.45)';
    for (const [cx, cy, rx, ry] of [[350, 210, 95, 55], [580, 195, 115, 60], [640, 325, 75, 45], [380, 330, 55, 65]]) {
      g.beginPath(); g.ellipse(cx, cy, rx, ry, 0.2, 0, Math.PI * 2); g.fill();
    }
  } else if (kind === 'spaceship') {
    g.fillStyle = '#060a16'; g.fillRect(0, 0, 1024, 512);
    let s = 55; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 160; i++) {
      g.fillStyle = i % 5 === 0 ? '#a8e4ff' : '#ffffff';
      g.beginPath(); g.arc(rnd() * 1024, rnd() * 512, 2 + rnd() * 3, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#3b78b8'; g.beginPath(); g.arc(780, 360, 180, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#7ad4ff'; g.lineWidth = 10; g.stroke();
  } else {
    g.fillStyle = alertMode ? '#220f18' : '#112238'; g.fillRect(0, 0, 1024, 512);
    g.strokeStyle = alertMode ? 'rgba(255,95,95,0.22)' : 'rgba(76,201,240,0.22)'; g.lineWidth = 2;
    for (let x = 0; x <= 1024; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
    for (let y = 0; y <= 512; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
    const bars = [140, 210, 175, 245, 190];
    bars.forEach((bh, i) => {
      g.fillStyle = alertMode ? '#ff595e' : (i % 2 ? '#4cc9f0' : '#06d6a0');
      g.fillRect(36 + i * 28, 360 - bh, 18, bh);
    });
    g.strokeStyle = '#4cc9f0'; g.lineWidth = 9;
    g.beginPath(); g.moveTo(200, 390); g.quadraticCurveTo(490, 95, 815, 155); g.stroke();
    g.strokeStyle = alertMode ? '#ff3b30' : '#ffd166'; g.lineWidth = 8; g.setLineDash([20, 14]);
    g.beginPath(); g.moveTo(200, 390); g.quadraticCurveTo(510, 175, 805, 285); g.stroke();
    g.setLineDash([]);
    g.strokeStyle = alertMode ? 'rgba(255,89,94,0.65)' : 'rgba(255,159,104,0.45)'; g.lineWidth = 4;
    for (const r of [128, 156]) { g.beginPath(); g.arc(855, 250, r, 0, Math.PI * 2); g.stroke(); }
    g.fillStyle = '#d95338'; g.beginPath(); g.arc(855, 250, 102, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#ff9f68'; g.lineWidth = 6; g.stroke();
  }
  const ttex = new THREE.CanvasTexture(tc); ttex.colorSpace = THREE.SRGBColorSpace;
  return ttex;
}


function makeNightScrollTex(alertMode = false) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, alertMode ? '#1a0812' : '#0a1026');
  g.addColorStop(1, alertMode ? '#3b101d' : '#1b2b4d');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 256);
  // Distant building silhouettes
  ctx.fillStyle = alertMode ? '#210a14' : '#111a30';
  for (let x = 0; x < 1024; x += 96) {
    const bh = 68 + ((x * 37) % 86);
    ctx.fillRect(x + 4, 256 - bh, 82, bh);
    // Warm tiny windows
    ctx.fillStyle = alertMode ? 'rgba(255,80,80,0.45)' : 'rgba(255,220,130,0.45)';
    for (let wy = 256 - bh + 16; wy < 236; wy += 24) {
      ctx.fillRect(x + 18, wy, 14, 12);
      ctx.fillRect(x + 48, wy, 14, 12);
    }
    ctx.fillStyle = alertMode ? '#210a14' : '#111a30';
  }
  // Passing streetlamp light streaks
  for (const lx of [140, 480, 820]) {
    const lg = ctx.createRadialGradient(lx, 90, 4, lx, 90, 92);
    lg.addColorStop(0, alertMode ? 'rgba(255,75,75,0.92)' : 'rgba(255,222,140,0.95)');
    lg.addColorStop(0.35, alertMode ? 'rgba(255,60,60,0.32)' : 'rgba(255,196,92,0.34)');
    lg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(lx - 96, 0, 192, 200);
    // Motion-blur light streak
    ctx.fillStyle = alertMode ? 'rgba(255,90,90,0.65)' : 'rgba(255,235,165,0.72)';
    ctx.fillRect(lx - 78, 86, 156, 8);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function buildJeepneyInterior(pal, opts) {
  const w = opts.w ?? 6.2, d = opts.d ?? 12.0, h = opts.h ?? 4.6;
  const group = new THREE.Group();
  const lamps = [];
  const windows = [];
  const chromeMat = toon('#cfd8e3');
  const seatMat = toon('#8f2730');
  const seatBackMat = toon('#6b1c24');

  // Ribbed metal floor + ceiling
  const floorMat = new THREE.MeshToonMaterial({ gradientMap: grad, map: makeFloorTex(pal.floor, 'ribbed') });
  addBox(group, w, 0.22, d, pal.floor, 0, -0.11, 0, { cast: false, mat: floorMat });
  if (opts.ceiling !== false) addBox(group, w + 0.3, 0.22, d, pal.ceiling, 0, h + 0.11, 0, { cast: false });

  // Lower left & right side walls + upper roof header + slim window pillars (open-air cutouts!)
  const wallH = 1.65;
  const winTop = h - 0.72;
  for (const sx of [-1, 1]) {
    const wx = sx * (w / 2);
    addBox(group, 0.24, wallH, d, pal.wall, wx, wallH / 2, 0);
    addBox(group, 0.28, 0.14, d, pal.trim, wx, wallH + 0.04, 0);
    addBox(group, 0.26, 0.72, d, pal.wall, wx, h - 0.36, 0);
    for (let pz = -d / 2 + 0.4; pz <= d / 2 - 0.4; pz += 3.2) {
      addBox(group, 0.16, winTop - wallH, 0.16, pal.trim, wx, (wallH + winTop) / 2, pz);
    }
    // Facing padded bench seats along left & right walls
    const bx = sx * (w / 2 - 0.62);
    addBox(group, 0.96, 0.22, d - 1.4, '#8f2730', bx, 0.88, 0.2, { mat: seatMat });
    addBox(group, 0.20, 0.72, d - 1.4, '#6b1c24', sx * (w / 2 - 0.22), 1.32, 0.2, { mat: seatBackMat });
    // Bench base support frame
    addBox(group, 0.84, 0.76, d - 1.6, '#262d38', bx, 0.38, 0.2, { cast: false });
  }

  // Scrolling night background strips outside both open side windows (ndSkip: true)
  const scrollNormL = makeNightScrollTex(false);
  const scrollNormR = makeNightScrollTex(false);
  const scrollAlertL = makeNightScrollTex(true);
  const scrollAlertR = makeNightScrollTex(true);
  const winMats = [];
  for (const [sx, tex] of [[-1, scrollNormL], [1, scrollNormR]]) {
    const wm = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
    const wp = new THREE.Mesh(new THREE.PlaneGeometry(d + 0.8, winTop - wallH + 0.2), wm);
    wp.position.set(sx * (w / 2 + 0.38), (wallH + winTop) / 2, 0);
    wp.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
    wp.userData.ndSkip = true;
    group.add(wp);
    windows.push(wp);
    winMats.push(wm);
  }

  // Front driver partition (-Z back wall from interior camera) with windshield & mounted mirror frame
  const frontZ = -d / 2;
  addBox(group, w + 0.3, 1.85, 0.26, pal.wall, 0, 0.925, frontZ);
  addBox(group, w + 0.3, 0.76, 0.26, pal.wall, 0, h - 0.38, frontZ);
  addBox(group, 0.42, winTop - 1.85, 0.24, pal.trim, -w / 2 + 0.21, (1.85 + winTop) / 2, frontZ);
  addBox(group, 0.42, winTop - 1.85, 0.24, pal.trim, w / 2 - 0.21, (1.85 + winTop) / 2, frontZ);
  // Front night windshield backdrop (ndSkip: true)
  const frontSkyMat = new THREE.MeshBasicMaterial({ color: '#101930' });
  const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.7, winTop - 1.8), frontSkyMat);
  frontGlass.position.set(0, (1.85 + winTop) / 2, frontZ - 0.08);
  frontGlass.userData.ndSkip = true;
  group.add(frontGlass);
  // Mounted rearview mirror frame on front partition header
  addBox(group, 1.35, 0.36, 0.10, '#232933', 0, winTop - 0.24, frontZ + 0.26);
  const mirPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 0.26), new THREE.MeshBasicMaterial({ color: '#8ea8c3' }));
  mirPlane.position.set(0, winTop - 0.24, frontZ + 0.32);
  mirPlane.userData.ndSkip = true;
  group.add(mirPlane);

  // Open rear exit doorway frame (+Z end, out of camera's way unless looking back)
  for (const sx of [-1, 1]) {
    addBox(group, 0.22, h, 0.22, pal.trim, sx * (w / 2 - 0.14), h / 2, d / 2 - 0.14);
  }

  // Overhead stainless grab rails ('hawakan') welded to ceiling mounts
  for (const rx of [-w * 0.24, w * 0.24]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, d - 1.0, 10), chromeMat);
    rail.rotation.x = Math.PI / 2;
    rail.position.set(rx, h - 0.62, 0);
    group.add(rail);
    for (const mz of [-d * 0.34, 0, d * 0.34]) {
      const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.62, 8), chromeMat);
      mount.position.set(rx, h - 0.31, mz);
      group.add(mount);
    }
  }

  // Glowing horizontal accent strip along front partition & bright dome light panels
  const stripMat = new THREE.MeshBasicMaterial({ color: pal.accent });
  addBox(group, w * 0.90, 0.08, 0.06, pal.accent, 0, winTop + 0.08, frontZ + 0.16, { cast: false, ndSkip: true, mat: stripMat });
  const domeMats = [];
  for (const lz of [-2.4, 2.2]) {
    const lg = new THREE.Group();
    lg.position.set(0, h - 0.05, lz);
    addBox(lg, 1.45, 0.09, 0.55, pal.trim, 0, 0, 0, { cast: false });
    const dm = new THREE.MeshBasicMaterial({ color: pal.lampCol });
    domeMats.push(dm);
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 0.38), dm);
    panel.rotation.x = Math.PI / 2;
    panel.position.y = -0.055;
    panel.userData.ndSkip = true;
    lg.add(panel);
    group.add(lg);
    lamps.push({ group: lg, bulb: panel });
  }

  group.updateScroll = (frame, speed = 1) => {
    const off = (frame * 0.012 * speed) % 1;
    scrollNormL.offset.x = off;
    scrollNormR.offset.x = -off;
    scrollAlertL.offset.x = off;
    scrollAlertR.offset.x = -off;
  };
  group.setAlert = (on) => {
    stripMat.color.set(on ? '#ff3b30' : pal.accent);
    domeMats.forEach((m) => m.color.set(on ? '#ff6b6b' : pal.lampCol));
    frontSkyMat.color.set(on ? '#2a0912' : '#101930');
    winMats[0].map = on ? scrollAlertL : scrollNormL;
    winMats[1].map = on ? scrollAlertR : scrollNormR;
  };
  group.group = group; group.lamps = lamps; group.windows = windows;
  return group;
}

export function makeRoom(opts = {}) {
  const preset = opts.preset || 'lab';
  const pal = { ...(ROOM_PRESETS[preset] || ROOM_PRESETS.lab), ...(opts.colors || {}) };
  if (preset === 'jeepneyInterior') return buildJeepneyInterior(pal, opts);
  const w = opts.w ?? 12, d = opts.d ?? 10, h = opts.h ?? 5.6;
  const t = 0.28;
  const group = new THREE.Group();
  const lamps = [];
  const windows = [];

  // Procedural floor & baseboards
  const floorMat = new THREE.MeshToonMaterial({ gradientMap: grad, map: makeFloorTex(pal.floor, pal.floorStyle) });
  addBox(group, w, 0.24, d, pal.floor, 0, -0.12, 0, { cast: false, mat: floorMat });
  addBox(group, w, 0.30, 0.16, pal.trim, 0, 0.15, -d / 2 + 0.08);
  addBox(group, 0.16, 0.30, d, pal.trim, -w / 2 + 0.08, 0.15, 0);
  addBox(group, 0.16, 0.30, d, pal.trim, w / 2 - 0.08, 0.15, 0);

  // Back, left, right walls + architectural pilasters + ceiling
  addBox(group, w + t * 2, h, t, pal.wall, 0, h / 2, -d / 2 - t / 2);
  addBox(group, t, h, d, pal.wall, -w / 2 - t / 2, h / 2, 0);
  addBox(group, t, h, d, pal.wall, w / 2 + t / 2, h / 2, 0);
  for (const px of [-w * 0.44, w * 0.44]) addBox(group, 0.36, h, 0.32, pal.trim, px, h / 2, -d / 2 + 0.12);
  if (opts.ceiling !== false) addBox(group, w + t * 2, t, d, pal.ceiling, 0, h + t / 2, 0, { cast: false });

  // Horizontal glowing architectural accent strip
  const stripMat = new THREE.MeshBasicMaterial({ color: pal.accent });
  addBox(group, w * 0.92, 0.07, 0.06, pal.accent, 0, h * 0.87, -d / 2 + 0.06, { cast: false, ndSkip: true, mat: stripMat });

  // Crown molding & wainscoting dado rails along side walls for studio architectural depth
  addBox(group, w, 0.18, 0.16, pal.trim, 0, h - 0.09, -d / 2 + 0.08, { cast: false });
  for (const sx of [-1, 1]) {
    const wx = sx * (w / 2 - 0.06);
    addBox(group, 0.14, 0.16, d, pal.trim, wx, h - 0.08, 0, { cast: false });
    addBox(group, 0.10, 0.12, d, pal.trim, wx, 1.35, 0, { cast: false });
  }
  // Framed exterior side windows (ndSkip: true) on daylight/modern indoor rooms
  const hasSideWindows = opts.sideWindows ?? (preset === 'office' || preset === 'kitchen' || preset === 'classroom' || preset === 'hospital' || preset === 'library' || preset === 'lab');
  if (hasSideWindows) {
    const winGlow = preset === 'hospital' || preset === 'lab' ? '#cfefff' : '#fff0c8';
    for (const sx of [-1, 1]) {
      const wx = sx * (w / 2 - 0.04);
      addBox(group, 0.12, 1.95, 2.55, pal.trim, wx, h * 0.56, -d * 0.08, { cast: false });
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(2.26, 1.66), new THREE.MeshBasicMaterial({ color: winGlow, side: THREE.DoubleSide }));
      pane.position.set(wx - sx * 0.08, h * 0.56, -d * 0.08);
      pane.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
      pane.userData.ndSkip = true;
      group.add(pane);
      windows.push(pane);
      // Window mullions (crossbars)
      addBox(group, 0.08, 1.72, 0.07, pal.trim, wx - sx * 0.09, h * 0.56, -d * 0.08, { cast: false });
      addBox(group, 0.08, 0.07, 2.32, pal.trim, wx - sx * 0.09, h * 0.56, -d * 0.08, { cast: false });
    }
  }
  // Non-blocking perimeter set dressing (corner potted plants + flat center floor rug on warm rooms)
  if (opts.furnished !== false) {
    if (preset === 'office' || preset === 'library' || preset === 'courtroom' || preset === 'classroom') {
      const rugCol = preset === 'courtroom' ? '#8c2d34' : (preset === 'library' ? '#7a3b42' : '#4a6b8c');
      addBox(group, w * 0.48, 0.025, d * 0.44, rugCol, 0, 0.015, -d * 0.05, { cast: false });
      addBox(group, w * 0.44, 0.03, d * 0.40, pal.accent, 0, 0.018, -d * 0.05, { cast: false });
      addBox(group, w * 0.40, 0.034, d * 0.36, rugCol, 0, 0.021, -d * 0.05, { cast: false });
    }
    if (preset !== 'dungeon' && preset !== 'vault' && preset !== 'spaceship') {
      // Corner potted plant kept well clear of center acting corridor
      const pg = new THREE.Group();
      pg.position.set(-w * 0.40, 0, -d * 0.38);
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.20, 0.48, 10), toon('#b85c38'));
      pot.position.y = 0.24; pg.add(pot);
      for (const [dx, dy, dz, r] of [[0, 0.68, 0, 0.32], [-0.20, 0.56, 0.14, 0.22], [0.22, 0.58, -0.10, 0.24]]) {
        const lf = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), toon('#3e854d'));
        lf.position.set(dx, dy, dz); pg.add(lf);
      }
      group.add(pg);
    }
  }

  // Clean bright ceiling light panels
  const lampCount = opts.lamps ?? 2;
  for (let i = 0; i < lampCount; i++) {
    const lg = new THREE.Group();
    const lx = lampCount === 1 ? 0 : -w * 0.25 + (i / (lampCount - 1)) * (w * 0.50);
    lg.position.set(lx, h - 0.06, -d * 0.06);
    addBox(lg, 2.2, 0.10, 0.55, pal.trim, 0, 0, 0, { cast: false });
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.96, 0.38), new THREE.MeshBasicMaterial({ color: pal.lampCol }));
    panel.rotation.x = Math.PI / 2;
    panel.position.y = -0.06;
    panel.userData.ndSkip = true;
    lg.add(panel);
    group.add(lg);
    lamps.push({ group: lg, bulb: panel });
  }

  // Preset-specific signature back-wall set dressing (text-free so zero text collisions!)
  let mainScr = null, normTex = null, alertTex = null;
  const showScreen = opts.telemetryWall ?? (preset === 'missionControl' || preset === 'lab' || preset === 'hospital' || preset === 'newsStudio' || preset === 'spaceship');
  if (showScreen) {
    normTex = makeScreenTex(preset, false);
    alertTex = makeScreenTex('missionControl', true);
    const frame = addBox(group, w * 0.78, h * 0.48, 0.16, '#1d2738', 0, h * 0.56, -d / 2 + 0.10);
    mainScr = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.74, h * 0.43), new THREE.MeshBasicMaterial({ map: normTex }));
    mainScr.position.set(0, h * 0.56, -d / 2 + 0.20);
    mainScr.userData.ndSkip = true;
    group.add(mainScr);
  } else if (preset === 'classroom') {
    // Classic green chalkboard with chalk tray
    addBox(group, w * 0.68, h * 0.42, 0.12, '#8c5e35', 0, h * 0.54, -d / 2 + 0.10);
    addBox(group, w * 0.64, h * 0.37, 0.14, '#244f38', 0, h * 0.54, -d / 2 + 0.12, { cast: false });
    addBox(group, w * 0.66, 0.10, 0.24, '#8c5e35', 0, h * 0.33, -d / 2 + 0.18);
  } else if (preset === 'library') {
    // Tall colorful bookshelves flanking back wall
    const bCols = ['#b83b3b', '#3b6ea5', '#d9a441', '#4c8055', '#78488a'];
    for (const bx of [-3.2, 0, 3.2]) {
      addBox(group, 2.6, 4.2, 0.48, '#54321c', bx, 2.1, -d / 2 + 0.28);
      for (let row = 0; row < 4; row++) {
        const y = 0.75 + row * 0.92;
        addBox(group, 2.45, 0.08, 0.46, '#3d2211', bx, y - 0.32, -d / 2 + 0.30);
        for (let k = -3; k <= 3; k++) {
          addBox(group, 0.24, 0.52 + ((k + row) % 2) * 0.12, 0.34, bCols[(Math.abs(k) + row) % bCols.length], bx + k * 0.31, y, -d / 2 + 0.36, { cast: false });
        }
      }
    }
  } else if (preset === 'vault') {
    // Giant circular bank-vault steel door + spoked wheel
    const vg = new THREE.Group(); vg.position.set(0, 2.55, -d / 2 + 0.22);
    const door = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 2.05, 0.28, 24), toon('#8a96a6'));
    door.rotation.x = Math.PI / 2; vg.add(door);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.14, 10, 24), toon('#39424f'));
    vg.add(rim);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.08, 8, 16), toon('#ffd166'));
    wheel.position.z = 0.24; vg.add(wheel);
    for (let i = 0; i < 4; i++) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.32, 8), toon('#ffd166'));
      sp.position.z = 0.24; sp.rotation.z = (i / 4) * Math.PI; vg.add(sp);
    }
    group.add(vg);
  }

  group.setAlert = (on) => {
    stripMat.color.set(on ? '#ff3b30' : pal.accent);
    if (mainScr) mainScr.material.map = on ? alertTex : normTex;
  };
  group.group = group; group.lamps = lamps; group.windows = windows;
  return group;
}
