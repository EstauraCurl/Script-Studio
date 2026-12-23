import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import * as B from './biomes.js';
import * as I from './interiors.js';
import * as Props from './props3d.js';
import * as Motion from './motion.js';

function detectSoftwareGl() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

const PROP_FACTORIES = {
  jeepney: () => Props.makeJeepney3D({ signboard: 'CUBAO - DIVISORIA' }),
  rearviewMirror: () => Props.makeRearviewMirror3D({ showPassengers: true }),
  pesoCoin: () => Props.makePesoCoin3D({ value: '20', year: '1968' }),
  pandesalBag: () => Props.makePandesalBag3D({ steam: true }),
  console: () => Props.makeConsole3D({}),
  satellite: () => Props.makeSatellite3D({}),
  planet: () => Props.makePlanet3D({ type: 'mars', radius: 2.2 }),
  car: () => Props.makeCar3D({}),
  highwaySign: () => Props.makeHighwaySign3D('EXIT 42'),
  balanceScale: () => Props.makeBalanceScale3D({}),
  unitBlock: () => Props.makeUnitBlock3D('N / LB', { size: 0.95 }),
  plasmaBowShock: () => Props.makePlasmaBowShock3D({ radius: 1.1 }),
  sofa: () => Props.makeSofa3D({}),
  tableLamp: () => Props.makeTableLamp3D({ lit: true }),
  wallClock: () => Props.makeWallClock3D({ hour: 11, minute: 55 }),
  parkBench: () => Props.makeParkBench3D({}),
  streetFoodCart: () => Props.makeStreetFoodCart3D({ steam: true }),
  laptop: () => Props.makeLaptop3D({}),
  rocket: () => Props.makeRocket3D({}),
  radarDish: () => Props.makeRadarDish3D({}),
  deskChair: () => Props.makeDeskChairSet3D({}),
  coffeeMug: () => Props.makeCoffeeMug3D({ steam: true }),
  treasureChest: () => Props.makeTreasureChest3D({}),
  alarmBeacon: () => Props.makeAlarmBeacon3D({}),
  bookStack: () => Props.makeBookStack3D(),
  pottedPlant: () => Props.makePottedPlant3D({}),
};

const CAMERA_PRESETS = {
  establishingWide: (t) => ({
    pos: [Motion.lerp(-0.35, 0.3, t), Motion.lerp(2.1, 1.98, t), Motion.lerp(8.4, 7.6, t)],
    look: [0, 1.32, -0.35],
    fov: 42,
  }),
  mediumTwoShot: (t) => ({
    pos: [Motion.lerp(-0.14, 0.14, t), 1.62, Motion.lerp(6.95, 6.45, t)],
    look: [0, 1.32, 0],
    fov: 39,
  }),
  closeupReaction: (t) => ({
    pos: [Motion.lerp(0.1, -0.06, t), 1.64, Motion.lerp(5.4, 4.95, t)],
    look: [0, 1.44, 0],
    fov: 36,
  }),
  lowAngleHero: (t) => ({
    pos: [Motion.lerp(-0.28, 0.22, t), 1.12, Motion.lerp(6.6, 5.95, t)],
    look: [0, 1.52, -0.2],
    fov: 40,
  }),
  dollyPushIn: (t) => ({
    pos: [0, Motion.lerp(1.7, 1.56, t), Motion.lerp(7.4, 5.6, t)],
    look: [0, 1.38, 0],
    fov: Motion.lerp(40, 36, t),
  }),
  panAcross: (t) => ({
    pos: [Motion.lerp(-0.9, 0.9, t), 1.68, 6.8],
    look: [Motion.lerp(-0.35, 0.35, t), 1.32, -0.2],
    fov: 40,
  }),
};

const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});

const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});

function disposeObjectTree(root) {
  root.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m.map && m.map.dispose) m.map.dispose();
        m.dispose();
      }
    }
  });
}

const FX_DRAWERS = {
  fxSweat: (p, f) => T.fxSweat(p, f),
  fxLightbulb: (p, f) => T.fxLightbulb(p, f),
  fxExclaim: (p, f) => T.fxExclaim(p, f, '!'),
  fxSnore: (p, f) => T.fxSnore(p, f),
  fxZ: (p, f) => T.fxZ(p, ((f % 45) / 45)),
  fxCrack: (p, f) => T.fxCrack(p, f),
};

export class StudioRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.isSoftwareGl = detectSoftwareGl();
    this.width = this.isSoftwareGl ? 540 : 1080;
    this.height = this.isSoftwareGl ? 960 : 1920;

    this.canvas.width = this.width;
    this.canvas.height = this.height;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(this.width, this.height, false);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog('#c8e2fa', 24, 140);
    this.camera = new THREE.PerspectiveCamera(40, this.width / this.height, 0.1, 400);

    this.hemi = new THREE.HemisphereLight('#d6ecff', '#6a8f4a', 1.45);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight('#fff5de', 2.0);
    this.sun.castShadow = !this.isSoftwareGl;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.bias = -0.0005;
    this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.sun);
    this.scene.add(this.sun.target);

    this.stageRoot = new THREE.Group();
    this.propsRoot = new THREE.Group();
    this.scene.add(this.stageRoot);
    this.scene.add(this.propsRoot);

    this.activeStageKey = '';
    this.activePropsKey = '';
    this.activeRoom = null;
    this.activeParticles = null;
    this.activePropEntries = [];

    // 2D Beanhead Character Cards (600x1000 design space -> 2.15m tall)
    this.cardW = this.isSoftwareGl ? 600 : 1080;
    this.cardH = this.isSoftwareGl ? 1000 : 1800;
    const cm = 2.15;
    this.cardGeo = new THREE.PlaneGeometry(cm * 0.6, cm);
    this.cardGeo.translate(0, cm / 2 - cm * 0.025, 0);
    this.blobTex = P.tex(P.radial('20,14,30', 0.55));
    this.cards = [];

    // Ink Normal/Depth post-processing pipeline
    const rtSamples = this.isSoftwareGl ? 0 : 4;
    this.rtColor = new THREE.WebGLRenderTarget(this.width, this.height, { samples: rtSamples, type: THREE.HalfFloatType });
    this.rtNd = new THREE.WebGLRenderTarget(this.width, this.height, {
      type: THREE.HalfFloatType,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
    });
    this.fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.fsGeo = new THREE.PlaneGeometry(2, 2);

    this.inkU = {
      col: { value: this.rtColor.texture },
      nd: { value: this.rtNd.texture },
      res: { value: new THREE.Vector2(this.width, this.height) },
      px: { value: this.isSoftwareGl ? 1.35 : 2.2 },
      sat: { value: 1.08 },
      vig: { value: 0.18 },
      mode: { value: 0 }, // 0=final, 1=ink edges, 2=normal/depth
    };

    const inkMat = new THREE.ShaderMaterial({
      uniforms: this.inkU,
      toneMapped: false,
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
      fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, mode; varying vec2 vUv;
      float edgeAt(vec2 uv, float r){
        vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
        float e = 0.; float rr = r * clamp(6./max(d, 0.2), .62, 1.25);
        for (int i=0;i<8;i++){
          float a = float(i)*.785398;
          vec2 o = vec2(cos(a), sin(a))*rr/res; vec4 s = texture2D(nd, uv+o);
          float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
          if (card && ds > 0.) continue;
          if (card) ds = 1e4;
          vec3 ns = s.rgb*2.-1.;
          e = max(e, smoothstep(.01, .028, (ds - d)/max(d, 0.2)));
          if (!card && abs(ds-d)/max(d, 0.2) < .07) e = max(e, smoothstep(.86, .68, dot(n, ns)) * .88);
        }
        return e * (1. - smoothstep(45., 120., d)*.8);
      }
      void main(){
        if (mode > 1.5) {
          vec4 ndv = texture2D(nd, vUv);
          gl_FragColor = vec4(ndv.rgb, 1.);
          return;
        }
        vec3 c = texture2D(col, vUv).rgb;
        float e = edgeAt(vUv, px);
        if (mode > 0.5) {
          gl_FragColor = vec4(vec3(1.0 - e), 1.);
          return;
        }
        c = mix(c, vec3(.04,.025,.05), e * 0.92);
        float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
        vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*1.8;
        gl_FragColor = linearToOutputTexel(vec4(c,1.));
      }`,
    });
    this.inkScene = new THREE.Scene();
    this.inkScene.add(new THREE.Mesh(this.fsGeo, inkMat));

    this.plan = null;
    this.tmpV = new THREE.Vector3();
  }

  getCard(i) {
    if (this.cards[i]) return this.cards[i];
    const c = document.createElement('canvas');
    c.width = this.cardW;
    c.height = this.cardH;
    const g = c.getContext('2d');
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 2;
    const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, fog: true });
    const mesh = new THREE.Mesh(this.cardGeo, mat);
    mesh.userData.nd = cardNd(t);
    mesh.castShadow = !this.isSoftwareGl;
    const blob = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: this.blobTex, transparent: true, depthWrite: false, fog: true }),
    );
    blob.rotation.x = -Math.PI / 2;
    blob.userData.ndSkip = true;
    blob.renderOrder = 1;
    this.scene.add(mesh);
    this.scene.add(blob);
    const card = { c, g, t, mat, mesh, blob, key: '' };
    this.cards[i] = card;
    return card;
  }

  drawCard(card, key, fn) {
    if (card.key === key) return;
    card.key = key;
    const g = card.g;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.cardW, this.cardH);
    g.setTransform(this.cardW / 600, 0, 0, this.cardH / 1000, 0, 0);
    const pen = new T.Pen(g);
    fn(pen);
    card.t.needsUpdate = true;
  }

  loadPlan(plan) {
    this.plan = plan;
    this.activeStageKey = '';
    this.activePropsKey = '';
  }

  ensureStage(shot) {
    const stageKey = `${shot.stageKind}:${shot.stagePreset}:${shot.particles || 'none'}`;
    if (this.activeStageKey === stageKey) return;
    this.activeStageKey = stageKey;

    while (this.stageRoot.children.length > 0) {
      const child = this.stageRoot.children[0];
      this.stageRoot.remove(child);
      disposeObjectTree(child);
    }
    if (this.activeParticles) {
      this.scene.remove(this.activeParticles);
      disposeObjectTree(this.activeParticles);
      this.activeParticles = null;
    }

    if (shot.stageKind === 'room') {
      const room = I.makeRoom({ preset: shot.stagePreset || 'missionControl' });
      this.stageRoot.add(room);
      this.activeRoom = room;
    } else {
      const outdoor = B.makeOutdoorStage(shot.stagePreset || 'meadow');
      this.stageRoot.add(outdoor);
      this.activeRoom = null;
    }

    if (shot.particles && shot.particles !== 'none') {
      this.activeParticles = B.makeParticles(this.scene, shot.particles, {
        count: this.isSoftwareGl ? 65 : 130,
        area: 18,
        height: 9,
      });
    }
  }

  ensureProps(shot) {
    const propsKey = JSON.stringify(shot.props || []);
    if (this.activePropsKey === propsKey) return;
    this.activePropsKey = propsKey;

    while (this.propsRoot.children.length > 0) {
      const child = this.propsRoot.children[0];
      this.propsRoot.remove(child);
      disposeObjectTree(child);
    }
    this.activePropEntries = [];

    for (const spec of shot.props || []) {
      const factory = PROP_FACTORIES[spec.type];
      if (!factory) continue;
      const obj = factory();
      const s = spec.scale ?? 1;
      obj.scale.setScalar(s);
      obj.position.set(spec.x ?? 0, spec.y ?? 0, spec.z ?? -1.2);
      if (spec.rotY) obj.rotation.y = spec.rotY;
      if ((spec.y ?? 0) <= 0.05 && spec.type !== 'planet' && spec.type !== 'satellite' && spec.type !== 'rearviewMirror') {
        Props.snapToGround(obj, 0);
      }
      this.propsRoot.add(obj);
      this.activePropEntries.push({
        obj,
        basePos: obj.position.clone(),
        baseRotY: obj.rotation.y,
        spec,
      });
    }
  }

  applyLighting(shot) {
    const L = B.BIOME_LIGHTS[shot.lighting] || B.BIOME_LIGHTS.meadow;
    this.hemi.color.set(L.sky);
    this.hemi.groundColor.set(L.ground);
    this.hemi.intensity = shot.stageKind === 'room' ? Math.max(L.hemi, 1.55) : L.hemi;

    this.sun.color.set(L.sun);
    this.sun.intensity = L.sunI;

    const az = (L.az * Math.PI) / 180;
    const el = (L.el * Math.PI) / 180;
    this.tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
    this.sun.position.copy(this.tmpV).multiplyScalar(32);
    this.sun.target.position.set(0, 1.2, 0);

    this.scene.background = new THREE.Color(L.skyHor || L.fog || '#c8e2fa');
    this.scene.fog.color.set(L.fog || '#c8e2fa');
    this.scene.fog.near = L.fogNear || 24;
    this.scene.fog.far = L.fogFar || 140;
    this.inkU.sat.value = L.sat || 1.08;
    this.inkU.vig.value = L.vig ?? 0.18;

    if (this.activeRoom && typeof this.activeRoom.setAlert === 'function') {
      this.activeRoom.setAlert(Boolean(shot.alert));
    }
  }

  swapForNd(on) {
    this.scene.traverse((o) => {
      if (!o.isMesh && !o.isPoints && !o.isLine) return;
      if (on) {
        if (o.userData.ndSkip || o.userData.sky || o.isPoints || o.isLine) {
          o.userData.vis0 = o.visible;
          o.visible = false;
          return;
        }
        o.userData.mat0 = o.material;
        o.material = o.userData.nd || ndMat;
      } else {
        if (o.userData.mat0 !== undefined) {
          o.material = o.userData.mat0;
          delete o.userData.mat0;
        }
        if (o.userData.vis0 !== undefined) {
          o.visible = o.userData.vis0;
          delete o.userData.vis0;
        }
      }
    });
  }

  renderFrame(frame, passMode = 'final') {
    if (!this.plan || !this.plan.shots || this.plan.shots.length === 0) return;

    const shot = this.plan.shots.find((s) => frame >= s.startFrame && frame <= s.endFrame)
      || this.plan.shots[this.plan.shots.length - 1];
    const localF = Math.max(0, frame - shot.startFrame);
    const dur = Math.max(1, shot.endFrame - shot.startFrame);
    const t = Motion.M.move(Motion.clamp(localF / dur, 0, 1));

    this.ensureStage(shot);
    this.ensureProps(shot);
    this.applyLighting(shot);

    // Room scrolling (e.g. jeepneyInterior moving night parallax)
    if (this.activeRoom && typeof this.activeRoom.updateScroll === 'function') {
      this.activeRoom.updateScroll(frame, 1.25);
    }

    // Camera choreography
    const camFn = CAMERA_PRESETS[shot.cameraScale] || CAMERA_PRESETS.mediumTwoShot;
    const C = camFn(t);
    this.camera.position.set(C.pos[0], C.pos[1], C.pos[2]);
    this.camera.lookAt(C.look[0], C.look[1], C.look[2]);
    this.camera.fov = C.fov;
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();

    // Update particles
    if (this.activeParticles) {
      B.updateParticles(this.activeParticles, frame, [0, 0, -2]);
    }

    // Animate 3D props
    for (const entry of this.activePropEntries) {
      const { obj, basePos, baseRotY, spec } = entry;
      obj.position.copy(basePos);
      obj.rotation.y = baseRotY;
      if (spec.anim === 'spin') {
        obj.rotation.y = baseRotY + frame * 0.045;
      } else if (spec.anim === 'float') {
        obj.position.y = basePos.y + Math.sin(frame * 0.08) * 0.14;
        obj.rotation.y = baseRotY + Motion.safeSway(frame, 0.22, 0.04);
      } else if (spec.anim === 'bob') {
        obj.position.y = basePos.y + Math.abs(Math.sin(frame * 0.12)) * 0.08;
      }
      if (obj.userData.wheels) {
        for (const w of obj.userData.wheels) w.rotation.x = frame * 0.25;
      }
      if (obj.userData.charm) {
        obj.userData.charm.rotation.z = Math.sin(frame * 0.12) * 0.14;
      }
    }

    // Draw 2D Beanhead Characters + Reaction FX Cards
    for (const c of this.cards) {
      c.mesh.visible = false;
      c.blob.visible = false;
    }

    let cardIdx = 0;
    const isNarrator = !shot.speaker || shot.speaker.toUpperCase() === 'NARRATOR';
    const visemeForFrame = (!isNarrator && shot.visemes && shot.visemes[localF]) ? shot.visemes[localF] : null;

    for (let i = 0; i < (shot.actors || []).length; i++) {
      const a = shot.actors[i];
      const seed = a.seed || (i + 3) * 7;
      const idleMotion = Motion.idle(frame, seed);
      const blink = Motion.blinkAt(frame, seed);
      const pop = Motion.squashPop(frame, shot.startFrame, 0.08);
      const isSpeakingActor = !isNarrator && (a.id === shot.speaker || a.name === shot.speaker || (i === 0 && shot.speaker === 'CHAR_A') || (i === 1 && shot.speaker === 'CHAR_B'));
      const mouth = isSpeakingActor ? visemeForFrame : null;
      const wv = Motion.q(frame * 0.22, 1);

      const opts = {
        expr: a.expr || 'neutral',
        mouth,
        view: a.view || 'front',
        facing: a.facing ?? (i === 0 ? 1 : -1),
        L: a.poseL || 'hang',
        R: a.poseR || 'hang',
        seed,
        blink,
        bob: Motion.q(idleMotion.bob, 3),
        sway: Motion.q(idleMotion.sway, 2),
        headTilt: Motion.q(idleMotion.headTilt, 1),
        squash: Motion.q(pop, 2),
        wv,
      };
      const key = `${a.outfit}:${JSON.stringify(opts)}`;
      const card = this.getCard(cardIdx++);
      this.drawCard(card, key, (p) => T.romanFront(p, a.outfit || 'civA', opts));

      const scale = a.scale ?? 0.96;
      const rawX = a.x ?? (i === 0 ? -0.88 : 0.88);
      const ay = a.y ?? 0;
      const az = a.z ?? 0.1;

      // Auto-keep every Beanhead safely inside the narrow 9:16 portrait frustum
      const camDist = Math.max(2.0, this.camera.position.z - az);
      const halfVisX = camDist * Math.tan(THREE.MathUtils.degToRad(this.camera.fov * 0.5)) * this.camera.aspect;
      const maxSafeX = Math.max(0.32, halfVisX - 0.38 * scale);
      const ax = Motion.clamp(rawX, -maxSafeX, maxSafeX);

      card.mesh.visible = true;
      card.mesh.position.set(ax, ay, az);
      card.mesh.scale.set(scale, scale, scale);
      card.mesh.rotation.set(0, Math.atan2(this.camera.position.x - ax, this.camera.position.z - az), 0);
      card.mesh.renderOrder = 3 + i;
      card.blob.visible = true;
      card.blob.position.set(ax, 0.025, az);
      card.blob.scale.set(0.9 * scale, 0.55 * scale, 1);

      // Optional non-text 2D reaction FX card with frustum clamping
      if (a.fx && a.fx !== 'none' && FX_DRAWERS[a.fx]) {
        const fxCard = this.getCard(cardIdx++);
        const fxFrame = Math.floor(frame / 2) * 2;
        const fxKey = `fx:${a.fx}:${fxFrame}`;
        this.drawCard(fxCard, fxKey, (p) => FX_DRAWERS[a.fx](p, fxFrame));
        fxCard.mesh.visible = true;
        fxCard.mesh.position.set(ax + (a.facing >= 0 ? -0.2 : 0.2), ay + 1.82 * scale, az + 0.15);
        // Clamp inside 9:16 safe frustum so reaction FX never clips top border
        const ndc = fxCard.mesh.position.clone().project(this.camera);
        ndc.x = Motion.clamp(ndc.x, -0.78, 0.78);
        ndc.y = Motion.clamp(ndc.y, -0.7, 0.72);
        fxCard.mesh.position.copy(ndc.unproject(this.camera));
        fxCard.mesh.scale.setScalar(0.38 * scale);
        fxCard.mesh.rotation.set(0, Math.atan2(this.camera.position.x - fxCard.mesh.position.x, this.camera.position.z - fxCard.mesh.position.z), 0);
        fxCard.mesh.renderOrder = 8;
        fxCard.blob.visible = false;
      }
    }

    // Pass A: Color render
    this.renderer.setRenderTarget(this.rtColor);
    this.renderer.setClearColor(0x000000, 1);
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);

    // Pass B: Normal + Depth render (with ndSkip / Points / Line hidden)
    const prevFog = this.scene.fog;
    this.scene.fog = null;
    const prevSm = this.renderer.shadowMap.enabled;
    this.renderer.shadowMap.enabled = false;
    this.swapForNd(true);
    this.renderer.setRenderTarget(this.rtNd);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
    this.swapForNd(false);
    this.scene.fog = prevFog;
    this.renderer.shadowMap.enabled = prevSm;

    // Pass C: Ink Outline + Grade Composite to screen
    this.inkU.mode.value = passMode === 'ink' ? 1 : (passMode === 'nd' ? 2 : 0);
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.inkScene, this.fsCam);
  }

  captureDataUrl(frame, passMode = 'final', mime = 'image/jpeg', quality = 0.88) {
    this.renderFrame(frame, passMode);
    return this.canvas.toDataURL(mime, quality);
  }

  afterDraw(cb) {
    if (!this.isSoftwareGl) {
      return window.requestAnimationFrame(cb);
    }
    const gl = this.renderer.getContext();
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          window.setTimeout(cb, 55);
        }
      };
      return window.setTimeout(poll, 8);
    }
    return window.setTimeout(cb, 70);
  }

  dispose() {
    while (this.stageRoot.children.length > 0) {
      const c = this.stageRoot.children[0];
      this.stageRoot.remove(c);
      disposeObjectTree(c);
    }
    while (this.propsRoot.children.length > 0) {
      const c = this.propsRoot.children[0];
      this.propsRoot.remove(c);
      disposeObjectTree(c);
    }
    if (this.activeParticles) {
      this.scene.remove(this.activeParticles);
      disposeObjectTree(this.activeParticles);
    }
    for (const card of this.cards) {
      this.scene.remove(card.mesh);
      this.scene.remove(card.blob);
      card.t.dispose();
      card.mat.dispose();
      card.blob.geometry.dispose();
      card.blob.material.dispose();
    }
    this.cardGeo.dispose();
    this.blobTex.dispose();
    this.rtColor.dispose();
    this.rtNd.dispose();
    this.fsGeo.dispose();
    this.renderer.dispose();
  }
}
