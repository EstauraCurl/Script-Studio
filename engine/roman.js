// Studio-Grade 2D Character Cast, Hairstyles, Accessories, Expressive Acting Poses & Handheld Props.
FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };
// Clean concerned/worried expression using normal open eyes (never accidental spiral/dizzy eyes)
FACE.worried = { eye: ["dot", "dot"], brow: [-4, 4], mouth: "frown" };
FACE.proud = { eye: ["happy", "happy"], brow: [3, 3], mouth: "smile" };
FACE.panic = { eye: ["shock", "shock"], brow: [-5, 5], mouth: "O" };
FACE.smug = { eye: ["lid", "lid"], brow: [2, -2], mouth: "smile" };
FACE.skeptical = { eye: ["dot", "lid"], brow: [5, -3], mouth: "dash" };
FACE.celebrate = { eye: ["happy", "happy"], brow: [4, 4], mouth: "laugh" };
FACE.thinking = { eye: ["dot", "dot"], brow: [3, -2], mouth: "dash" };
FACE.deadpan = { eye: ["lid", "lid"], brow: [0, 0], mouth: "dash" };
const VALID_BASE_MOUTHS = new Set(["dash", "frown", "smirk", "smile", "smileWide", "grin", "laugh", "o", "O", "wave", "teeth", "lick"]);

function drawViseme(p, cx, cy, u, viseme) {
  const dark = "#4a1724", tongue = "#e26a7b";
  if (viseme === "closed") {
    p.stroke([[cx - 9 * u, cy], [cx + 9 * u, cy]], 3.2 * u, INK);
  } else if (viseme === "smile") {
    p.stroke(curve([cx - 12 * u, cy - 2 * u], [cx, cy + 7 * u], [cx + 12 * u, cy - 2 * u]), 3.4 * u, INK);
  } else if (viseme === "mid") {
    p.ell(cx, cy + 2 * u, 9 * u, 5.5 * u, dark, 2.8 * u);
  } else if (viseme === "wide") {
    p.ell(cx, cy + 2 * u, 13 * u, 6.2 * u, dark, 2.8 * u);
    p.stroke([[cx - 9 * u, cy - 1 * u], [cx + 9 * u, cy - 1 * u]], 2.6 * u, "#ffffff");
  } else if (viseme === "o") {
    p.ell(cx, cy + 3 * u, 7.2 * u, 8.8 * u, dark, 2.8 * u);
  } else {
    p.ell(cx, cy + 3 * u, 11.5 * u, 10.5 * u, dark, 2.8 * u);
    p.ell(cx, cy + 9 * u, 6.5 * u, 3.8 * u, tongue, 0);
  }
}

// ---------------- 25 Character Archetype Presets Across All Story Eras ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
export const OUTFITS = {
  // Ancient & Historical
  legion:    { tunic: "#b8322f", cape: "#8f2228", skin: SKIN, helmet: true, armor: true, spear: true, shield: true },
  old:       { tunic: "#9c4a3c", cape: "#6e3330", skin: "#f3d6bb", helmet: "old", armor: true, spear: true, shield: false, beard: "#f4f1ea", brows: "#f4f1ea" },
  toga:      { tunic: "#f1ead8", skin: "#f5c9a0", toga: "#6b3c8f", hair: "#3b2a20", hairStyle: "curly", stout: true },
  king:      { tunic: "#a82432", cape: "#781520", pants: "#2b1d26", skin: "#f5cfa8", hair: "#4a3222", beard: "#4a3222", crown: true, stout: true },
  victorian: { tunic: "#2d3442", pants: "#1c2029", skin: "#f5d3b3", hair: "#3c2a1e", moustache: "#3c2a1e", bowtie: "#c9342b", topHat: true, monocle: true },
  pirate:    { tunic: "#d94e34", pants: "#2a3545", skin: "#e3b386", hair: "#261b14", beard: "#261b14", pirateHat: true, toga: "#ffd166" },
  // Science, Space & Tech
  engA:      { tunic: "#e8ecf2", pants: "#2d3a4b", skin: "#f7cfa9", hair: "#4a2f1e", hairStyle: "sidePart", tie: "#e6732e", badge: "#ffd166", glasses: true, headset: true },
  engB:      { tunic: "#3a78b8", pants: "#1f2e42", skin: "#f1d6be", hair: "#20242c", hairStyle: "bob", tie: "#e03e36", badge: "#5ce1e6", headset: true },
  scientist: { tunic: "#dce6f2", pants: "#384659", skin: "#f5d4b8", hair: "#e2e6eb", hairStyle: "wild", labCoat: true, bowtie: "#d93829", glasses: true },
  doctor:    { tunic: "#2a9d8f", pants: "#1e6e64", skin: "#e8be96", hair: "#2b211a", hairStyle: "bun", labCoat: true, stethoscope: true, badge: "#ffffff" },
  astronaut: { tunic: "#f2f5fa", pants: "#dce3ed", skin: "#f5cfa6", hair: "#3b281c", hairStyle: "curlyMop", spaceHelmet: true, badge: "#e6732e" },
  // Modern Professions & Law
  judge:     { tunic: "#1f232b", pants: "#15181f", skin: "#f0cbb0", hair: "#f2efe9", hairStyle: "curly", bowtie: "#ffffff", glasses: true, stout: true },
  detective: { tunic: "#c49a6c", pants: "#4a3c30", skin: "#f2c89f", hair: "#3a281d", moustache: "#3a281d", tie: "#6e2c24", detectiveHat: true },
  ceo:       { tunic: "#2c3645", pants: "#1c222b", skin: "#f0c49b", hair: "#241d1a", hairStyle: "sidePart", tie: "#d93829", sunglasses: true },
  reporter:  { tunic: "#d94b5a", pants: "#2a3240", skin: "#f3cba6", hair: "#5a3220", hairStyle: "bob", badge: "#ffd166" },
  builder:   { tunic: "#ff9f1c", pants: "#334b6b", skin: "#e6b588", hair: "#3d281a", moustache: "#3d281a", hardHat: "#ffd166" },
  pilot:     { tunic: "#6b442a", pants: "#2b3545", skin: "#f4cba4", hair: "#2c221e", hairStyle: "curlyMop", sunglasses: true, headset: true },
  chef:      { tunic: "#f5f4f0", pants: "#2a2e38", skin: "#f5c9a0", apron: "#d93829", chefHat: true },
  student:   { tunic: "#4361ee", pants: "#2b3042", skin: "#f5cfa8", hair: "#231c1a", hairStyle: "curlyMop", gradCap: false },
  grad:      { tunic: "#232a3b", pants: "#1a202e", skin: "#e6b98c", hair: "#201a18", hairStyle: "ponytail", gradCap: true },
  // Everyday Civilians & Workers
  civA:      { tunic: "#4f7fb8", pants: "#2c3e54", skin: "#f5c9a0", hair: "#5a3b2a", hairStyle: "curlyMop" },
  civB:      { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", hairStyle: "ponytail", dress: "#c25a7a" },
  civC:      { tunic: "#5d8a3a", pants: "#38452c", skin: "#c99067", hair: "#1e1714", hairStyle: "bald", stout: true },
  workA:     { tunic: "#8a5d3b", pants: "#3d3228", skin: "#f5c9a0", cap: "#c2733a", apron: "#d8c9a6" },
  workB:     { tunic: "#3f6a6f", pants: "#263638", skin: "#ecd0b6", cap: "#5b4a8a", moustache: "#4a3020" },
  // Filipino Visual Set Pack Archetypes
  phStudent:   { tunic: "#3a6ea5", pants: "#222b3a", skin: "#e6b68a", hair: "#1c1816", hairStyle: "messyBangs", backpack: "#d9534f" },
  jeepDriver:  { tunic: "#e8ecef", pants: "#2a3545", skin: "#d9a273", cap: "#b83229", moustache: "#261d18", bimpo: "#ffffff" },
  lola:        { tunic: "#d96b8c", dress: "#c95b7d", floral: true, skin: "#e0b088", hair: "#dfe4ea", hairStyle: "bun", glasses: true, stout: true },
  shadowGuard: { tunic: "#1b1d29", pants: "#11121a", cape: "#2a2d40", hood: "#1b1d29", skin: "#161822", glowEyes: "#ffaa22", rimHighlight: "#4cc9f0" },
};

/** galea: iron bowl, brass brow band, cheek guards, transverse red crest */
const galea = (p, H, cx, hc, light, thick, ow, old, u) => {
  const crest = old ? "#8d4b3f" : "#d2372f", bowl = old ? "#8f8a7e" : STEEL;
  const cy0 = hc - H.b * 0.98;
  const crP = [...ellPts(cx, cy0 + 2 * u, 0.62 * 2 * H.a, 0.36 * 2 * H.b, 180, 360, 0, 40)];
  p.shadedFill(crP, crest, mul(crest, [0.7, 0.62, 0.7]), light, 0.62 * 2 * H.a, 0.3);
  p.clip(crP, () => { for (let i = -9; i <= 9; i++) p.stroke([[cx + i * 7.4 * u, cy0], [cx + i * 9.4 * u, cy0 - 0.62 * H.b * Math.cos(i / 11)]], 1.4 * u, mul(crest, [0.62, 0.55, 0.62])); });
  if (old) p.clip(crP, () => { for (let i = 0; i < 6; i++) p.ell(cx + (i - 3) * 22 * u, cy0 - 18 * u - (i % 2) * 10 * u, 9 * u, 5 * u, "#6f6a5e", 0); });
  p.inkRing(crP, ow * 0.85, thick);
  p.poly(rrect(cx - 10 * u, cy0 - 6 * u, cx + 10 * u, cy0 + 6 * u, 3 * u), BRASS, 2 * u);
  const bandY = hc - H.b * 0.42;
  const bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  p.shadedFill(bp, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => {
    p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 4 * u, "#ffffff55");
    if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (3 + (i % 3) * 2) * u, (2 + (i % 2)) * u, "#8a4b22", 0);
  });
  p.inkRing(bp, ow * 0.9, thick);
  p.band([[cx - H.a * 1.04, bandY], [cx + H.a * 1.04, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
  for (const s of [-1, 1]) p.dot(cx + s * 0.55 * H.a, bandY, 2.2 * u, "#fff3c4");
};
const cheeks = (p, H, cx, hc, light, ow, old, u) => {
  const bowl = old ? "#8f8a7e" : STEEL;
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.78 * H.a, x1 = cx + s * 1.07 * H.a, y0 = hc - H.b * 0.42, y1 = hc + H.b * 0.48;
    const pts = [[x0, y0], [x1, y0], [x1 - s * 0.04 * H.a, y1 - 0.1 * H.b], [x0 + s * 0.06 * H.a, y1], [x0 - s * 0.05 * H.a, (y0 + y1) / 2]];
    p.shadedFill(pts, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, 0.2 * H.a, 0.3);
    p.poly(pts, null, ow * 0.8);
    p.dot((x0 + x1) / 2, (y0 + y1) / 2 - 0.05 * H.b, 2.2 * u, BRASS);
  }
};
const cobweb = (p, cx, cy, r, u) => {
  const g = p.g; g.save(); g.globalAlpha = 0.8;
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); p.stroke([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1.1 * u, "#f2f2f2"); }
  for (let k = 1; k <= 4; k++) { const rr = r * k / 4.3, pts = []; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } p.stroke(pts, 1 * u, "#f2f2f2"); }
  g.restore();
};

/**
 * Studio-Grade Shaded Hair Renderer (14 hairstyles with depth shading, bangs, strand detail & specular sheen):
 * curlyMop, bun, ponytail, curly, sidePart, wild, bob, bald, fade, longWave, braids, pompadour, afro, messyBangs
 */
function drawHairStyle(p, style, col, H, cx, hc, effFacing, u) {
  const topY = hc - H.b * 0.92;
  const shCol = mul(col, [0.72, 0.70, 0.78]);
  const hiCol = "rgba(255,255,255,0.28)";
  const drawSheen = (rx = 0.52, ry = 0.20, dy = -0.62) => {
    p.stroke(ellPts(cx - 8 * u, hc + H.b * dy, H.a * rx, H.b * ry, 200, 310, 0, 14), 3.6 * u, hiCol);
  };

  if (style === "bald") {
    p.stroke(ellPts(cx - 14 * u, hc - H.b * 0.56, 17 * u, 9 * u, 195, 290, 0, 12), 3.4 * u, "rgba(255,255,255,0.72)");
    p.dot(cx - 26 * u, hc - H.b * 0.44, 2.8 * u, "rgba(255,255,255,0.72)");
    return;
  }

  if (style === "curlyMop" || style === "spiky") {
    // Fluffy rounded curly-mop hairstyle (dense scalloped curls across crown, temples, and curved forehead fringe)
    const g = p.g;
    // Outer scalloped silhouette: dense overlapping curly puffs forming a thick rounded cap
    const outerPuffs = [
      [-0.98, -0.24, 15], [-0.94, -0.48, 17], [-0.78, -0.72, 19],
      [-0.50, -0.90, 20], [-0.18, -0.98, 21], [0.16, -0.98, 21],
      [0.48, -0.90, 20], [0.76, -0.72, 19], [0.94, -0.48, 17],
      [0.98, -0.24, 15],
    ];
    for (const [rx, ry, r] of outerPuffs) {
      p.ell(cx + rx * H.a, hc + ry * H.b, r * u, r * 0.92 * u, col, 3.0 * u);
    }
    // Inner solid crown fill to unify the curly silhouette cleanly
    const cap = ellPts(cx, hc - H.b * 0.46, H.a * 1.00, H.b * 0.62, 172, 368, 0, 28);
    p.gradFill(cap, col, shCol, rad(-115));
    // Soft scalloped curly forehead fringe puffs hugging cleanly above the brows (no double-line seam)
    const fringePuffs = [
      [-0.84, -0.34, 13], [-0.58, -0.44, 14], [-0.30, -0.50, 14],
      [0.00, -0.52, 15], [0.30, -0.50, 14], [0.58, -0.44, 14],
      [0.84, -0.34, 13],
    ];
    for (const [rx, ry, r] of fringePuffs) {
      p.ell(cx + rx * H.a, hc + ry * H.b, r * u, r * 0.76 * u, col, 2.4 * u);
    }
    // Re-fill upper interior crown over the top half of fringe puffs so only the bottom scalloped curl edge shows
    const innerCap = ellPts(cx, hc - H.b * 0.50, H.a * 0.94, H.b * 0.56, 175, 365, 0, 28);
    p.gradFill(innerCap, col, shCol, rad(-115));
    // Hand-drawn curly coil texture loops inside the mop
    const coils = [
      [-0.62, -0.62, 9], [-0.32, -0.76, 10], [0.02, -0.82, 10],
      [0.36, -0.76, 10], [0.64, -0.60, 9], [-0.46, -0.52, 8],
      [-0.12, -0.62, 9], [0.22, -0.62, 9], [0.52, -0.50, 8],
    ];
    g.save();
    for (const [rx, ry, r] of coils) {
      p.stroke(ellPts(cx + rx * H.a, hc + ry * H.b, r * u, r * 0.78 * u, 190, 355, 0, 10), 2.0 * u, shCol);
    }
    g.restore();
    // Soft highlight curl accents near upper crown
    for (const [rx, ry, r] of [[-0.36, -0.78, 8], [0.02, -0.84, 9], [0.34, -0.74, 8]]) {
      p.stroke(ellPts(cx + rx * H.a, hc + ry * H.b, r * u, r * 0.65 * u, 200, 310, 0, 8), 2.4 * u, hiCol);
    }
  } else if (style === "messyBangs") {
    const cap = ellPts(cx, hc - H.b * 0.36, H.a * 1.05, H.b * 0.68, 175, 365, 0, 28);
    p.gradFill(cap, col, shCol, rad(-115));
    p.poly(cap, null, 3.0 * u);
    // Layered shaggy forehead bangs + side tufts
    const bangs = [
      [cx - H.a * 1.02, hc - H.b * 0.26],
      [cx - H.a * 0.72, hc - H.b * 0.14],
      [cx - H.a * 0.44, hc - H.b * 0.38],
      [cx - H.a * 0.14, hc - H.b * 0.12],
      [cx + H.a * 0.16, hc - H.b * 0.36],
      [cx + H.a * 0.48, hc - H.b * 0.16],
      [cx + H.a * 0.76, hc - H.b * 0.36],
      [cx + H.a * 1.02, hc - H.b * 0.24],
      [cx + H.a * 0.84, hc - H.b * 0.56],
      [cx - H.a * 0.84, hc - H.b * 0.56],
    ];
    p.poly(bangs, col, 2.4 * u);
    drawSheen(0.54, 0.18, -0.64);
  } else if (style === "bun") {
    const bx = cx - 4 * u * effFacing, by = topY - 14 * u;
    p.ell(bx, by, 19 * u, 16 * u, col, 3.0 * u);
    p.stroke(ellPts(bx - 4 * u, by - 4 * u, 10 * u, 6 * u, 200, 310, 0, 10), 2.6 * u, hiCol);
    p.band([[bx - 16 * u, topY - 1 * u], [bx + 16 * u, topY - 1 * u]], "#e05353", 5.5 * u, 1.8 * u, "round");
    const cap = ellPts(cx, hc - H.b * 0.35, H.a * 1.03, H.b * 0.66, 182, 358, 0, 28);
    p.gradFill(cap, col, shCol, rad(-115));
    p.poly(cap, null, 3.0 * u);
    // Soft parted bangs
    p.stroke([[cx, hc - H.b * 0.90], [cx - 6 * u, hc - H.b * 0.44]], 2.0 * u, shCol);
    drawSheen(0.50, 0.18, -0.60);
  } else if (style === "ponytail") {
    const dir = effFacing >= 0 ? -1 : 1;
    const px = cx + dir * (H.a * 0.94);
    const tail = [
      [px, hc - 16 * u],
      [px + dir * 22 * u, hc - 10 * u],
      [px + dir * 32 * u, hc + 10 * u],
      [px + dir * 24 * u, hc + 36 * u],
      [px + dir * 10 * u, hc + 24 * u],
      [px + dir * 8 * u, hc + 4 * u],
    ];
    p.gradFill(tail, col, shCol, rad(-115));
    p.poly(tail, null, 2.8 * u);
    p.ell(px + dir * 4 * u, hc - 10 * u, 6.5 * u, 6.5 * u, "#ffd166", 2.0 * u);
    const cap = ellPts(cx, hc - H.b * 0.36, H.a * 1.03, H.b * 0.65, 182, 358, 0, 28);
    p.gradFill(cap, col, shCol, rad(-115));
    p.poly(cap, null, 3.0 * u);
    drawSheen(0.52, 0.18, -0.62);
  } else if (style === "curly") {
    const puffs = [[-40, -18, 17], [-28, -38, 18], [-6, -46, 19], [18, -42, 18], [36, -28, 17], [43, -8, 15], [-43, -2, 15]];
    for (const [dx, dy, r] of puffs) p.ell(cx + dx * u, hc + dy * u, r * u, r * u, col, 2.8 * u);
    for (const [dx, dy] of [[-24, -34], [2, -40], [24, -30]]) {
      p.stroke(ellPts(cx + dx * u, hc + dy * u, 9 * u, 7 * u, 200, 320, 0, 10), 2.4 * u, hiCol);
    }
  } else if (style === "afro") {
    // Top afro hairline cap + curl texture (big outer halo is drawn behind face skin in romanFront)
    const cap = ellPts(cx, hc - H.b * 0.42, H.a * 1.02, H.b * 0.56, 185, 355, 0, 24);
    p.gradFill(cap, col, shCol, rad(-115));
    p.poly(cap, null, 2.8 * u);
    for (const [dx, dy] of [[-36, -60], [0, -72], [36, -58], [-54, -22], [54, -22]]) {
      p.stroke(ellPts(cx + dx * u, hc + dy * u, 11 * u, 8 * u, 195, 325, 0, 10), 2.4 * u, shCol);
    }
    drawSheen(0.68, 0.24, -0.86);
  } else if (style === "wild") {
    for (const s of [-1, 1]) {
      const tuft = [
        [cx + s * H.a * 0.78, hc - 20 * u],
        [cx + s * (H.a + 28 * u), hc - 38 * u],
        [cx + s * (H.a + 10 * u), hc - 16 * u],
        [cx + s * (H.a + 32 * u), hc - 2 * u],
        [cx + s * (H.a + 10 * u), hc + 10 * u],
        [cx + s * (H.a + 22 * u), hc + 26 * u],
        [cx + s * H.a * 0.85, hc + 16 * u],
      ];
      p.gradFill(tuft, col, shCol, rad(-115));
      p.poly(tuft, null, 2.8 * u);
    }
    const top = [[cx - 24 * u, topY + 2 * u], [cx - 10 * u, topY - 26 * u], [cx + 4 * u, topY - 4 * u], [cx + 18 * u, topY - 24 * u], [cx + 28 * u, topY + 4 * u]];
    p.gradFill(top, col, shCol, rad(-115));
    p.poly(top, null, 2.8 * u);
  } else if (style === "bob") {
    const cap = ellPts(cx, hc - H.b * 0.32, H.a * 1.07, H.b * 0.70, 180, 360, 0, 28);
    p.gradFill(cap, col, shCol, rad(-115));
    p.poly(cap, null, 3.0 * u);
    for (const s of [-1, 1]) {
      const side = [[cx + s * H.a * 0.82, hc - H.b * 0.35], [cx + s * H.a * 1.12, hc - H.b * 0.35], [cx + s * H.a * 1.08, hc + H.b * 0.56], [cx + s * H.a * 0.80, hc + H.b * 0.48]];
      p.gradFill(side, col, shCol, rad(-115));
      p.poly(side, null, 2.8 * u);
    }
    drawSheen(0.58, 0.18, -0.60);
  } else if (style === "longWave") {
    for (const s of [-1, 1]) {
      const wave = [
        [cx + s * H.a * 0.82, hc - H.b * 0.42],
        [cx + s * H.a * 1.16, hc - H.b * 0.10],
        [cx + s * H.a * 1.24, hc + H.b * 0.55],
        [cx + s * H.a * 1.10, hc + H.b * 1.18],
        [cx + s * H.a * 0.76, hc + H.b * 1.06],
        [cx + s * H.a * 0.86, hc + H.b * 0.35],
      ];
      p.gradFill(wave, col, shCol, rad(-115));
      p.poly(wave, null, 2.8 * u);
    }
    const cap = ellPts(cx, hc - H.b * 0.34, H.a * 1.08, H.b * 0.68, 178, 362, 0, 28);
    p.gradFill(cap, col, shCol, rad(-115));
    p.poly(cap, null, 3.0 * u);
    drawSheen(0.58, 0.20, -0.62);
  } else if (style === "braids") {
    const cap = ellPts(cx, hc - H.b * 0.34, H.a * 1.05, H.b * 0.66, 180, 360, 0, 28);
    p.gradFill(cap, col, shCol, rad(-115));
    p.poly(cap, null, 3.0 * u);
    for (const s of [-1, 1]) {
      const bx = cx + s * H.a * 0.98;
      for (let k = 0; k < 4; k++) {
        p.ell(bx + s * (k % 2 ? 3 : -2) * u, hc + (10 + k * 18) * u, 10 * u, 11 * u, col, 2.4 * u);
      }
      p.ell(bx, hc + 82 * u, 6.5 * u, 6.5 * u, "#ff595e", 1.8 * u);
    }
    drawSheen(0.52, 0.18, -0.60);
  } else if (style === "fade") {
    // Tapered sides + crisp textured top volume
    const top = [
      [cx - H.a * 0.92, hc - H.b * 0.42],
      [cx - H.a * 0.88, topY - 12 * u],
      [cx - H.a * 0.25, topY - 18 * u],
      [cx + H.a * 0.55, topY - 16 * u],
      [cx + H.a * 0.94, topY - 4 * u],
      [cx + H.a * 0.92, hc - H.b * 0.42],
      [cx + H.a * 0.52, hc - H.b * 0.50],
      [cx - H.a * 0.52, hc - H.b * 0.50],
    ];
    p.gradFill(top, col, shCol, rad(-115));
    p.poly(top, null, 3.0 * u);
    // Subtle fade gradient lines at temples
    for (const s of [-1, 1]) {
      p.stroke([[cx + s * H.a * 0.94, hc - H.b * 0.40], [cx + s * H.a * 0.96, hc - H.b * 0.12]], 4.0 * u, shCol);
    }
    drawSheen(0.48, 0.14, -0.72);
  } else if (style === "pompadour") {
    const pomp = [
      [cx - H.a * 0.96, hc - H.b * 0.34],
      [cx - H.a * 0.92, topY - 12 * u],
      [cx - H.a * 0.30, topY - 34 * u],
      [cx + H.a * 0.62, topY - 32 * u],
      [cx + H.a * 1.12, topY - 10 * u],
      [cx + H.a * 0.98, hc - H.b * 0.34],
      [cx + H.a * 0.35, hc - H.b * 0.52],
      [cx - H.a * 0.55, hc - H.b * 0.48],
    ];
    p.gradFill(pomp, col, shCol, rad(-115));
    p.poly(pomp, null, 3.2 * u);
    p.stroke(curve([cx - H.a * 0.55, topY - 16 * u], [cx + H.a * 0.18, topY - 26 * u], [cx + H.a * 0.85, topY - 8 * u]), 4.2 * u, hiCol);
  } else if (style === "sidePart") {
    const pts = [
      [cx - H.a * 1.03, hc - H.b * 0.30],
      [cx - H.a * 0.90, topY - 6 * u],
      [cx - H.a * 0.15, topY - 14 * u],
      [cx + H.a * 0.74, topY - 6 * u],
      [cx + H.a * 1.03, hc - H.b * 0.28],
      [cx + H.a * 0.52, hc - H.b * 0.48],
      [cx - H.a * 0.24, hc - H.b * 0.32],
      [cx - H.a * 0.76, hc - H.b * 0.48],
    ];
    p.gradFill(pts, col, shCol, rad(-115));
    p.poly(pts, null, 3.0 * u);
    p.stroke([[cx - H.a * 0.28, topY - 10 * u], [cx - H.a * 0.22, hc - H.b * 0.36]], 2.2 * u, shCol);
    drawSheen(0.50, 0.16, -0.66);
  }
}

/**
 * Multi-view, lip-synced 2D cartoon character with 25 archetype outfits, 8 hairstyles,
 * 20+ expressive arm poses, and 9 handheld props.
 * L / R accept empty-handed acting poses by default ("hang", "point", "shrug", "panic", "thinking", "salute", "fistPump", "clap", "facepalm", "wave", "hip", "up", "cross", "thumb", "slump", "handsBehind").
 * Optional handheld props ("clipboard", "coffee", "magnifier", "mic", "gavel", "flask", "phone", "wrench", "paper", "coin", "pandesal") or { pose, prop } should ONLY be passed when explicitly required by the script or visual plan.
 */
export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? (OUTFITS[key] || OUTFITS.civA) : key;
  const {
    expr = "neutral", mouth = null, view = "front", squash = 1, sway = 0,
    blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = O.spear ? "spear" : "hang",
    tilt = 0, headTilt = 0, bob = 0, nohelmet = false, light = rad(-120), web = false, step = 0,
  } = opts;
  const isBack = view === "back";
  const effFacing = isBack ? 0 : (view === "threeQuarter" ? (facing || 1) * 0.82 : facing);
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, 118, effFacing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = O.pants || mix(O.tunic, INK, 0.62);
  const armCol = O.labCoat ? "#d4dde8" : mix(O.tunic, INK, 0.34);
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";

  const g = p.g;
  g.save();
  if (squash !== 1 || sway !== 0) {
    const sx = 1 / Math.sqrt(Math.max(0.65, squash)), sy = squash;
    g.translate(cx, sole);
    g.rotate(rad(sway));
    g.scale(sx, sy);
    g.translate(-cx, -sole);
  }

  p.rot = null;
  if (O.cape) {
    const sw = sway * 10 * u;
    const cp = [[cx - 0.48 * W, chin + 0.08 * HH], [cx + 0.48 * W, chin + 0.08 * HH], [cx + 0.62 * W + sw, sole - 0.55 * HH], [cx + 0.2 * W + sw, sole - 0.45 * HH], [cx - 0.2 * W + sw, sole - 0.5 * HH], [cx - 0.62 * W + sw, sole - 0.55 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }
  const dress = !!O.dress;
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * 22 * u, fy = sole - 4 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 6.2 * u, legCol);
    const sandal = O.helmet ? LEATHER : "#2b2430";
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 14 * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 14 * u, fy + 0.5 * u]], 7.5 * u, sandal);
    if (O.helmet) for (let k = 1; k <= 3; k++) p.stroke([[fx - 4 * u, fy - k * 0.07 * HH], [fx + 4 * u, fy - k * 0.07 * HH - 2 * u]], 2 * u, LEATHER);
  }
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * effFacing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * effFacing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const PROP_POSES = new Set(["clipboard", "coffee", "magnifier", "mic", "gavel", "flask", "phone", "wrench", "paper", "coin", "pandesal"]);
  const normArm = (spec) => {
    if (typeof spec === "string") return { pose: PROP_POSES.has(spec) ? "holdProp" : spec, prop: PROP_POSES.has(spec) ? spec : null };
    if (spec && typeof spec === "object") return { pose: spec.pose || "hang", prop: spec.prop || null };
    return { pose: "hang", prop: null };
  };
  const arm = (side, rawSpec) => {
    const { pose, prop } = normArm(rawSpec);
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "spear": return { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false, prop };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.12 * HH]], front: false, finger: true, prop };
      case "up": return { pts: [s, [X(16), s[1] - 0.28 * HH], [X(26), s[1] - 0.78 * HH]], front: false, prop };
      case "fistPump": return { pts: [s, [X(24), s[1] - 0.26 * HH], [X(30), s[1] - 0.82 * HH]], front: false, sparkle: true, prop };
      case "salute": return { pts: [s, [X(32), s[1] - 0.08 * HH], [cx + side * (H.a * 0.72), hc - 22 * u]], front: true, prop };
      case "thinking": return { pts: [s, [X(22), s[1] + 0.24 * HH], [cx + side * 10 * u, chin + 2 * u]], front: true, prop };
      case "clap": {
        const w = Math.abs(Math.sin((opts.wv || 0) * 2.2)) * 12 * u;
        return { pts: [s, [X(10), s[1] + 0.34 * HH], [tcx + side * (6 * u + w), s[1] + 0.24 * HH]], front: true, clap: w < 4 * u, prop };
      }
      case "typing": return { pts: [s, [X(12), s[1] + 0.34 * HH], [tcx + side * (16 * u), s[1] + 0.36 * HH + Math.sin((opts.wv || 0) * 4 + side) * 5 * u]], front: true, prop };
      case "slump": return { pts: [s, [X(2), s[1] + 0.58 * HH], [X(0), chin + 1.16 * HH]], front: false, prop };
      case "handsBehind": return { pts: [s, [X(14), s[1] + 0.42 * HH], [tcx + side * T.a * 0.4, torsoBot - 0.22 * HH]], front: false, prop };
      case "panic": {
        const wv = Math.sin((opts.wv || 0) * 1.8 + side) * 12 * u;
        return { pts: [s, [X(26), s[1] - 0.22 * HH], [cx + side * (H.a + 18 * u) + wv, hc - 0.25 * HH]], front: false, panic: true, prop };
      }
      case "shrug": return { pts: [s, [X(20), s[1] + 0.28 * HH], [X(46), s[1] - 0.08 * HH]], front: false, openPalm: true, prop };
      case "facepalm": return { pts: [s, [X(24), s[1] + 0.04 * HH], [cx + side * 12 * u, hc - 0.04 * HH]], front: true, prop };
      case "holdProp": return { pts: [s, [X(16), s[1] + 0.32 * HH], [X(34), s[1] + 0.08 * HH]], front: true, prop };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 12 * Math.sin(opts.wv || 0)), s[1] - 0.65 * HH]], front: false, prop };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false, prop };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true, prop };
      case "temple": return { pts: [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], front: false, swirl: true, prop };
      case "lift": return { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]], front: false, prop };
      case "shield": return { pts: [s, [X(4), s[1] + 0.4 * HH], [tcx + side * 0.6 * T.a, torsoBot - 0.1 * HH]], front: true, prop };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true, prop };
      case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; return { pts: [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]], front: false, prop }; }
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false, prop };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true, prop };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false, prop };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawProp = (prop, hx, hy) => {
    if (prop === "clipboard") {
      p.poly(rrect(hx - 14 * u, hy - 24 * u, hx + 14 * u, hy + 8 * u, 3 * u), "#9c663b", 2.2 * u);
      p.poly(rrect(hx - 10 * u, hy - 18 * u, hx + 10 * u, hy + 4 * u, 2 * u), "#f8f9fa", 1.6 * u);
      p.poly(rrect(hx - 5 * u, hy - 26 * u, hx + 5 * u, hy - 19 * u, 2 * u), "#aeb6bf", 1.6 * u);
      for (let ly = -12; ly <= 0; ly += 5) p.stroke([[hx - 6 * u, hy + ly * u], [hx + 6 * u, hy + ly * u]], 1.4 * u, "#5c6f82");
    } else if (prop === "coffee") {
      p.poly(rrect(hx - 9 * u, hy - 14 * u, hx + 9 * u, hy + 6 * u, 3 * u), "#fff8eb", 2.2 * u);
      p.stroke([[hx + 9 * u, hy - 10 * u], [hx + 14 * u, hy - 4 * u], [hx + 9 * u, hy + 2 * u]], 2.4 * u, INK);
      p.stroke([[hx - 3 * u, hy - 18 * u], [hx - 1 * u, hy - 26 * u]], 1.8 * u, "#ffffffcc");
      p.stroke([[hx + 3 * u, hy - 18 * u], [hx + 5 * u, hy - 27 * u]], 1.8 * u, "#ffffffcc");
    } else if (prop === "magnifier") {
      p.stroke([[hx, hy], [hx + 8 * u, hy - 14 * u]], 4.0 * u, "#6e4526");
      p.ell(hx + 14 * u, hy - 24 * u, 13 * u, 13 * u, "#a8e4ff", 3.6 * u);
      p.stroke([[hx + 9 * u, hy - 29 * u], [hx + 14 * u, hy - 29 * u]], 2.2 * u, "#ffffff");
    } else if (prop === "mic") {
      p.stroke([[hx, hy + 4 * u], [hx + 4 * u, hy - 14 * u]], 4.2 * u, "#2a303c");
      p.ell(hx + 5 * u, hy - 20 * u, 8.5 * u, 9.5 * u, "#788596", 2.4 * u);
    } else if (prop === "gavel") {
      p.stroke([[hx, hy + 4 * u], [hx + 14 * u, hy - 16 * u]], 3.6 * u, "#8a5a34");
      p.poly(rrect(hx + 4 * u, hy - 26 * u, hx + 26 * u, hy - 12 * u, 3 * u), "#6e3e1f", 2.2 * u);
    } else if (prop === "flask") {
      p.poly([[hx - 4 * u, hy - 22 * u], [hx + 4 * u, hy - 22 * u], [hx + 13 * u, hy + 4 * u], [hx - 13 * u, hy + 4 * u]], "#d8f3ff", 2.2 * u);
      p.poly([[hx - 9 * u, hy - 6 * u], [hx + 9 * u, hy - 6 * u], [hx + 12 * u, hy + 3 * u], [hx - 12 * u, hy + 3 * u]], "#06d6a0", 0);
      p.dot(hx - 2 * u, hy - 26 * u, 3.2 * u, "#06d6a0");
      p.dot(hx + 4 * u, hy - 32 * u, 2.4 * u, "#80ffdb");
    } else if (prop === "phone") {
      p.poly(rrect(hx - 7 * u, hy - 18 * u, hx + 7 * u, hy + 4 * u, 2.5 * u), "#232a36", 2.0 * u);
      p.poly(rrect(hx - 5 * u, hy - 15 * u, hx + 5 * u, hy + 1 * u, 1.5 * u), "#66d9ff", 0);
    } else if (prop === "wrench") {
      p.stroke([[hx - 4 * u, hy + 6 * u], [hx + 12 * u, hy - 18 * u]], 4.8 * u, "#aeb6bf");
      p.ell(hx + 14 * u, hy - 22 * u, 8 * u, 8 * u, "#cfd7e3", 2.4 * u);
    } else if (prop === "paper") {
      p.poly([[hx - 11 * u, hy - 22 * u], [hx + 13 * u, hy - 18 * u], [hx + 9 * u, hy + 6 * u], [hx - 13 * u, hy + 2 * u]], "#ffffff", 2.0 * u);
      for (let ly = -12; ly <= -2; ly += 5) p.stroke([[hx - 7 * u, hy + ly * u], [hx + 6 * u, hy + (ly + 1) * u]], 1.4 * u, "#788596");
    } else if (prop === "coin") {
      const cyc = hy - 10 * u;
      p.ell(hx, cyc, 11 * u, 11 * u, "#e8b944", 2.4 * u);
      p.ell(hx, cyc, 7 * u, 7 * u, "#dce4ed", 1.6 * u);
      p.dot(hx - 4 * u, cyc - 4 * u, 2.2 * u, "#ffffff");
      for (const [dx, dy] of [[-14, -12], [14, -10], [0, -18]]) {
        p.stroke([[hx + dx * u * 0.65, cyc + dy * u * 0.65], [hx + dx * u, cyc + dy * u]], 1.8 * u, "#fff3b0");
      }
    } else if (prop === "pandesal") {
      p.poly([[hx - 11 * u, hy - 20 * u], [hx + 11 * u, hy - 20 * u], [hx + 13 * u, hy + 6 * u], [hx - 13 * u, hy + 6 * u]], "#c89560", 2.2 * u);
      p.poly([[hx - 12 * u, hy - 24 * u], [hx - 6 * u, hy - 19 * u], [hx, hy - 24 * u], [hx + 6 * u, hy - 19 * u], [hx + 12 * u, hy - 24 * u], [hx + 11 * u, hy - 17 * u], [hx - 11 * u, hy - 17 * u]], "#a87442", 1.8 * u);
      p.ell(hx, hy - 7 * u, 4.5 * u, 4.5 * u, "#c94332", 0);
      p.stroke([[hx - 4 * u, hy - 27 * u], [hx - 2 * u, hy - 35 * u]], 1.8 * u, "#ffffffcc");
      p.stroke([[hx + 4 * u, hy - 28 * u], [hx + 6 * u, hy - 37 * u]], 1.8 * u, "#ffffffcc");
    }
  };
  const drawArm = (a) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.6 * u, armCol);
    const [hx, hy] = a.pts[2];
    p.ell(hx, hy, 6.2 * u, 6.2 * u, skin, 2.4 * u);
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy) || 1; p.stroke([[hx, hy], [hx + dx / l * 16 * u, hy + dy / l * 16 * u]], 2.8 * u, INK); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 12 * u]], 2.8 * u, INK);
    if (a.openPalm) for (const k of [-1, 0, 1]) p.stroke([[hx, hy], [hx + k * 5 * u, hy - 10 * u]], 2.2 * u, INK);
    if (a.panic) for (const k of [-1, 1]) p.stroke([[hx + k * 14 * u, hy - 14 * u], [hx + k * 20 * u, hy - 22 * u]], 2.4 * u, "#ff595e");
    if (a.sparkle) for (const [dx, dy] of [[-14, -14], [14, -14], [0, -22]]) p.stroke([[hx + dx * u * 0.6, hy + dy * u * 0.6], [hx + dx * u, hy + dy * u]], 2.6 * u, "#ffd166");
    if (a.clap) p.stroke([[tcx, hy - 14 * u], [tcx, hy - 24 * u]], 2.4 * u, "#ffd166");
    if (a.prop) drawProp(a.prop, hx, hy);
  };
  if (O.spear && normArm(R).pose === "spear") {
    const [hx, hy] = arms[1].pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 70];
    p.band([s0, s1], old ? "#6d5236" : "#8a5a34", 4.2 * u, 1.4 * u, "round");
    const tip = [[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]];
    p.poly(tip, old ? "#8b7c6a" : "#c9cfd6", 2 * u);
    if (web) cobweb(p, s1[0] - 2 * u, s1[1] + 60 * u, 70 * u, u);
  }
  for (const a of arms) if (!a.front) drawArm(a);
  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, O.dress, mul(O.dress, SH_CLOTH), light);
    if (O.floral) {
      p.clip(dp, () => {
        for (const [fx, fy] of [[-24, 18], [18, 28], [-12, 56], [24, 62], [0, 36]]) {
          p.dot(cx + fx * u, chin + fy * u, 5.5 * u, "#ffd6e0");
          p.dot(cx + fx * u, chin + fy * u, 2.2 * u, "#ffd166");
        }
      });
    }
    p.inkRing(dp, ow, thick);
  }
  if (!dress && O.armor) {
    const skCol = O.pants || O.tunic;
    const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 1.0 * T.a, torsoBot + 0.3 * HH], [tcx - 1.0 * T.a, torsoBot + 0.3 * HH]];
    p.gradFill(sk, skCol, mul(skCol, SH_CLOTH), light); p.poly(sk, null, ow * 0.8);
    for (let i = -3; i <= 3; i++) { const x = tcx + i * 0.27 * T.a, st = [[x - 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot + 0.22 * HH], [x - 9 * u, torsoBot + 0.22 * HH]]; p.poly(st, old ? "#5e4632" : LEATHER, 1.6 * u); }
  }
  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.armor) {
      const top = chin - 0.1 * HH, bot = torsoBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0 + 3 * u], [tcx + 1.5 * T.a, y1 + 3 * u], [tcx - 1.5 * T.a, y1]], c, 1.8 * u);
      }
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.2 * HH], [tcx + 1.4 * T.a, torsoBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
      for (let i = -2; i <= 2; i++) p.dot(tcx + i * 0.3 * T.a, torsoBot - 0.2 * HH, 2.4 * u, BRASS);
    } else if (!isBack) {
      if (O.labCoat) {
        p.poly([[tcx - 1.2 * T.a, chin], [tcx - 0.18 * T.a, chin], [tcx - 0.14 * T.a, torsoBot + 0.1 * HH], [tcx - 1.2 * T.a, torsoBot + 0.1 * HH]], "#f7f9fc", 2.0 * u);
        p.poly([[tcx + 0.18 * T.a, chin], [tcx + 1.2 * T.a, chin], [tcx + 1.2 * T.a, torsoBot + 0.1 * HH], [tcx + 0.14 * T.a, torsoBot + 0.1 * HH]], "#f7f9fc", 2.0 * u);
      }
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], O.apron ? "#5a3b2a" : "#2b2430", 0.055 * HH, 1.2 * u);
      if (O.toga) p.band([[tcx - 1.0 * T.a, chin - 0.1 * HH], [tcx + 1.1 * T.a, torsoBot - 0.1 * HH]], O.toga, 0.16 * HH, 1.6 * u);
      if (O.apron) p.poly([[tcx - 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.6 * T.a, torsoBot + 0.2 * HH], [tcx - 0.6 * T.a, torsoBot + 0.2 * HH]], O.apron, 1.6 * u);
      p.stroke([[tcx - 0.22 * T.a, chin + 0.02 * HH], [tcx, chin + 0.18 * HH], [tcx + 0.22 * T.a, chin + 0.02 * HH]], 2.2 * u);
    }
  });
  p.inkRing(tp, ow, thick);
  if (O.armor) for (const s of [-1, 1]) {
    const sp = ellPts(tcx + s * 0.72 * T.a, chin + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, s * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  for (const a of arms) if (a.front) drawArm(a);
  if (O.shield && normArm(L).pose === "shield") {
    const sx = tcx - 0.55 * T.a, sy = torsoBot + 0.05 * HH, sw = 0.36 * W, sh = 0.78 * HH;
    const sp = rrect(sx - sw, sy - sh, sx + sw, sy + sh, 8 * u);
    p.gradFill(sp, "#c0302c", "#7d1d22", light);
    p.clip(sp, () => {
      p.band([[sx - sw, sy], [sx + sw, sy]], BRASS, 6 * u, 1.2 * u);
      p.band([[sx, sy - sh], [sx, sy + sh]], BRASS, 6 * u, 1.2 * u);
    });
    p.ell(sx, sy, 13 * u, 13 * u, "#e6c068", 2.2 * u);
    p.inkRing(sp, ow, thick);
  }
  if (!isBack && O.tie) {
    const tx = tcx + 2 * u * effFacing, ty = chin + 0.08 * HH;
    p.poly([[tx - 5 * u, ty], [tx + 5 * u, ty], [tx + 8 * u, ty + 0.52 * HH], [tx, ty + 0.66 * HH], [tx - 8 * u, ty + 0.52 * HH]], O.tie, 2.2 * u);
  }
  if (!isBack && O.bowtie) {
    const tx = tcx + 2 * u * effFacing, ty = chin + 0.12 * HH;
    p.poly([[tx - 14 * u, ty - 7 * u], [tx, ty], [tx - 14 * u, ty + 7 * u]], O.bowtie, 2.0 * u);
    p.poly([[tx + 14 * u, ty - 7 * u], [tx, ty], [tx + 14 * u, ty + 7 * u]], O.bowtie, 2.0 * u);
    p.ell(tx, ty, 4 * u, 4 * u, O.bowtie, 1.8 * u);
  }
  if (!isBack && O.stethoscope) {
    p.stroke(curve([tcx - 20 * u, chin + 6 * u], [tcx, chin + 46 * u], [tcx + 20 * u, chin + 6 * u]), 3.6 * u, "#2a3545");
    p.ell(tcx, chin + 44 * u, 7 * u, 7 * u, "#cfd7e3", 2.2 * u);
  }
  if (!isBack && O.badge) {
    const bx = tcx + 0.45 * T.a, by = chin + 0.34 * HH;
    p.poly(rrect(bx - 8 * u, by - 9 * u, bx + 8 * u, by + 9 * u, 2.5 * u), O.badge, 2.0 * u);
    p.stroke([[bx - 4 * u, by - 2 * u], [bx + 4 * u, by - 2 * u]], 1.8 * u, "#241726");
  }
  if (!isBack && O.backpack) {
    for (const s of [-1, 1]) {
      const sx = tcx + s * 0.56 * T.a;
      p.band([[sx, chin + 0.04 * HH], [sx + s * 3 * u, torsoBot - 0.14 * HH]], O.backpack, 9 * u, 2.0 * u, "round");
    }
  }
  if (!isBack && O.bimpo) {
    // Classic Filipino jeepney driver white "good-morning" towel draped over one shoulder
    const bx = tcx - 0.52 * T.a, by = chin + 0.05 * HH;
    p.poly(rrect(bx - 12 * u, by, bx + 11 * u, by + 0.56 * HH, 4 * u), O.bimpo, 2.2 * u);
    p.stroke([[bx - 10 * u, by + 0.42 * HH], [bx + 9 * u, by + 0.42 * HH]], 2.6 * u, "#d93829");
    p.stroke([[bx - 10 * u, by + 0.49 * HH], [bx + 9 * u, by + 0.49 * HH]], 2.0 * u, "#3a6ea5");
  }
  if (O.rimHighlight) {
    p.stroke(tp, 3.0 * u, O.rimHighlight);
  }
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  if (helmet) galea(p, H, cx, hc, light, thick, ow, old, u);
  const hp = blobPts(cx, hc, H);
  if (isBack) {
    p.shadedFill(hp, O.hair || "#3b2a20", mul(O.hair || "#3b2a20", [0.68, 0.65, 0.7]), light, H.a);
    p.inkRing(hp, ow, thick);
  } else {
    if (O.hairStyle === "afro" && !helmet) {
      const afCol = O.hair || "#1c1715";
      const afPts = blobPts(cx, hc - H.b * 0.30, { a: H.a * 1.44, b: H.b * 1.18, nTop: 2.1, nBot: 2.2, egg: -0.08, asym: 0, rot: 0, noise: 0.04, seed: 19 });
      p.gradFill(afPts, afCol, mul(afCol, [0.72, 0.70, 0.78]), rad(-115));
      p.poly(afPts, null, 3.2 * u);
    } else if (O.hair && !helmet && O.hairStyle !== "bald") { const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.inkRing(hp, ow, thick);
    if (helmet) {
      const bandY = hc - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
      p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
      p.poly(bp, null, ow * 0.9);
      p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
      cheeks(p, H, cx, hc, light, ow, old, u);
    } else if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: O.tunic }, hp, H, cx, hc, light, seed, effFacing, false);
    else if (O.hairStyle) drawHairStyle(p, O.hairStyle, O.hair || "#3b2a20", H, cx, hc, effFacing, u);
    else if (O.hair) hatOn(p, { hat: "hair", hair: O.hair, jacket: O.tunic }, hp, H, cx, hc, light, seed, effFacing, false);

    if (O.beard) {
      const bd = blobPts(cx + 6 * u * effFacing, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
      p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
      p.inkRing(bd, ow * 0.8, thick);
    }
    const safeExpr = FACE[expr] ? expr : "neutral";
    faceFront(p, cx, hc, W, safeExpr, effFacing, look, lid, helmet, skin, O.beard ? O.beard : O.moustache, !!O.stout);
    const hasViseme = typeof mouth === "string" && mouth.trim() !== "" && mouth !== "none" && mouth !== "null";
    if (hasViseme) {
      const mx = cx + 8 * u * effFacing, my = hc + 22 * u;
      p.ell(mx, my + 1 * u, 15 * u, 11 * u, O.beard || skin, 0);
      drawViseme(p, mx, my, u, mouth);
    } else if (!VALID_BASE_MOUTHS.has(FACE[safeExpr].mouth)) {
      const mx = cx + 8 * u * effFacing, my = hc + 22 * u;
      drawViseme(p, mx, my, u, FACE[safeExpr].mouth || "closed");
    }
    if (O.brows) for (const s of [-1, 1]) p.ell(cx + 7 * u * effFacing + s * 14 * u, hc - 20 * u, 11 * u, 5 * u, O.brows, 2 * u);
    if (O.hood) {
      const hoodPts = [
        [cx - H.a * 1.18, chin + 8 * u],
        [cx - H.a * 1.12, hc - H.b * 0.55],
        [cx, hc - H.b * 1.24],
        [cx + H.a * 1.12, hc - H.b * 0.55],
        [cx + H.a * 1.18, chin + 8 * u],
        [cx + H.a * 0.84, chin + 4 * u],
        [cx + H.a * 0.86, hc - H.b * 0.35],
        [cx, hc - H.b * 0.82],
        [cx - H.a * 0.86, hc - H.b * 0.35],
        [cx - H.a * 0.84, chin + 4 * u],
      ];
      p.poly(hoodPts, O.hood, 3.2 * u);
      if (O.rimHighlight) p.stroke(hoodPts.slice(0, 5), 2.8 * u, O.rimHighlight);
    }
    const gEyeCol = opts.glowEyes === true ? "#ffaa22" : (opts.glowEyes || O.glowEyes);
    if (gEyeCol) {
      const gx = cx + 7 * u * effFacing;
      for (const s of [-1, 1]) {
        p.ell(gx + s * 14 * u, hc - 6 * u, 8.5 * u, 4.8 * u, gEyeCol, 0);
        p.dot(gx + s * 14 * u, hc - 6 * u, 2.6 * u, "#fffbe6");
      }
    }

    // Eyewear: glasses, sunglasses, monocle
    if (O.glasses || O.sunglasses) {
      const gx = cx + 7 * u * effFacing;
      for (const s of [-1, 1]) {
        if (O.sunglasses) {
          p.poly(rrect(gx + s * 14 * u - 12 * u, hc - 14 * u, gx + s * 14 * u + 12 * u, hc + 2 * u, 4 * u), "#1a1f29", 2.8 * u);
          p.stroke([[gx + s * 14 * u - 7 * u, hc - 10 * u], [gx + s * 14 * u - 1 * u, hc - 3 * u]], 2.2 * u, "rgba(255,255,255,0.45)");
        } else {
          p.g.save(); p.g.strokeStyle = "#241726"; p.g.lineWidth = 3.2 * u;
          p.g.beginPath(); p.g.arc(gx + s * 14 * u, hc - 6 * u, 11 * u, 0, Math.PI * 2); p.g.stroke();
          p.g.strokeStyle = "rgba(255,255,255,0.55)"; p.g.lineWidth = 2 * u;
          p.g.beginPath(); p.g.arc(gx + s * 14 * u, hc - 6 * u, 7.5 * u, -2.4, -1.5); p.g.stroke();
          p.g.restore();
        }
      }
      p.stroke([[gx - 3 * u, hc - 6 * u], [gx + 3 * u, hc - 6 * u]], 2.8 * u, "#241726");
    }
    if (O.monocle) {
      const mx = cx + 7 * u * effFacing + 14 * u;
      p.g.save(); p.g.strokeStyle = BRASS; p.g.lineWidth = 3.2 * u;
      p.g.beginPath(); p.g.arc(mx, hc - 6 * u, 11 * u, 0, Math.PI * 2); p.g.stroke();
      p.g.restore();
      p.stroke([[mx + 10 * u, hc - 2 * u], [mx + 16 * u, hc + 32 * u]], 1.8 * u, BRASS);
    }

    // Headgear: headset, chefHat, crown, topHat, hardHat, detectiveHat, pirateHat, gradCap, spaceHelmet
    if (O.headset) {
      const hx0 = cx - H.a * 0.96, hy0 = hc + 2 * u;
      p.stroke(ellPts(cx, hc - 4 * u, H.a * 1.03, H.b * 1.04, 195, 345, 0, 24), 4.2 * u, "#2b303a");
      p.ell(hx0, hy0, 8 * u, 13 * u, "#3c4654", 2.4 * u);
      p.stroke([[hx0 + 2 * u, hy0 + 9 * u], [cx - 10 * u, hc + 21 * u]], 3.0 * u, "#241726");
      p.ell(cx - 8 * u, hc + 22 * u, 4.5 * u, 3.2 * u, "#241726", 0);
    }
    if (O.chefHat) {
      const cyh = hc - H.b * 0.92;
      for (const dx of [-18, 0, 18]) p.ell(cx + dx * u, cyh - 22 * u, 18 * u, 17 * u, "#ffffff", 2.6 * u);
      p.poly(rrect(cx - 28 * u, cyh - 14 * u, cx + 28 * u, cyh + 6 * u, 4 * u), "#f5f4f0", 2.6 * u);
    }
    if (O.crown) {
      const cyh = hc - H.b * 0.85;
      p.poly([[cx - 28 * u, cyh + 4 * u], [cx - 32 * u, cyh - 24 * u], [cx - 12 * u, cyh - 10 * u], [cx, cyh - 30 * u], [cx + 12 * u, cyh - 10 * u], [cx + 32 * u, cyh - 24 * u], [cx + 28 * u, cyh + 4 * u]], "#ffd166", 3.0 * u);
      p.dot(cx, cyh - 10 * u, 4.2 * u, "#d93829");
      p.dot(cx - 18 * u, cyh - 6 * u, 3.4 * u, "#4cc9f0");
      p.dot(cx + 18 * u, cyh - 6 * u, 3.4 * u, "#4cc9f0");
    }
    if (O.topHat) {
      const cyh = hc - H.b * 0.78;
      p.poly(rrect(cx - 26 * u, cyh - 42 * u, cx + 26 * u, cyh, 4 * u), "#232630", 3.0 * u);
      p.poly(rrect(cx - 26 * u, cyh - 10 * u, cx + 26 * u, cyh - 2 * u, 2 * u), "#c9342b", 1.8 * u);
      p.poly(rrect(cx - 40 * u, cyh - 3 * u, cx + 40 * u, cyh + 6 * u, 3 * u), "#232630", 3.0 * u);
    }
    if (O.hardHat) {
      const cyh = hc - H.b * 0.42;
      const dome = ellPts(cx, cyh, H.a * 1.06, H.b * 0.70, 180, 360, 0, 32);
      p.poly(dome, typeof O.hardHat === "string" ? O.hardHat : "#ffd166", 3.2 * u);
      p.poly(rrect(cx - H.a * 1.18, cyh - 4 * u, cx + H.a * 1.18, cyh + 6 * u, 3 * u), typeof O.hardHat === "string" ? O.hardHat : "#ffd166", 3.0 * u);
      p.poly(rrect(cx - 7 * u, cyh - H.b * 0.72, cx + 7 * u, cyh - 4 * u, 3 * u), "#e6b83c", 2.2 * u);
    }
    if (O.detectiveHat) {
      const cyh = hc - H.b * 0.65;
      p.poly([[cx - 32 * u, cyh], [cx - 24 * u, cyh - 26 * u], [cx, cyh - 22 * u], [cx + 24 * u, cyh - 26 * u], [cx + 32 * u, cyh]], "#9c7a52", 3.0 * u);
      p.poly(rrect(cx - 30 * u, cyh - 7 * u, cx + 30 * u, cyh, 2 * u), "#593d28", 1.8 * u);
      p.poly(rrect(cx - 44 * u, cyh - 2 * u, cx + 44 * u, cyh + 6 * u, 4 * u), "#8a6842", 2.8 * u);
    }
    if (O.pirateHat) {
      const cyh = hc - H.b * 0.72;
      p.poly([[cx - 46 * u, cyh + 4 * u], [cx - 28 * u, cyh - 28 * u], [cx, cyh - 36 * u], [cx + 28 * u, cyh - 28 * u], [cx + 46 * u, cyh + 4 * u], [cx, cyh - 2 * u]], "#242830", 3.2 * u);
      p.ell(cx, cyh - 14 * u, 8 * u, 8 * u, "#f5f4f0", 2.0 * u);
    }
    if (O.gradCap) {
      const cyh = hc - H.b * 0.82;
      p.poly([[cx - 44 * u, cyh - 8 * u], [cx, cyh - 22 * u], [cx + 44 * u, cyh - 8 * u], [cx, cyh + 6 * u]], "#232a3b", 3.0 * u);
      p.stroke([[cx + 38 * u, cyh - 6 * u], [cx + 42 * u, cyh + 18 * u]], 2.8 * u, "#ffd166");
      p.dot(cx + 42 * u, cyh + 20 * u, 4 * u, "#ffd166");
    }
    if (O.spaceHelmet) {
      p.g.save();
      p.g.fillStyle = "rgba(180, 232, 255, 0.22)";
      p.g.strokeStyle = "#dce6f2"; p.g.lineWidth = 5 * u;
      p.g.beginPath(); p.g.arc(cx, hc, H.a * 1.32, 0, Math.PI * 2); p.g.fill(); p.g.stroke();
      p.g.strokeStyle = "rgba(255,255,255,0.65)"; p.g.lineWidth = 4 * u;
      p.g.beginPath(); p.g.arc(cx, hc, H.a * 1.12, -2.5, -1.7); p.g.stroke();
      p.g.restore();
      p.poly(rrect(cx - H.a * 0.95, chin - 2 * u, cx + H.a * 0.95, chin + 12 * u, 5 * u), "#dce6f2", 2.8 * u);
    }
  }
  g.restore();
};

export const fxSweat = (p, f) => {
  const k = Math.min(1, (f % 18) / 14);
  for (const [x, y, s] of [[150, 220 + k * 55, 1], [190, 255 + k * 45, 0.72]]) {
    const pts = [[x, y - 34 * s], [x + 17 * s, y + 6 * s], [x, y + 24 * s], [x - 17 * s, y + 6 * s]];
    p.poly(pts, "#8fd6ff", 4.5); p.dot(x - 5 * s, y, 4.5 * s, "#fff");
  }
};
export const fxSnore = (p, f) => {
  const g = p.g; g.save(); g.font = "900 72px 'DejaVu Sans',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  for (let i = 0; i < 3; i++) {
    const t = ((f / 36 + i / 3) % 1);
    const x = 120 + t * 200, y = 440 - t * 340, s = 0.55 + t * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.sin(t * Math.PI);
    g.lineWidth = 10; g.strokeStyle = INK; g.strokeText("Z", 0, 0);
    g.fillStyle = "#fff8dc"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
export const fxCrack = (p, f) => {
  const n = Math.min(4, Math.floor(f / 4) + 1);
  for (let i = 0; i < n; i++) {
    const a = -2.2 + i * 0.9;
    const x1 = 220 + Math.cos(a) * 140, y1 = 260 + Math.sin(a) * 140;
    const xm = (220 + x1) / 2 + Math.sin(i * 4) * 28, ym = (260 + y1) / 2 + Math.cos(i * 4) * 28;
    p.stroke([[220, 260], [xm, ym], [x1, y1]], 10, "#241726");
  }
};
export const fxSpeechBubble = (p, text, bg = "#fff4d9", fg = "#1e1626") => {
  const g = p.g; g.save();
  const pts = rrect(36, 90, 404, 240, 32);
  p.poly(pts, bg, 8);
  p.poly([[180, 236], [225, 298], [248, 236]], bg, 8);
  g.font = "900 58px 'DejaVu Sans',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = fg; g.fillText(text, 220, 165);
  g.restore();
};
export const fxLightbulb = (p, f) => {
  const pulse = 1 + Math.sin(f * 0.35) * 0.08;
  p.ell(220, 210, 62 * pulse, 68 * pulse, "#ffe45e", 7);
  p.poly(rrect(190, 268, 250, 306, 8), "#aeb6bf", 6);
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI * 0.85 + (i / 5) * Math.PI * 0.7;
    p.stroke([[220 + Math.cos(a) * 86, 210 + Math.sin(a) * 86], [220 + Math.cos(a) * 124, 210 + Math.sin(a) * 124]], 8, "#ffd166");
  }
};
export const fxExclaim = (p, f, text = "!") => {
  const g = p.g; g.save();
  g.font = "900 180px 'DejaVu Sans',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 18; g.strokeStyle = INK; g.strokeText(text, 220, 220);
  g.fillStyle = "#ff4d4d"; g.fillText(text, 220, 220);
  g.restore();
};

export const headCenter = (seed = 3) => {
  const H = headBlob(seed, 118, 0), HH = 2 * H.b;
  return 975 - (1.38 + 1.08) * HH - H.b;
};

export const helmetCard = (p, seed = 3, old = true) => {
  const H = headBlob(seed, 118, 0), W = 2 * H.a, u = W / 100;
  const light = rad(-120), thick = thickAngle(light), ow = 5 * u, cx = 300, hc = 560;
  galea(p, H, cx, hc, light, thick, ow, old, u);
  cheeks(p, H, cx, hc, light, ow, old, u);
};

export const fxLeaf = (p, col = "#d9822b") => {
  const cx = 300, cy = 500;
  const pts = [
    [cx - 170, cy + 10],
    [cx - 80, cy - 85],
    [cx + 65, cy - 72],
    [cx + 185, cy - 8],
    [cx + 68, cy + 76],
    [cx - 75, cy + 88],
  ];
  p.poly(pts, col, 14);
  p.stroke([[cx - 210, cy + 28], [cx + 150, cy - 6]], 10, INK);
  p.stroke([[cx - 35, cy + 12], [cx + 12, cy - 44]], 7, INK);
  p.stroke([[cx + 20, cy + 6], [cx + 72, cy + 48]], 7, INK);
};

export const fxDust = (p, k, col = "#f2d6b4") => {
  const t = clamp(k, 0, 1);
  const alpha = Math.max(0, 1 - t * 0.85);
  const g = p.g;
  g.save();
  g.globalAlpha = alpha;
  const puffs = [
    [-120, 620, 115],
    [10, 560, 155],
    [135, 635, 110],
    [-65, 470, 125],
    [75, 480, 120],
  ];
  for (let i = 0; i < puffs.length; i++) {
    const [dx, y0, r0] = puffs[i];
    const spread = 1 + t * 0.9;
    const x = 300 + dx * spread;
    const y = y0 - t * (260 + i * 28);
    const r = r0 * (0.45 + t * 0.85);
    p.ell(x, y, r, r * 0.82, col, 0);
  }
  g.restore();
};

export const fxZ = (p, t) => {
  const g = p.g;
  g.save();
  g.font = "900 96px 'DejaVu Sans',sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (let i = 0; i < 3; i++) {
    const u = (t + i / 3) % 1;
    const x = 180 + u * 230;
    const y = 760 - u * 540;
    const s = 0.55 + u * 0.72;
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.globalAlpha = Math.sin(u * Math.PI);
    g.lineWidth = 14;
    g.strokeStyle = INK;
    g.strokeText("Z", 0, 0);
    g.fillStyle = "#fff8dc";
    g.fillText("Z", 0, 0);
    g.restore();
  }
  g.restore();
};

export const fxDrip = (p) => {
  const cx = 300, cy = 500;
  const pts = [
    [cx, cy - 170],
    [cx + 95, cy + 25],
    [cx + 68, cy + 125],
    [cx, cy + 160],
    [cx - 68, cy + 125],
    [cx - 95, cy + 25],
  ];
  p.poly(pts, "#8fd6ff", 16);
  p.dot(cx - 28, cy + 32, 22, "#ffffff");
};

