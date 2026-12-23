// Studio-Grade Inked 3D Prop Kit + Contact Grounding (snapToGround) + Prop Animations (propAnim).
import * as THREE from './lib/three.module.js';
import { M, clamp } from './motion.js';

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

// ---------- Contact Grounding & Prop Animation ----------
export function snapToGround(obj, groundY = 0) {
  obj.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(obj);
  if (isFinite(box.min.y)) {
    obj.position.y += groundY - box.min.y;
    obj.updateMatrixWorld(true);
  }
  return obj;
}

export function propAnim(obj, f, spec = {}) {
  if (!obj || !spec.type) return;
  const t = f / 30;
  const { type, f0 = 0, speed = 1.5, amp = 0.14, dur = 16, axis = 'y' } = spec;
  if (type === 'spin') {
    const tgt = obj.userData.spinner || obj;
    tgt.rotation[axis] = t * speed;
  } else if (type === 'bob') {
    if (obj.userData.baseY === undefined) obj.userData.baseY = obj.position.y;
    obj.position.y = obj.userData.baseY + Math.sin(t * speed * 2) * amp;
  } else if (type === 'hingeOpen') {
    const lid = obj.userData.lid || obj;
    const u = M.back(clamp((f - f0) / Math.max(1, dur)), 1.4);
    lid.rotation.x = -(spec.angle ?? 1.45) * (f >= f0 ? u : 0);
  } else if (type === 'blinkLED') {
    const leds = obj.userData.leds || [];
    leds.forEach((led, i) => {
      const on = Math.sin(t * speed * 5 + i * 1.7) > 0;
      led.material.color.set(on ? (led.userData.onCol || '#ff4d4d') : '#2b1d24');
    });
  } else if (type === 'steam') {
    const puffs = obj.userData.steamPuffs || [];
    puffs.forEach((p, i) => {
      const ph = ((t * 0.7 + i / Math.max(1, puffs.length)) % 1);
      p.position.y = p.userData.baseY + ph * 0.45;
      p.position.x = Math.sin(ph * 5 + i) * 0.05;
      p.scale.setScalar(0.5 + ph * 0.9);
      p.material.opacity = Math.sin(ph * Math.PI) * 0.55;
    });
  } else if (type === 'impactWobble') {
    const d = (f - f0) / 30;
    if (d < 0 || d > 0.65) {
      obj.scale.set(1, 1, 1);
    } else {
      const sy = 1 + amp * Math.exp(-7 * d) * Math.sin(d * 26);
      const sx = 1 / Math.sqrt(Math.max(0.65, sy));
      obj.scale.set(sx, sy, sx);
    }
  }
}

// ---------- Canvas Texture Builders (Rich Detail, Zero Background Text) ----------
function makeScreenTex(accent = '#4cc9f0', mode = 'orbit') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0e1b2c'; ctx.fillRect(0, 0, 256, 160);
  ctx.strokeStyle = 'rgba(100,200,255,0.18)'; ctx.lineWidth = 2;
  for (let x = 0; x <= 256; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 160); ctx.stroke(); }
  for (let y = 0; y <= 160; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
  if (mode === 'orbit') {
    ctx.strokeStyle = accent; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(16, 128); ctx.quadraticCurveTo(120, 24, 232, 62); ctx.stroke();
    ctx.fillStyle = '#ff6b4a'; ctx.beginPath(); ctx.arc(214, 96, 26, 0, Math.PI * 2); ctx.fill();
  } else if (mode === 'bars') {
    const cols = ['#4cc9f0', '#06d6a0', '#ffd166', '#f4a261', '#ff595e'];
    for (let i = 0; i < 6; i++) {
      const h = 36 + ((i * 29) % 88);
      ctx.fillStyle = cols[i % cols.length];
      ctx.fillRect(22 + i * 36, 140 - h, 24, h);
    }
  } else {
    ctx.strokeStyle = accent; ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = 12; x <= 244; x += 8) {
      const y = 80 + Math.sin(x * 0.08) * 32 + Math.cos(x * 0.21) * 12;
      if (x === 12) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGoldFoilTex(base = '#f0be4a') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base; ctx.fillRect(0, 0, 256, 256);
  // Crinkled MLI foil facets
  let s = 17; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < 95; i++) {
    const x = rnd() * 256, y = rnd() * 256, r = 14 + rnd() * 26;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,244,185,0.34)' : (i % 3 === 1 ? 'rgba(184,116,22,0.28)' : 'rgba(255,210,80,0.22)');
    ctx.beginPath();
    ctx.moveTo(x, y - r * 0.6); ctx.lineTo(x + r * 0.7, y + r * 0.2); ctx.lineTo(x - r * 0.4, y + r * 0.7); ctx.closePath(); ctx.fill();
  }
  // Panel seam lines & rivets
  ctx.strokeStyle = 'rgba(72,42,10,0.55)'; ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 240, 240);
  ctx.beginPath(); ctx.moveTo(128, 8); ctx.lineTo(128, 248); ctx.moveTo(8, 128); ctx.lineTo(248, 128); ctx.stroke();
  ctx.fillStyle = '#5c3c12';
  for (const px of [24, 114, 142, 232]) for (const py of [24, 114, 142, 232]) { ctx.beginPath(); ctx.arc(px, py, 3.5, 0, Math.PI * 2); ctx.fill(); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------- Tech & Lab 3D Props ----------
export function makeConsole3D({ body = '#4a5a70', screen = '#4cc9f0', alert = false } = {}) {
  const g = new THREE.Group();
  // Main flight-director workstation desk
  addM(g, new THREE.BoxGeometry(2.3, 0.88, 0.98), toon(body), 0, 0.44, 0);
  addM(g, new THREE.BoxGeometry(2.38, 0.12, 1.08), toon('#6e829c'), 0, 0.92, 0.04);
  // Sloped illuminated keyboard deck
  const deck = addM(g, new THREE.BoxGeometry(2.1, 0.1, 0.44), toon('#2a3545'), 0, 1.0, 0.28);
  deck.rotation.x = 0.22;
  // Triple curved monitors with live canvas graphics (text-free!)
  const modes = ['bars', 'orbit', 'wave'];
  [-0.74, 0, 0.74].forEach((sx, idx) => {
    const mg = new THREE.Group();
    mg.position.set(sx, 1.38, idx === 1 ? -0.18 : -0.10);
    mg.rotation.y = idx === 0 ? 0.24 : (idx === 2 ? -0.24 : 0);
    addM(mg, new THREE.BoxGeometry(0.72, 0.56, 0.22), toon('#2e3c4f'), 0, 0, 0);
    addM(mg, new THREE.CylinderGeometry(0.06, 0.09, 0.22, 8), toon('#253040'), 0, -0.34, -0.02);
    const scrTex = makeScreenTex(alert ? '#ff595e' : screen, modes[idx]);
    addM(mg, new THREE.PlaneGeometry(0.62, 0.44), new THREE.MeshBasicMaterial({ map: scrTex }), 0, 0, 0.12, { cast: false, ndSkip: true });
    g.add(mg);
  });
  // Status LEDs along keyboard deck
  const leds = [];
  const cols = ['#ff595e', '#ffd166', '#06d6a0', '#4cc9f0'];
  for (let i = 0; i < 8; i++) {
    const led = addM(g, new THREE.SphereGeometry(0.036, 8, 6), new THREE.MeshBasicMaterial({ color: cols[i % cols.length] }), -0.84 + i * 0.24, 1.05, 0.42, { cast: false, ndSkip: true });
    led.userData.onCol = cols[i % cols.length];
    leds.push(led);
  }
  g.userData.leds = leds;
  return g;
}

export function makeRadarDish3D({ color = '#d6dde6', accent = '#e0533c' } = {}) {
  const g = new THREE.Group();
  addM(g, new THREE.CylinderGeometry(0.42, 0.58, 1.1, 10), toon('#566578'), 0, 0.55, 0);
  const spinner = new THREE.Group();
  spinner.position.set(0, 1.25, 0);
  const dish = addM(spinner, new THREE.SphereGeometry(0.95, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), toon(color), 0, 0.35, 0);
  dish.rotation.x = Math.PI * 0.72;
  addM(spinner, new THREE.CylinderGeometry(0.05, 0.05, 0.7, 6), toon('#334052'), 0, 0.55, 0.35);
  addM(spinner, new THREE.SphereGeometry(0.11, 10, 8), toon(accent), 0, 0.82, 0.55);
  g.add(spinner);
  g.userData.spinner = spinner;
  return g;
}

export function makeServerRack3D({ body = '#2a3342' } = {}) {
  const g = new THREE.Group();
  addM(g, new THREE.BoxGeometry(0.95, 2.4, 0.78), toon(body), 0, 1.2, 0);
  const leds = [];
  for (let row = 0; row < 6; row++) {
    const y = 0.4 + row * 0.34;
    addM(g, new THREE.BoxGeometry(0.82, 0.24, 0.04), toon('#3d4c63'), 0, y, 0.39, { cast: false });
    const led = addM(g, new THREE.SphereGeometry(0.032, 6, 6), new THREE.MeshBasicMaterial({ color: row % 2 ? '#06d6a0' : '#ff595e' }), 0.28, y, 0.43, { cast: false, ndSkip: true });
    led.userData.onCol = row % 2 ? '#06d6a0' : '#ff595e';
    leds.push(led);
  }
  g.userData.leds = leds;
  return g;
}

export function makeEaselBoard3D({ boardColor = '#2d4f3e', frame = '#8a5a34' } = {}) {
  const g = new THREE.Group();
  for (const s of [-0.55, 0.55]) {
    const leg = addM(g, new THREE.BoxGeometry(0.08, 2.1, 0.08), toon(frame), s, 1.0, 0);
    leg.rotation.z = s * 0.14;
  }
  const backLeg = addM(g, new THREE.BoxGeometry(0.08, 2.0, 0.08), toon(frame), 0, 0.95, -0.42);
  backLeg.rotation.x = 0.32;
  addM(g, new THREE.BoxGeometry(1.55, 1.05, 0.09), toon(frame), 0, 1.45, 0.06);
  addM(g, new THREE.BoxGeometry(1.38, 0.88, 0.1), toon(boardColor), 0, 1.45, 0.07);
  return g;
}

export function makeDeskChairSet3D({ wood = '#9c663b', chair = '#3b5978' } = {}) {
  const g = new THREE.Group();
  addM(g, new THREE.BoxGeometry(2.0, 0.12, 1.0), toon(wood), 0, 0.82, 0);
  for (const [lx, lz] of [[-0.88, -0.4], [0.88, -0.4], [-0.88, 0.4], [0.88, 0.4]]) {
    addM(g, new THREE.BoxGeometry(0.1, 0.8, 0.1), toon('#6e4526'), lx, 0.4, lz);
  }
  const cg = new THREE.Group();
  cg.position.set(0, 0, 0.72);
  addM(cg, new THREE.CylinderGeometry(0.05, 0.05, 0.46, 8), toon('#3b424d'), 0, 0.25, 0);
  addM(cg, new THREE.CylinderGeometry(0.32, 0.34, 0.06, 10), toon('#3b424d'), 0, 0.04, 0);
  addM(cg, new THREE.BoxGeometry(0.56, 0.1, 0.54), toon(chair), 0, 0.5, 0);
  addM(cg, new THREE.BoxGeometry(0.56, 0.62, 0.1), toon(chair), 0, 0.84, 0.24);
  g.add(cg);
  return g;
}

export function makeCoffeeMug3D({ color = '#f5f1e6', steam = true } = {}) {
  const g = new THREE.Group();
  addM(g, new THREE.CylinderGeometry(0.11, 0.1, 0.22, 12), toon(color), 0, 0.11, 0);
  addM(g, new THREE.CylinderGeometry(0.095, 0.095, 0.02, 10), toon('#4a2c1a'), 0, 0.21, 0, { cast: false });
  const handle = addM(g, new THREE.TorusGeometry(0.065, 0.02, 8, 12), toon(color), 0.12, 0.11, 0);
  handle.rotation.y = Math.PI / 2;
  if (steam) {
    const puffs = [];
    for (let i = 0; i < 3; i++) {
      const puff = addM(g, new THREE.SphereGeometry(0.055, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.4 }), 0, 0.28, 0, { cast: false, ndSkip: true });
      puff.userData.baseY = 0.28;
      puffs.push(puff);
    }
    g.userData.steamPuffs = puffs;
  }
  return g;
}

export function makeStreetLamp3D({ pole = '#2d333d', glow = '#ffe399' } = {}) {
  const g = new THREE.Group();
  addM(g, new THREE.CylinderGeometry(0.07, 0.12, 3.8, 8), toon(pole), 0, 1.9, 0);
  addM(g, new THREE.BoxGeometry(0.75, 0.09, 0.09), toon(pole), 0.34, 3.72, 0);
  addM(g, new THREE.CylinderGeometry(0.18, 0.12, 0.34, 6), new THREE.MeshBasicMaterial({ color: glow }), 0.68, 3.5, 0, { cast: false, ndSkip: true });
  addM(g, new THREE.ConeGeometry(0.26, 0.16, 6), toon(pole), 0.68, 3.72, 0);
  addM(g, new THREE.ConeGeometry(1.4, 3.3, 14, 1, true), new THREE.MeshBasicMaterial({ color: glow, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide }), 0.68, 1.72, 0, { cast: false, ndSkip: true });
  return g;
}

export function makeTreasureChest3D({ wood = '#7d4c27', trim = '#e0b34c' } = {}) {
  const g = new THREE.Group();
  addM(g, new THREE.BoxGeometry(1.25, 0.56, 0.78), toon(wood), 0, 0.28, 0);
  addM(g, new THREE.BoxGeometry(1.28, 0.1, 0.82), toon(trim), 0, 0.52, 0);
  addM(g, new THREE.BoxGeometry(0.16, 0.18, 0.08), toon(trim), 0, 0.5, 0.42);
  const lid = new THREE.Group();
  lid.position.set(0, 0.56, -0.39);
  const dome = addM(lid, new THREE.CylinderGeometry(0.39, 0.39, 1.25, 12, 1, false, 0, Math.PI), toon(wood), 0, 0, 0.39);
  dome.rotation.z = Math.PI / 2;
  addM(lid, new THREE.BoxGeometry(1.28, 0.08, 0.8), toon(trim), 0, 0.02, 0.39);
  g.add(lid);
  g.userData.lid = lid;
  return g;
}

export function makeAlarmBeacon3D({ color = '#ff3b30' } = {}) {
  const g = new THREE.Group();
  addM(g, new THREE.CylinderGeometry(0.26, 0.30, 0.16, 12), toon('#333a45'), 0, 0.08, 0);
  const dome = addM(g, new THREE.CylinderGeometry(0.18, 0.22, 0.30, 12), new THREE.MeshBasicMaterial({ color }), 0, 0.30, 0, { ndSkip: true });
  const glow = addM(g, new THREE.SphereGeometry(0.46, 12, 8), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.28, depthWrite: false }), 0, 0.30, 0, { cast: false, ndSkip: true });
  dome.userData.onCol = color;
  g.userData.leds = [dome];
  g.userData.glow = glow;
  return g;
}

export function makePottedPlant3D({ pot = '#b85c38', leaf = '#4b8f48' } = {}) {
  const g = new THREE.Group();
  addM(g, new THREE.CylinderGeometry(0.28, 0.2, 0.42, 10), toon(pot), 0, 0.21, 0);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const lf = addM(g, new THREE.SphereGeometry(0.22, 8, 6), toon(leaf), Math.cos(a) * 0.16, 0.55 + (i % 2) * 0.12, Math.sin(a) * 0.16);
    lf.scale.set(0.8, 1.5, 0.6);
    lf.rotation.z = Math.cos(a) * 0.45;
  }
  return g;
}

export function makeBookStack3D() {
  const g = new THREE.Group();
  const cols = ['#b83b3b', '#3b6ea5', '#d9a441', '#4c8055'];
  for (let i = 0; i < 4; i++) {
    const bk = addM(g, new THREE.BoxGeometry(0.46 - i * 0.03, 0.09, 0.34), toon(cols[i]), (i % 2 ? 0.02 : -0.02), 0.045 + i * 0.092, 0);
    bk.rotation.y = (i - 1.5) * 0.14;
  }
  return g;
}

export function makeRocket3D({ body = '#f2f4f8', accent = '#d93829' } = {}) {
  const g = new THREE.Group();
  addM(g, new THREE.CylinderGeometry(0.46, 0.52, 2.4, 14), toon(body), 0, 1.45, 0);
  addM(g, new THREE.ConeGeometry(0.46, 0.95, 14), toon(accent), 0, 3.12, 0);
  addM(g, new THREE.CylinderGeometry(0.28, 0.38, 0.32, 12), toon('#3a434f'), 0, 0.16, 0);
  addM(g, new THREE.SphereGeometry(0.2, 12, 8), toon('#66d9ff'), 0, 1.95, 0.42);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const fin = addM(g, new THREE.BoxGeometry(0.1, 0.72, 0.46), toon(accent), Math.cos(a) * 0.55, 0.58, Math.sin(a) * 0.55);
    fin.rotation.y = -a + Math.PI / 2;
  }
  return g;
}

// ---------- FULL-EFFORT HERO SPACECRAFT (Octagonal Gold Foil Bus, Yoke Hinged Solar Wings, Tripod Dish, RCS, Engine Plume) ----------
export function makeSatellite3D({ foil = '#f0be4a', panel = '#1e57a8', cast = false } = {}) {
  const g = new THREE.Group();
  const foilMat = new THREE.MeshToonMaterial({ gradientMap: grad, map: makeGoldFoilTex(foil) });
  const metalMat = toon('#cfd7e3');
  const darkMetal = toon('#384354');

  // Octagonal faceted gold MLI bus + upper/lower structural collar rings
  addM(g, new THREE.CylinderGeometry(0.56, 0.60, 0.96, 8), foilMat, 0, 0.48, 0, { cast, receive: false });
  addM(g, new THREE.CylinderGeometry(0.62, 0.62, 0.08, 8), metalMat, 0, 0.95, 0, { cast, receive: false });
  addM(g, new THREE.CylinderGeometry(0.64, 0.64, 0.08, 8), darkMetal, 0, 0.02, 0, { cast, receive: false });

  // Instrument bay & star tracker camera on front face (+Z)
  addM(g, new THREE.BoxGeometry(0.36, 0.32, 0.18), darkMetal, 0, 0.48, 0.56, { cast, receive: false });
  const lens = addM(g, new THREE.CylinderGeometry(0.09, 0.11, 0.12, 12), toon('#5ce1e6'), 0, 0.48, 0.66, { cast, receive: false });
  lens.rotation.x = Math.PI / 2;
  // Magnetometer boom with welded tip sensor (child of boom group so it NEVER floats detached!)
  const boomG = new THREE.Group();
  boomG.position.set(-0.32, 0.28, 0.50);
  boomG.rotation.set(0.72, 0, 0.42);
  addM(boomG, new THREE.CylinderGeometry(0.024, 0.024, 0.72, 6), metalMat, 0, -0.36, 0, { cast, receive: false });
  addM(boomG, new THREE.SphereGeometry(0.075, 10, 8), toon('#ffd166'), 0, -0.74, 0, { cast, receive: false });
  g.add(boomG);

  // High-gain parabolic dish + tripod struts + brass feed horn
  const dishG = new THREE.Group();
  dishG.position.set(0, 1.02, 0);
  const dish = addM(dishG, new THREE.SphereGeometry(0.54, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.44), toon('#eef3f9'), 0, 0.26, 0, { cast, receive: false });
  dish.rotation.x = Math.PI * 0.88;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const strut = addM(dishG, new THREE.CylinderGeometry(0.018, 0.018, 0.42, 6), darkMetal, Math.cos(a) * 0.16, 0.26, Math.sin(a) * 0.16, { cast, receive: false });
    strut.rotation.z = Math.cos(a) * 0.42;
    strut.rotation.x = -Math.sin(a) * 0.42;
  }
  addM(dishG, new THREE.SphereGeometry(0.075, 10, 8), toon('#ffd166'), 0, 0.48, 0.06, { cast, receive: false });
  g.add(dishG);

  // Gridded 4-panel solar wings with silver busbars & articulated yoke hinges
  const sc = document.createElement('canvas'); sc.width = 512; sc.height = 160;
  const ctx = sc.getContext('2d');
  ctx.fillStyle = panel; ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#9fd4ff'; ctx.lineWidth = 3;
  for (let x = 0; x <= 512; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 160); ctx.stroke(); }
  for (let y = 0; y <= 160; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
  ctx.strokeStyle = '#e8eef5'; ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 504, 152);
  ctx.beginPath(); ctx.moveTo(256, 4); ctx.lineTo(256, 156); ctx.stroke();
  const stex = new THREE.CanvasTexture(sc); stex.colorSpace = THREE.SRGBColorSpace;
  const pMat = new THREE.MeshToonMaterial({ gradientMap: grad, map: stex });

  const makeWing = (side) => {
    const wg = new THREE.Group();
    wg.position.set(side * 0.56, 0.50, 0);
    // Support yoke bar
    const yoke = addM(wg, new THREE.CylinderGeometry(0.04, 0.04, 0.42, 8), metalMat, side * 0.18, 0, 0, { cast, receive: false });
    yoke.rotation.z = Math.PI / 2;
    // Inner & outer solar panel segments
    addM(wg, new THREE.BoxGeometry(1.75, 0.06, 0.72), pMat, side * 1.18, 0, 0, { cast, receive: false });
    addM(wg, new THREE.BoxGeometry(1.78, 0.08, 0.06), toon('#d8e2ee'), side * 1.18, 0, 0.36, { cast, receive: false });
    addM(wg, new THREE.BoxGeometry(1.78, 0.08, 0.06), toon('#d8e2ee'), side * 1.18, 0, -0.36, { cast, receive: false });
    return wg;
  };
  const leftWing = makeWing(-1);
  const rightWing = makeWing(1);
  g.add(leftWing, rightWing);
  g.userData.leftWing = leftWing;
  g.userData.rightWing = rightWing;

  // 4 corner RCS thruster quads
  for (const [rx, rz] of [[-0.5, 0.38], [0.5, 0.38], [-0.5, -0.38], [0.5, -0.38]]) {
    addM(g, new THREE.CylinderGeometry(0.04, 0.06, 0.12, 8), darkMetal, rx, 0.14, rz, { cast, receive: false });
  }

  // Ribbed main engine bell pointing cleanly downward (-Y) + nested fiery plume
  addM(g, new THREE.CylinderGeometry(0.18, 0.32, 0.30, 14), darkMetal, 0, -0.14, 0, { cast, receive: false });
  addM(g, new THREE.TorusGeometry(0.28, 0.025, 6, 14), metalMat, 0, -0.26, 0, { cast, receive: false }).rotation.x = Math.PI / 2;
  // Seamless 3-layer glowing rocket plume welded flush inside engine bell lip
  const plume = new THREE.Group();
  plume.position.set(0, -0.24, 0);
  const sheathFl = addM(plume, new THREE.ConeGeometry(0.36, 1.65, 14), new THREE.MeshBasicMaterial({ color: '#ff521c', transparent: true, opacity: 0.42, depthWrite: false }), 0, -0.82, 0, { cast: false, ndSkip: true });
  sheathFl.rotation.x = Math.PI;
  const midFl = addM(plume, new THREE.ConeGeometry(0.26, 1.25, 14), new THREE.MeshBasicMaterial({ color: '#ff9e2c', transparent: true, opacity: 0.82, depthWrite: false }), 0, -0.62, 0, { cast: false, ndSkip: true });
  midFl.rotation.x = Math.PI;
  const coreFl = addM(plume, new THREE.ConeGeometry(0.15, 0.78, 12), new THREE.MeshBasicMaterial({ color: '#fff8c9', transparent: true, opacity: 0.96, depthWrite: false }), 0, -0.38, 0, { cast: false, ndSkip: true });
  coreFl.rotation.x = Math.PI;
  plume.visible = false;
  g.add(plume);
  g.userData.plume = plume;

  return g;
}

// ---------- FULL-EFFORT PROCEDURAL PLANET (Painted Mars/Earth + Polar Ice Cap + Atmospheric Limb Glow) ----------
export function makePlanet3D({ type = 'mars', radius = 5.6 } = {}) {
  const g = new THREE.Group();
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d');
  if (type === 'mars') {
    const gr = ctx.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0.0, '#f2e8dc'); // North polar cap
    gr.addColorStop(0.09, '#d8663a');
    gr.addColorStop(0.35, '#c94c2c');
    gr.addColorStop(0.65, '#b83f24');
    gr.addColorStop(0.91, '#d6693e');
    gr.addColorStop(1.0, '#efe2d3'); // South polar cap
    ctx.fillStyle = gr; ctx.fillRect(0, 0, 1024, 512);
    // Painted dark basaltic plains (Syrtis Major / Valles Marineris scar)
    let s = 91; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    for (let i = 0; i < 28; i++) {
      const x = rnd() * 1024, y = 70 + rnd() * 370, rx = 35 + rnd() * 110, ry = 18 + rnd() * 48;
      ctx.fillStyle = i % 2 ? 'rgba(138,42,20,0.34)' : 'rgba(232,126,72,0.26)';
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, (rnd() - 0.5) * 0.5, 0, Math.PI * 2); ctx.fill();
    }
    // Valles Marineris canyon slash
    ctx.strokeStyle = 'rgba(112,30,16,0.65)'; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(310, 260); ctx.quadraticCurveTo(460, 232, 620, 274); ctx.stroke();
    // Crisp crater rings
    for (let i = 0; i < 22; i++) {
      const x = rnd() * 1024, y = 75 + rnd() * 360, r = 10 + rnd() * 30;
      ctx.fillStyle = 'rgba(148,48,26,0.32)';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,172,115,0.35)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, r, -2.4, -0.6); ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sphere = addM(g, new THREE.SphereGeometry(radius, 36, 24), new THREE.MeshToonMaterial({ gradientMap: grad, map: tex }), 0, 0, 0, { cast: false, receive: false });
  // Multi-layer glowing atmospheric limb halo
  addM(g, new THREE.SphereGeometry(radius * 1.06, 28, 18), new THREE.MeshBasicMaterial({ color: '#ff8a54', transparent: true, opacity: 0.26, side: THREE.BackSide, depthWrite: false }), 0, 0, 0, { cast: false, ndSkip: true });
  addM(g, new THREE.SphereGeometry(radius * 1.13, 24, 16), new THREE.MeshBasicMaterial({ color: '#ff5226', transparent: true, opacity: 0.12, side: THREE.BackSide, depthWrite: false }), 0, 0, 0, { cast: false, ndSkip: true });
  g.userData.sphere = sphere;
  return g;
}

// ---------- FULL-EFFORT STYLIZED CARTOON CAR (Sloped Hood, Windshield, Headlights, Hubcap Wheels, Exhaust) ----------
export function makeCar3D({ body = '#e63946', cabin = '#f4f7fb', stripe = '#ffd166' } = {}) {
  const g = new THREE.Group();
  // Lower contoured body + nose hood + trunk
  addM(g, new THREE.BoxGeometry(1.48, 0.42, 2.55), toon(body), 0, 0.44, 0);
  addM(g, new THREE.BoxGeometry(1.42, 0.18, 0.95), toon(body), 0, 0.68, -0.78);
  // Racing stripe down center
  addM(g, new THREE.BoxGeometry(0.26, 0.04, 2.58), toon(stripe), 0, 0.66, 0, { cast: false });
  // Angled cabin + tinted windshield & rear glass
  addM(g, new THREE.BoxGeometry(1.24, 0.46, 1.18), toon(cabin), 0, 0.88, 0.12);
  const wind = addM(g, new THREE.BoxGeometry(1.14, 0.38, 0.08), new THREE.MeshBasicMaterial({ color: '#8ad8ff' }), 0, 0.88, -0.49, { cast: false });
  wind.rotation.x = 0.28;
  const rearG = addM(g, new THREE.BoxGeometry(1.14, 0.34, 0.08), new THREE.MeshBasicMaterial({ color: '#78c6f2' }), 0, 0.88, 0.72, { cast: false });
  rearG.rotation.x = -0.22;
  // Chrome bumpers + front grille
  addM(g, new THREE.BoxGeometry(1.56, 0.12, 0.14), toon('#dce3ec'), 0, 0.30, -1.30);
  addM(g, new THREE.BoxGeometry(1.56, 0.12, 0.14), toon('#dce3ec'), 0, 0.30, 1.30);
  addM(g, new THREE.BoxGeometry(0.72, 0.18, 0.06), toon('#2a303a'), 0, 0.44, -1.28);
  // Glowing headlights (front -Z) & red tail-lights (rear +Z)
  for (const sx of [-0.52, 0.52]) {
    addM(g, new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12), new THREE.MeshBasicMaterial({ color: '#fff3a8' }), sx, 0.48, -1.28, { cast: false, ndSkip: true }).rotation.x = Math.PI / 2;
    addM(g, new THREE.BoxGeometry(0.28, 0.14, 0.08), new THREE.MeshBasicMaterial({ color: '#ff3b30' }), sx, 0.50, 1.28, { cast: false, ndSkip: true });
    // Side mirrors
    addM(g, new THREE.BoxGeometry(0.16, 0.10, 0.12), toon(body), sx * 1.48, 0.78, -0.35);
  }
  // 4 spinning wheels with silver hubcaps
  const wheels = [];
  for (const [wx, wz] of [[-0.78, -0.78], [0.78, -0.78], [-0.78, 0.78], [0.78, 0.78]]) {
    const wg = new THREE.Group();
    wg.position.set(wx, 0.28, wz);
    addM(wg, new THREE.CylinderGeometry(0.28, 0.28, 0.20, 14), toon('#1f242c'), 0, 0, 0).rotation.z = Math.PI / 2;
    addM(wg, new THREE.CylinderGeometry(0.15, 0.15, 0.22, 10), toon('#dce3ec'), 0, 0, 0, { cast: false }).rotation.z = Math.PI / 2;
    g.add(wg);
    wheels.push(wg);
  }
  g.userData.wheels = wheels;
  return g;
}

// ---------- 3D HIGHWAY SIGN ----------
export function makeHighwaySign3D(label, { bg = '#1e7a46', fg = '#ffffff', postH = 2.1, width = 1.65, height = 0.72 } = {}) {
  const g = new THREE.Group();
  for (const sx of [-width * 0.34, width * 0.34]) {
    addM(g, new THREE.CylinderGeometry(0.045, 0.055, postH, 8), toon('#9aa6b5'), sx, postH / 2, 0);
  }
  addM(g, new THREE.BoxGeometry(width + 0.08, height + 0.08, 0.08), toon('#26303d'), 0, postH + height * 0.35, 0);
  const c = document.createElement('canvas'); c.width = 512; c.height = 224;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 224);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 14; ctx.strokeRect(14, 14, 484, 196);
  ctx.font = '900 108px DejaVu Sans, Arial Black, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = fg; ctx.fillText(label, 256, 118);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  addM(g, new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: tex }), 0, postH + height * 0.35, 0.05, { cast: false, ndSkip: true });
  return g;
}

// ---------- FULL-EFFORT 3D UNIT BALANCE SCALE (Replaces Ugly Floating Cutaway Box!) ----------
export function makeBalanceScale3D({ leftCol = '#f4a261', rightCol = '#4cc9f0' } = {}) {
  const g = new THREE.Group();
  // Pedestal base & central fulcrum column
  addM(g, new THREE.CylinderGeometry(0.95, 1.15, 0.24, 16), toon('#3b4c63'), 0, 0.12, 0);
  addM(g, new THREE.CylinderGeometry(0.14, 0.22, 2.35, 12), toon('#788ca6'), 0, 1.35, 0);
  addM(g, new THREE.SphereGeometry(0.22, 12, 10), toon('#ffd166'), 0, 2.55, 0);

  // Tipping balance beam pivot
  const beam = new THREE.Group();
  beam.position.set(0, 2.55, 0);
  addM(beam, new THREE.BoxGeometry(3.4, 0.14, 0.18), toon('#dce3ec'), 0, 0, 0);
  const makePan = (side, col) => {
    const pg = new THREE.Group();
    pg.position.set(side * 1.48, 0, 0);
    // Suspension rods
    for (const dx of [-0.28, 0.28]) {
      const rod = addM(pg, new THREE.CylinderGeometry(0.02, 0.02, 0.85, 6), toon('#aeb6bf'), dx * 0.5, -0.42, 0);
      rod.rotation.z = dx > 0 ? 0.28 : -0.28;
    }
    addM(pg, new THREE.CylinderGeometry(0.58, 0.44, 0.10, 14), toon(col), 0, -0.84, 0);
    return pg;
  };
  const leftPan = makePan(-1, leftCol);
  const rightPan = makePan(1, rightCol);
  beam.add(leftPan, rightPan);
  g.add(beam);
  g.userData.beam = beam;
  g.userData.leftPan = leftPan;
  g.userData.rightPan = rightPan;
  return g;
}

export function makeArchway3D({ stone = '#cfc4b0' } = {}) {
  const g = new THREE.Group();
  for (const s of [-1.45, 1.45]) {
    addM(g, new THREE.BoxGeometry(0.65, 3.2, 0.65), toon(stone), s, 1.6, 0);
    addM(g, new THREE.BoxGeometry(0.82, 0.24, 0.82), toon(stone), s, 3.25, 0);
  }
  addM(g, new THREE.BoxGeometry(3.85, 0.62, 0.76), toon(stone), 0, 3.65, 0);
  return g;
}

// ---------- 4-SIDED LABELED 3D UNIT BLOCK (Never Turns Blank When Spinning!) ----------
export function makeUnitBlock3D(label, { size = 1.0, color = '#f4a261', fg = '#1e1626', cast = false } = {}) {
  const g = new THREE.Group();
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = color; ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#241726'; ctx.lineWidth = 14; ctx.strokeRect(10, 10, 236, 236);
  ctx.font = '900 112px DejaVu Sans, Arial Black, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = fg; ctx.fillText(label, 128, 134);
  const faceTex = new THREE.CanvasTexture(c); faceTex.colorSpace = THREE.SRGBColorSpace;
  const faceMat = new THREE.MeshToonMaterial({ gradientMap: grad, map: faceTex });
  const capMat = toon(color);
  // Apply labeled texture to ALL 4 vertical faces (+X, -X, +Z, -Z) so spinning cubes never go blank!
  const mats = [faceMat, faceMat, capMat, capMat, faceMat, faceMat];
  const cube = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), mats);
  cube.castShadow = cast; cube.receiveShadow = false;
  g.add(cube);
  return g;
}

// ---------- LAYERED RE-ENTRY PLASMA BOW-SHOCK (Soft Translucent Arc + Fiery Streaks, Never a Flat Disc) ----------
export function makePlasmaBowShock3D({ radius = 1.35 } = {}) {
  const g = new THREE.Group();
  const layers = [
    { r: radius * 1.18, col: '#ff4214', op: 0.22 },
    { r: radius * 1.02, col: '#ff8a24', op: 0.34 },
    { r: radius * 0.86, col: '#fff1a8', op: 0.44 },
  ];
  for (const ly of layers) {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(ly.r, 0.14, 10, 24, Math.PI * 1.15),
      new THREE.MeshBasicMaterial({ color: ly.col, transparent: true, opacity: ly.op, depthWrite: false }),
    );
    arc.rotation.z = Math.PI * 0.92;
    arc.userData.ndSkip = true;
    g.add(arc);
  }
  for (let i = -2; i <= 2; i++) {
    const streak = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 1.5 + Math.abs(i) * 0.25, 6),
      new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffd166' : '#ff6b2b', transparent: true, opacity: 0.48, depthWrite: false }),
    );
    streak.position.set(i * 0.36, 0.95, -0.2);
    streak.rotation.z = -i * 0.16;
    streak.userData.ndSkip = true;
    g.add(streak);
  }
  return g;
}

// ---------- Filipino Visual Set Pack: 3D Hero Props ----------

/**
 * Studio-Grade Philippine Jeepney 3D Hero Prop.
 * Oriented along +Z (front hood/grille) to -Z (open rear entry step).
 * Exposes jeep.userData.wheels, jeep.setSignboard(text, bg, fg), and jeep.setAlert(on).
 */
export function makeJeepney3D({
  body = '#d93829',
  stripe = '#ffd166',
  roof = '#e8edf2',
  routeText = '',
  alertMode = false,
  headlights = true,
} = {}) {
  const g = new THREE.Group();
  const bodyMat = toon(body);
  const stripeMat = toon(stripe);
  const roofMat = toon(roof);
  const chromeMat = toon('#d7dfe8');
  const darkMat = toon('#232933');
  const seatMat = toon('#7d262b');

  // Lower chassis & rear passenger cabin sides (open-air window cutouts)
  addM(g, new THREE.BoxGeometry(2.12, 0.24, 5.2), darkMat, 0, 0.44, 0);
  // Left & right lower cabin walls
  for (const sx of [-0.98, 0.98]) {
    addM(g, new THREE.BoxGeometry(0.16, 0.88, 3.55), bodyMat, sx, 0.98, -0.78);
    addM(g, new THREE.BoxGeometry(0.19, 0.16, 3.45), stripeMat, sx, 1.02, -0.78);
    addM(g, new THREE.BoxGeometry(0.18, 0.10, 3.45), chromeMat, sx, 0.72, -0.78);
    // Interior facing passenger benches
    addM(g, new THREE.BoxGeometry(0.42, 0.22, 3.25), seatMat, sx * 0.72, 0.88, -0.82);
    // Slim roof pillars flanking open-air windows
    for (const pz of [-2.42, -1.25, -0.1, 0.88]) {
      addM(g, new THREE.BoxGeometry(0.12, 0.92, 0.12), chromeMat, sx, 1.84, pz);
    }
  }
  // Cabin floor & rear entry step (-Z)
  addM(g, new THREE.BoxGeometry(1.9, 0.12, 3.55), toon('#4c5666'), 0, 0.56, -0.78);
  addM(g, new THREE.BoxGeometry(1.5, 0.10, 0.46), chromeMat, 0, 0.36, -2.72);
  addM(g, new THREE.BoxGeometry(0.12, 0.95, 0.12), chromeMat, -0.92, 1.05, -2.52);
  addM(g, new THREE.BoxGeometry(0.12, 0.95, 0.12), chromeMat, 0.92, 1.05, -2.52);

  // Classic protruding jeepney hood (+Z) & cab front cowl
  addM(g, new THREE.BoxGeometry(2.12, 0.92, 0.72), bodyMat, 0, 1.02, 1.24);
  addM(g, new THREE.BoxGeometry(1.76, 0.84, 1.48), bodyMat, 0, 0.96, 2.28);
  addM(g, new THREE.BoxGeometry(1.80, 0.14, 1.42), stripeMat, 0, 1.04, 2.28);
  // Front chrome grille with vertical slots + front bumper
  addM(g, new THREE.BoxGeometry(1.48, 0.62, 0.12), chromeMat, 0, 0.92, 3.04);
  for (let gx = -0.56; gx <= 0.56; gx += 0.18) {
    addM(g, new THREE.BoxGeometry(0.06, 0.46, 0.15), darkMat, gx, 0.92, 3.05, { cast: false });
  }
  addM(g, new THREE.BoxGeometry(2.18, 0.22, 0.24), chromeMat, 0, 0.50, 3.12);
  // Classic chrome hood ornament (stylized horse/wing crest)
  const orn = new THREE.Group();
  orn.position.set(0, 1.38, 2.84);
  addM(orn, new THREE.BoxGeometry(0.10, 0.22, 0.28), chromeMat, 0, 0.10, 0);
  addM(orn, new THREE.ConeGeometry(0.08, 0.26, 6), chromeMat, 0, 0.28, 0.08).rotation.x = 0.45;
  g.add(orn);

  // Side mirrors welded on front cab struts
  for (const sx of [-1, 1]) {
    addM(g, new THREE.CylinderGeometry(0.025, 0.025, 0.36, 6), chromeMat, sx * 1.18, 1.64, 1.22).rotation.z = Math.PI / 2;
    addM(g, new THREE.BoxGeometry(0.10, 0.28, 0.18), chromeMat, sx * 1.34, 1.66, 1.22);
  }

  // Windshield frame + tinted glass pane
  addM(g, new THREE.BoxGeometry(2.06, 0.86, 0.10), chromeMat, 0, 1.84, 1.46);
  addM(g, new THREE.PlaneGeometry(1.82, 0.66), new THREE.MeshBasicMaterial({ color: '#1b2b42', transparent: true, opacity: 0.72, side: THREE.DoubleSide }), 0, 1.84, 1.52, { cast: false, ndSkip: true });

  // Roof cap + roof rack with rails
  addM(g, new THREE.BoxGeometry(2.22, 0.18, 4.35), roofMat, 0, 2.34, -0.52);
  addM(g, new THREE.BoxGeometry(2.24, 0.10, 0.48), bodyMat, 0, 2.30, 1.62); // front sun visor
  for (const rx of [-0.92, 0.92]) {
    addM(g, new THREE.CylinderGeometry(0.035, 0.035, 3.8, 8), chromeMat, rx, 2.58, -0.62).rotation.x = Math.PI / 2;
    for (const rz of [-2.35, -0.62, 1.10]) {
      addM(g, new THREE.CylinderGeometry(0.03, 0.03, 0.18, 6), chromeMat, rx, 2.48, rz);
    }
  }
  for (const rz of [-2.35, 1.10]) {
    addM(g, new THREE.CylinderGeometry(0.035, 0.035, 1.86, 8), chromeMat, 0, 2.58, rz).rotation.z = Math.PI / 2;
  }

  // Twin round headlights + optional volumetric translucent light cones
  const lampMats = [];
  const coneMeshes = [];
  const headCol = alertMode ? '#ff4d4d' : '#fff5c8';
  for (const sx of [-0.74, 0.74]) {
    addM(g, new THREE.CylinderGeometry(0.20, 0.22, 0.14, 14), chromeMat, sx, 0.96, 3.04).rotation.x = Math.PI / 2;
    const lm = new THREE.MeshBasicMaterial({ color: headCol });
    lampMats.push(lm);
    addM(g, new THREE.CylinderGeometry(0.15, 0.15, 0.06, 14), lm, sx, 0.96, 3.10, { cast: false, ndSkip: true }).rotation.x = Math.PI / 2;
    if (headlights) {
      const cm = new THREE.MeshBasicMaterial({
        color: alertMode ? '#ff595e' : '#ffe8a3',
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const cone = addM(g, new THREE.ConeGeometry(0.85, 3.6, 16, 1, true), cm, sx, 0.84, 4.92, { cast: false, receive: false, ndSkip: true });
      cone.rotation.x = -Math.PI / 2 - 0.06;
      coneMeshes.push(cone);
    }
  }

  // Illuminated front windshield signboard (CanvasTexture, ndSkip: true)
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512; signCanvas.height = 128;
  const signTex = new THREE.CanvasTexture(signCanvas);
  signTex.colorSpace = THREE.SRGBColorSpace;
  const signMat = new THREE.MeshBasicMaterial({ map: signTex });
  addM(g, new THREE.BoxGeometry(1.28, 0.34, 0.08), darkMat, 0, 1.94, 1.56, { cast: false });
  addM(g, new THREE.PlaneGeometry(1.20, 0.28), signMat, 0, 1.94, 1.61, { cast: false, ndSkip: true });

  const setSignboard = (text = '', bg = '#1b263b', fg = '#fff8dc') => {
    const ctx = signCanvas.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 112);
    if (text) {
      ctx.fillStyle = fg;
      ctx.font = '900 54px "DejaVu Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(text).toUpperCase(), 256, 66, 468);
    }
    signTex.needsUpdate = true;
  };
  setSignboard(
    routeText,
    alertMode ? '#9e1919' : '#1b263b',
    alertMode ? '#fff2b2' : '#fff8dc',
  );

  // 4 spinning wheels with hubcaps
  const wheels = [];
  for (const [wx, wz] of [[-1.06, 2.08], [1.06, 2.08], [-1.06, -1.62], [1.06, -1.62]]) {
    const wg = new THREE.Group();
    wg.position.set(wx, 0.42, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 16), darkMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    wg.add(tire);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.31, 12), chromeMat);
    hub.rotation.z = Math.PI / 2;
    wg.add(hub);
    g.add(wg);
    wheels.push(wg);
  }

  g.userData.wheels = wheels;
  g.setSignboard = setSignboard;
  g.setAlert = (on) => {
    lampMats.forEach((m) => m.color.set(on ? '#ff4d4d' : '#fff5c8'));
    coneMeshes.forEach((c) => c.material.color.set(on ? '#ff595e' : '#ffe8a3'));
  };
  return g;
}

/**
 * Close-up 3D Jeepney Rearview Mirror Assembly with dangling sampaguita/rosary charm.
 * Exposes mirror.userData.charm and mirror.setReflection('empty' | 'eyes' | 'normal').
 */
export function makeRearviewMirror3D({ showPassengers = false, alertGlow = false } = {}) {
  const g = new THREE.Group();
  const chromeMat = toon('#cfd8e3');
  const frameMat = toon('#232933');

  // Chrome mounting bracket & stem at top
  addM(g, new THREE.BoxGeometry(0.42, 0.14, 0.22), chromeMat, 0, 0.72, -0.08);
  addM(g, new THREE.CylinderGeometry(0.055, 0.055, 0.44, 10), chromeMat, 0, 0.46, -0.06);
  addM(g, new THREE.SphereGeometry(0.09, 10, 8), chromeMat, 0, 0.24, -0.04);

  // Beveled mirror housing
  addM(g, new THREE.BoxGeometry(2.38, 0.82, 0.16), frameMat, 0, 0, 0);
  addM(g, new THREE.BoxGeometry(2.44, 0.88, 0.08), chromeMat, 0, 0, -0.05);

  // Mirror reflection CanvasTexture (ndSkip: true)
  const mc = document.createElement('canvas');
  mc.width = 512; mc.height = 176;
  const mTex = new THREE.CanvasTexture(mc);
  mTex.colorSpace = THREE.SRGBColorSpace;
  addM(g, new THREE.PlaneGeometry(2.20, 0.66), new THREE.MeshBasicMaterial({ map: mTex }), 0, 0, 0.09, { cast: false, ndSkip: true });

  const setReflection = (mode = 'empty') => {
    const ctx = mc.getContext('2d');
    if (mode === 'eyes') {
      ctx.fillStyle = '#0c0d16';
      ctx.fillRect(0, 0, 512, 176);
      // Subtle red-indigo rim haze
      const rg = ctx.createRadialGradient(256, 88, 12, 256, 88, 220);
      rg.addColorStop(0, 'rgba(180,30,45,0.32)');
      rg.addColorStop(1, 'rgba(10,12,24,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, 512, 176);
      // Driver silhouette brow + glowing eyes staring straight back
      ctx.fillStyle = '#191a26';
      ctx.beginPath(); ctx.ellipse(256, 120, 145, 76, 0, 0, Math.PI * 2); ctx.fill();
      for (const ex of [204, 308]) {
        ctx.fillStyle = '#ff9f1c';
        ctx.beginPath(); ctx.ellipse(ex, 84, 28, 13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff8c9';
        ctx.beginPath(); ctx.arc(ex, 84, 7, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      // Jeepney cabin perspective: night sky through rear exit + facing benches
      const bg = ctx.createLinearGradient(0, 0, 0, 176);
      bg.addColorStop(0, mode === 'normal' ? '#243554' : '#131b30');
      bg.addColorStop(1, mode === 'normal' ? '#3a4c6e' : '#1d2438');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 512, 176);
      // Rear doorway light
      ctx.fillStyle = mode === 'normal' ? '#2c4268' : '#0f1629';
      ctx.fillRect(184, 24, 144, 112);
      // Left & right empty padded benches receding in perspective
      ctx.fillStyle = mode === 'normal' ? '#8c3138' : '#4a222b';
      ctx.beginPath(); ctx.moveTo(16, 172); ctx.lineTo(182, 118); ctx.lineTo(182, 142); ctx.lineTo(68, 176); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(496, 172); ctx.lineTo(330, 118); ctx.lineTo(330, 142); ctx.lineTo(444, 176); ctx.closePath(); ctx.fill();
      // Overhead stainless grab rails
      ctx.strokeStyle = '#9fb2c9'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(72, 16); ctx.lineTo(192, 34); ctx.moveTo(440, 16); ctx.lineTo(320, 34); ctx.stroke();
      if (mode === 'normal') {
        // Seated passenger silhouettes
        ctx.fillStyle = '#1b2233';
        for (const [px, py, r] of [[105, 86, 22], [150, 96, 16], [406, 86, 22], [362, 96, 16]]) {
          ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(px, py + r * 1.75, r * 1.15, r * 1.2, 0, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    // Diagonal glass sheen highlight
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(42, 176); ctx.lineTo(126, 0); ctx.moveTo(96, 176); ctx.lineTo(168, 0); ctx.stroke();
    mTex.needsUpdate = true;
  };
  setReflection(alertGlow ? 'eyes' : (showPassengers ? 'normal' : 'empty'));

  // Dangling stylized sampaguita / rosary charm (swayable child group)
  const charm = new THREE.Group();
  charm.position.set(0, -0.40, 0.04);
  addM(charm, new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6), toon('#d9e2ec'), 0, -0.17, 0);
  // Sampaguita white flower beads
  const beadCols = ['#fffdf7', '#fff4d6', '#fffdf7', '#5cb85c', '#fffdf7'];
  for (let i = 0; i < beadCols.length; i++) {
    addM(charm, new THREE.SphereGeometry(0.055, 8, 8), toon(beadCols[i]), (i % 2 ? 0.03 : -0.03), -0.34 - i * 0.075, 0);
  }
  // Small golden cross pendant at bottom
  const crossY = -0.78;
  addM(charm, new THREE.BoxGeometry(0.045, 0.22, 0.03), toon('#ffd166'), 0, crossY, 0);
  addM(charm, new THREE.BoxGeometry(0.15, 0.045, 0.03), toon('#ffd166'), 0, crossY + 0.04, 0);
  g.add(charm);

  g.userData.charm = charm;
  g.setReflection = setReflection;
  return g;
}

/**
 * Bi-metallic Philippine ₱20 Coin (gold outer ring + silver inner core).
 * Embossed CanvasTexture art on BOTH faces so it never turns blank while spinning.
 */
export function makePesoCoin3D({ value = '20', year = '1968', radius = 0.42 } = {}) {
  const g = new THREE.Group();
  const thick = radius * 0.16;

  // Solid coin cylinder rotated upright (+Z / -Z faces)
  const body = addM(g, new THREE.CylinderGeometry(radius, radius, thick, 28), toon('#e6b83a'), 0, 0, 0);
  body.rotation.x = Math.PI / 2;

  const makeFaceTex = (isFront) => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    // Outer golden bi-metallic ring
    ctx.fillStyle = '#e8b944';
    ctx.beginPath(); ctx.arc(128, 128, 126, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#9c6e18'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(128, 128, 120, 0, Math.PI * 2); ctx.stroke();
    // Decorative ring dots
    ctx.fillStyle = '#fff0b3';
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(128 + Math.cos(a) * 102, 128 + Math.sin(a) * 102, 4, 0, Math.PI * 2); ctx.fill();
    }
    // Inner silver core
    ctx.fillStyle = '#dce4ed';
    ctx.beginPath(); ctx.arc(128, 128, 84, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7c8b9e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(128, 128, 84, 0, Math.PI * 2); ctx.stroke();

    ctx.fillStyle = '#2b3442';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (isFront) {
      ctx.font = '900 70px "DejaVu Sans", sans-serif';
      ctx.fillText(`₱${value}`, 128, 126, 150);
    } else {
      // Subtle sun-rays behind year
      ctx.strokeStyle = '#b8963e'; ctx.lineWidth = 5;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(128 + Math.cos(a) * 44, 128 + Math.sin(a) * 44);
        ctx.lineTo(128 + Math.cos(a) * 70, 128 + Math.sin(a) * 70);
        ctx.stroke();
      }
      ctx.fillStyle = '#2b3442';
      ctx.font = '900 48px "DejaVu Sans", sans-serif';
      ctx.fillText(String(year), 128, 130, 148);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const frontDisc = addM(g, new THREE.CircleGeometry(radius * 0.99, 28), new THREE.MeshBasicMaterial({ map: makeFaceTex(true) }), 0, 0, thick / 2 + 0.004, { cast: false, ndSkip: true });
  const backDisc = addM(g, new THREE.CircleGeometry(radius * 0.99, 28), new THREE.MeshBasicMaterial({ map: makeFaceTex(false) }), 0, 0, -thick / 2 - 0.004, { cast: false, ndSkip: true });
  backDisc.rotation.y = Math.PI;

  g.userData.spinner = g;
  return g;
}

/**
 * Warm Folded Brown Kraft Paper Pandesal Bag with crimped top edge and rising steam puffs.
 * Compatible with propAnim(bag, f, { type: 'steam' }).
 */
export function makePandesalBag3D({ steam = true } = {}) {
  const g = new THREE.Group();
  const kraftMat = toon('#c89560');
  const foldMat = toon('#a87442');
  const stampMat = toon('#c94332');

  // Tapered folded kraft paper body
  addM(g, new THREE.BoxGeometry(0.62, 0.86, 0.36), kraftMat, 0, 0.43, 0);
  // Folded top flap + crimped lip
  const flap = addM(g, new THREE.BoxGeometry(0.64, 0.18, 0.24), foldMat, 0, 0.88, 0.04);
  flap.rotation.x = 0.22;
  for (let i = -2; i <= 2; i++) {
    addM(g, new THREE.ConeGeometry(0.07, 0.10, 4), kraftMat, i * 0.12, 0.98, 0.02);
  }
  // Warm bakery circular stamp emblem on front
  const stamp = addM(g, new THREE.CylinderGeometry(0.14, 0.14, 0.02, 16), stampMat, 0, 0.48, 0.185, { cast: false });
  stamp.rotation.x = Math.PI / 2;
  const stampDot = addM(g, new THREE.CylinderGeometry(0.08, 0.08, 0.024, 12), toon('#ffd166'), 0, 0.48, 0.188, { cast: false });
  stampDot.rotation.x = Math.PI / 2;

  const puffs = [];
  if (steam) {
    for (let i = 0; i < 4; i++) {
      const pm = new THREE.MeshBasicMaterial({ color: '#fff8ec', transparent: true, opacity: 0.42, depthWrite: false });
      const puff = addM(g, new THREE.SphereGeometry(0.09 + (i % 2) * 0.03, 10, 8), pm, (i - 1.5) * 0.08, 1.06 + i * 0.14, 0, { cast: false, receive: false, ndSkip: true });
      puff.userData.baseY = 1.04 + i * 0.06;
      puffs.push(puff);
    }
  }
  g.userData.steamPuffs = puffs;
  return g;
}

// ---------- Everyday Interior & Exterior Studio Props ----------

export function makeSofa3D({ fabric = '#3b6ea5', accent = '#ffd166', wood = '#6e4526' } = {}) {
  const g = new THREE.Group();
  const fabMat = toon(fabric);
  const darkFab = toon('#26486e');
  // Base frame + 4 wooden legs
  addM(g, new THREE.BoxGeometry(2.35, 0.28, 0.96), darkFab, 0, 0.28, 0);
  for (const [lx, lz] of [[-1.02, -0.36], [1.02, -0.36], [-1.02, 0.36], [1.02, 0.36]]) {
    addM(g, new THREE.CylinderGeometry(0.055, 0.04, 0.16, 8), toon(wood), lx, 0.08, lz);
  }
  // 2 plush seat cushions + backrest + rolled armrests
  for (const cx of [-0.52, 0.52]) {
    addM(g, new THREE.BoxGeometry(0.98, 0.22, 0.84), fabMat, cx, 0.52, 0.04);
    addM(g, new THREE.BoxGeometry(0.98, 0.62, 0.24), fabMat, cx, 0.86, -0.34);
  }
  for (const ax of [-1.14, 1.14]) {
    addM(g, new THREE.BoxGeometry(0.24, 0.56, 0.96), fabMat, ax, 0.62, 0);
    const roll = addM(g, new THREE.CylinderGeometry(0.14, 0.14, 0.96, 10), fabMat, ax, 0.90, 0);
    roll.rotation.x = Math.PI / 2;
  }
  // Accent throw pillow
  const pil = addM(g, new THREE.BoxGeometry(0.36, 0.34, 0.14), toon(accent), -0.82, 0.78, -0.14);
  pil.rotation.z = 0.22; pil.rotation.y = 0.28;
  return g;
}

export function makeTableLamp3D({ shade = '#ffd166', base = '#3b4a5e', lit = true } = {}) {
  const g = new THREE.Group();
  addM(g, new THREE.CylinderGeometry(0.22, 0.28, 0.10, 12), toon(base), 0, 0.05, 0);
  addM(g, new THREE.SphereGeometry(0.18, 12, 10), toon(base), 0, 0.26, 0);
  addM(g, new THREE.CylinderGeometry(0.04, 0.04, 0.34, 8), toon('#cfd8e3'), 0, 0.52, 0);
  addM(g, new THREE.CylinderGeometry(0.20, 0.36, 0.42, 14, 1, true), toon(shade, { side: THREE.DoubleSide }), 0, 0.78, 0);
  if (lit) {
    addM(g, new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff7d6' }), 0, 0.72, 0, { cast: false, ndSkip: true });
    addM(g, new THREE.ConeGeometry(0.65, 0.82, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#ffe599', transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }), 0, 0.36, 0, { cast: false, receive: false, ndSkip: true });
  }
  return g;
}

export function makeWallClock3D({ frame = '#543522', hour = 10, minute = 10, radius = 0.55 } = {}) {
  const g = new THREE.Group();
  const rim = addM(g, new THREE.CylinderGeometry(radius, radius, 0.10, 24), toon(frame), 0, 0, 0);
  rim.rotation.x = Math.PI / 2;
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fffdf5'; ctx.beginPath(); ctx.arc(128, 128, 120, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#241726'; ctx.lineWidth = 6;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r0 = i % 3 === 0 ? 86 : 98;
    ctx.beginPath(); ctx.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); ctx.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  addM(g, new THREE.CircleGeometry(radius * 0.88, 24), new THREE.MeshBasicMaterial({ map: tex }), 0, 0, 0.056, { cast: false, ndSkip: true });

  const hGroup = new THREE.Group(); hGroup.position.z = 0.07;
  addM(hGroup, new THREE.BoxGeometry(0.05, radius * 0.44, 0.02), toon('#241726'), 0, radius * 0.20, 0, { cast: false });
  hGroup.rotation.z = -((hour % 12) + minute / 60) * (Math.PI / 6);
  g.add(hGroup);

  const mGroup = new THREE.Group(); mGroup.position.z = 0.08;
  addM(mGroup, new THREE.BoxGeometry(0.035, radius * 0.66, 0.02), toon('#d93829'), 0, radius * 0.30, 0, { cast: false });
  mGroup.rotation.z = -(minute / 60) * Math.PI * 2;
  g.add(mGroup);

  addM(g, new THREE.SphereGeometry(0.045, 8, 8), toon('#ffd166'), 0, 0, 0.09, { cast: false });
  g.userData.hourHand = hGroup;
  g.userData.minHand = mGroup;
  return g;
}

export function makeParkBench3D({ wood = '#a66e3d', iron = '#2a303b' } = {}) {
  const g = new THREE.Group();
  const wMat = toon(wood), iMat = toon(iron);
  // Slatted seat & backrest planks
  for (let i = 0; i < 3; i++) {
    addM(g, new THREE.BoxGeometry(2.1, 0.07, 0.16), wMat, 0, 0.50, -0.18 + i * 0.20);
    addM(g, new THREE.BoxGeometry(2.1, 0.14, 0.07), wMat, 0, 0.72 + i * 0.18, -0.32 - i * 0.03);
  }
  // Cast-iron side legs & armrests
  for (const sx of [-0.88, 0.88]) {
    addM(g, new THREE.BoxGeometry(0.10, 0.52, 0.58), iMat, sx, 0.26, 0);
    addM(g, new THREE.BoxGeometry(0.08, 0.72, 0.10), iMat, sx, 0.84, -0.32);
    addM(g, new THREE.BoxGeometry(0.10, 0.08, 0.52), iMat, sx, 0.74, 0.02);
  }
  return g;
}

export function makeStreetFoodCart3D({ canopy = '#e63946', stripe = '#fff8ec', body = '#f4d35e', steam = true } = {}) {
  const g = new THREE.Group();
  const bodyMat = toon(body);
  const woodMat = toon('#9c663b');
  const chromeMat = toon('#cfd8e3');
  // Main cart cabinet + wooden counter top
  addM(g, new THREE.BoxGeometry(1.85, 0.92, 0.96), bodyMat, 0, 0.78, 0);
  addM(g, new THREE.BoxGeometry(2.02, 0.10, 1.12), woodMat, 0, 1.28, 0);
  // Canopy poles & striped awning roof
  for (const [px, pz] of [[-0.92, -0.46], [0.92, -0.46], [-0.92, 0.46], [0.92, 0.46]]) {
    addM(g, new THREE.CylinderGeometry(0.035, 0.035, 1.18, 6), chromeMat, px, 1.88, pz);
  }
  for (let i = -2; i <= 2; i++) {
    addM(g, new THREE.BoxGeometry(0.42, 0.14, 1.32), toon(i % 2 ? stripe : canopy), i * 0.42, 2.52, 0);
  }
  // Glass sneeze guard + steaming street-food wok/pot + condiment jars
  addM(g, new THREE.BoxGeometry(1.15, 0.42, 0.06), new THREE.MeshBasicMaterial({ color: '#d8f3ff', transparent: true, opacity: 0.36, depthWrite: false }), -0.22, 1.54, 0.44, { cast: false, ndSkip: true });
  addM(g, new THREE.CylinderGeometry(0.28, 0.24, 0.22, 12), chromeMat, -0.35, 1.44, 0);
  addM(g, new THREE.CylinderGeometry(0.24, 0.24, 0.04, 12), toon('#e67e22'), -0.35, 1.54, 0, { cast: false });
  for (const [jx, jc] of [[0.42, '#d93829'], [0.68, '#ffd166']]) {
    addM(g, new THREE.CylinderGeometry(0.08, 0.08, 0.24, 8), toon(jc), jx, 1.45, 0.12, { cast: false });
  }
  // Two spoked cart wheels + push handle
  for (const wx of [-0.62, 0.62]) {
    const wh = addM(g, new THREE.CylinderGeometry(0.32, 0.32, 0.12, 14), toon('#232933'), wx, 0.32, 0.52);
    wh.rotation.x = Math.PI / 2;
    const hub = addM(g, new THREE.CylinderGeometry(0.12, 0.12, 0.15, 10), chromeMat, wx, 0.32, 0.52);
    hub.rotation.x = Math.PI / 2;
  }
  addM(g, new THREE.CylinderGeometry(0.03, 0.03, 0.72, 6), chromeMat, 1.16, 1.24, 0).rotation.x = Math.PI / 2;
  const puffs = [];
  if (steam) {
    for (let i = 0; i < 3; i++) {
      const puff = addM(g, new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff8ec', transparent: true, opacity: 0.45, depthWrite: false }), -0.35 + (i - 1) * 0.08, 1.72 + i * 0.14, 0, { cast: false, receive: false, ndSkip: true });
      puff.userData.baseY = 1.70 + i * 0.05;
      puffs.push(puff);
    }
  }
  g.userData.steamPuffs = puffs;
  return g;
}

export function makeLaptop3D({ body = '#cfd8e3', screenCol = '#4cc9f0', openAngle = 1.18 } = {}) {
  const g = new THREE.Group();
  const metal = toon(body);
  // Base deck + keyboard bed
  addM(g, new THREE.BoxGeometry(0.86, 0.05, 0.58), metal, 0, 0.025, 0);
  addM(g, new THREE.BoxGeometry(0.74, 0.02, 0.34), toon('#2a3240'), 0, 0.055, -0.04, { cast: false });
  addM(g, new THREE.BoxGeometry(0.24, 0.015, 0.14), toon('#9aa6b8'), 0, 0.054, 0.19, { cast: false });
  // Hinged display lid (compatible with propAnim hingeOpen)
  const lid = new THREE.Group();
  lid.position.set(0, 0.05, -0.28);
  lid.rotation.x = -openAngle;
  addM(lid, new THREE.BoxGeometry(0.86, 0.56, 0.04), metal, 0, 0.28, 0);
  addM(lid, new THREE.PlaneGeometry(0.76, 0.46), new THREE.MeshBasicMaterial({ map: makeScreenTex(screenCol, 'bars') }), 0, 0.28, 0.024, { cast: false, ndSkip: true });
  g.add(lid);
  g.userData.lid = lid;
  return g;
}
