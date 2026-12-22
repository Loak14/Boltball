// ════════════════════════════════════════════════════════════════
//  JEU : boucle, rendu, interface
// ════════════════════════════════════════════════════════════════
const $ = id => document.getElementById(id);
const cv = $('c'), cx = cv.getContext('2d', { alpha: false });
let DPRCAP = 2; // baisse automatiquement si l'appareil ne tient pas 60 images/s
let W = 0, H = 0, DPR = 1, SC = 1, OX = 0, OY = 0, VWV = VW, PXV = PX;

function resize() {
  DPR = Math.min(ECO ? 1.25 : DPRCAP, window.devicePixelRatio || 1);
  W = innerWidth; H = innerHeight;
  const cw = Math.round(W * DPR), ch = Math.round(H * DPR);
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; } // ne réalloue que si la taille change
  view(Game.L ? Game.vsp : 6.2);
}
// En portrait, la vue s'élargit avec la vitesse pour garder le même temps de réaction
function view(sp) {
  const portrait = H > W;
  VWV = portrait ? clamp(420 + (sp - 6.2) * 45, 420, 600) : VW; PXV = portrait ? VWV * .2 : PX;
  SC = Math.min(H / VH, W / VWV); OX = (W - VWV * SC) / 2; OY = (H - VH * SC) * (portrait ? .58 : .5);
}

// ── ÉTAT ─────────────────────────────────────────────────────────
const Game = {
  state: 'menu', mode: '', L: null, P: null, t: 0, acc: 0, last: 0,
  lvl: 0, deaths: 0, attempt: 1, practice: false, cp: null, cps: [],
  rec: [], cur: null, parts: [], trail: [], shake: 0, spin: 0, sx: 1, sy: 1,
  dieT: 0, dieType: '', usedDj: false, rt: 0, seed: 0, day: '', worldVis: 0, msg: null,
  px: 0, py: 0, vsp: 6.2, hit: 0, dieAge: 0, marks: [], pops: [], bestX: 0, passedBest: false,
  menuW: 0, coins: 0, m100: 0, ph2: false, countT: 0,
};
let PULSE = 0; // battement de la musique (1 sur le temps, retombe vers 0)
const Inp = { down: false, queued: false };

// ── OUTILS ───────────────────────────────────────────────────────
function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
function curSkin() { // pelage
  const t = Game.trialSkin && skinById(Game.trialSkin); if (t && kindOf(t) === 'coat') return t;
  if (Save.d.skin === 'tux') return TUX_COAT;
  const s = skinById(Save.d.skin); return s.id !== 'base' && kindOf(s) === 'coat' ? s : BASE_COAT;
}
function curCos() { // costume
  const t = Game.trialSkin && skinById(Game.trialSkin); if (t && kindOf(t) === 'cos') return t;
  const s = Save.d.cos && skinById(Save.d.cos); return s && s.id !== 'base' && kindOf(s) === 'cos' ? s : NO_COS;
}
function W0() { return WORLDS[Game.L ? Game.L.w : 0] || WORLDS[0]; }
const D = () => Save.d;

// ── RENDU ────────────────────────────────────────────────────────
function lowerObs(L, x) { let lo = 0, hi = L.obs.length; while (lo < hi) { const m = lo + hi >> 1; if (L.obs[m].x0 < x) lo = m + 1; else hi = m; } return lo; }

// ── UNIVERS : chaque décor est dessiné une fois dans des images, puis recopié à chaque image du jeu
const TILES = new Map(); // univers -> { s, far, near, gr, spk, saw }
const TPARTS = {
  far: [FARP, TILE_H + 12, (K, U) => U.far(K, repeater(K, FARP, 11)), TILE_H],
  near: [NEARP, TILE_H + 12, (K, U) => U.near(K, repeater(K, NEARP, 23)), TILE_H],
  gr: [GRP, GR_H, (K, U) => U.ground(K), 0],
  spk: [26, 34, (K, U) => K.g(2, 0, 1, 0, () => U.spike(K)), 32],
  saw: [88, 88, (K, U) => K.g(44, 0, 1, 0, () => U.saw(K)), 44],
};
function tileScale() { return Math.max(.5, Math.round(Math.min(ECO ? 1.25 : 2.2, DPR * SC) * 80) / 80); } // multiple de 1/80 : les tuiles font un nombre entier de pixels, sans couture
// construit une partie manquante ; renvoie false quand tout est prêt
function buildStep(w) {
  let e = TILES.get(w);
  if (!e) {
    e = { s: tileScale() }; TILES.set(w, e);
    for (const [k, o] of TILES) { if (TILES.size <= 2) break; if (k !== w && !(Game.L && k === Game.L.w)) { for (const q in TPARTS) if (o[q]) o[q].width = 0; TILES.delete(k); } }
  }
  for (const q in TPARTS) if (!e[q]) {
    const top = q === 'far' ? TOPS[w][0] : q === 'near' ? TOPS[w][1] : 0;
    const [tw, th0, fn, yy] = TPARTS[q], th = top ? top + 12 : th0, y0 = top || yy, c = document.createElement('canvas'), s = q === 'spk' || q === 'saw' ? e.s * 1.3 : e.s, U = UNIV[w];
    c.width = Math.ceil(tw * s); c.height = Math.ceil(th * s);
    const g = c.getContext('2d'); g.scale(s, s); g.translate(0, y0); fn(canvasPen(g), U);
    if (q === 'near') { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = U.haze[1]; g.fillStyle = U.haze[0]; g.fillRect(0, 0, c.width, c.height); } // voile d'air : détache les obstacles du décor
    e[q] = c; return true;
  }
  return false;
}
function tilesFor(w) { while (buildStep(w)); return TILES.get(w); }
function dropTiles() { for (const o of TILES.values()) for (const q in TPARTS) if (o[q]) o[q].width = 0; TILES.clear(); BGW = -1; }
// avant un essai : reconstruit si la taille d'affichage a vraiment changé (rotation, mode éco)
function readyWorld(w) { const e = TILES.get(w), q = e ? tileScale() / e.s : 1; if (q > 1.1 || q < .9) dropTiles(); if (Math.abs(BGS / SC - 1) > .02) BGW = -1; tilesFor(w); }

// Ciel : dégradé + astres, peints une seule fois à la taille de l'écran
let BGI = null, BGW = -1, BGS = 1;
function drawBg(w) {
  if (BGW !== w || !BGI || BGI.width !== cv.width || BGI.height !== cv.height) {
    if (!BGI) BGI = document.createElement('canvas');
    BGI.width = cv.width; BGI.height = cv.height;
    const U = UNIV[w], g = BGI.getContext('2d', { alpha: false }), yG = DPR * (OY + G * SC), gr = g.createLinearGradient(0, 0, 0, yG);
    U.sky.forEach((k, i) => gr.addColorStop(i / (U.sky.length - 1), k)); g.fillStyle = gr; g.fillRect(0, 0, cv.width, cv.height);
    g.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * OX, yG); U.cel(canvasPen(g), VWV);
    BGW = w; BGS = SC;
  }
  cx.setTransform(1, 0, 0, 1, 0, 0);
  cx.drawImage(BGI, 0, 0);
}
function drawDecor(w, camX) {
  const e = tilesFor(w), k = DPR * SC;
  for (const [img, per, f, h] of [[e.far, FARP, .12, TOPS[w][0]], [e.near, NEARP, .35, TOPS[w][1]]])
    for (let x = -Math.round((camX * f % per) * k) / k; x < VWV + 2; x += per) if (x + per > -2) { const u = Math.max(0, -x - 4), v = Math.min(per, VWV + 4 - x), q = e.s; cx.drawImage(img, u * q, 0, (v - u) * q, (h + 12) * q, x + u, G - h, v - u + (v === per ? .6 : 0), h + 12); }
}
// petite vie d'ambiance propre à chaque univers (quelques formes simples par image)
function drawAmb(type, camX, tm, top) {
  const n = ECO ? .5 : 1, rg = G - top - 40, X = (i, m, v) => { const w = VWV + 60; return (((i * m - camX * v) % w) + w) % w - 30; }, Y = (i, m, v) => top + (((i * m + tm * v) % rg) + rg) % rg;
  cx.beginPath();
  switch (type) {
    case 'star': cx.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 46 * n; i++) { const q = i % 5 ? 1.4 : 2.4; cx.rect(X(i, 173.3, .04), top + (i * 97.7) % (rg * .8), q, q); } cx.fill(); break;
    case 'fly': cx.fillStyle = 'rgba(255,242,168,.9)'; for (let i = 0; i < 14 * n; i++) { const x = X(i, 211, .5) + Math.sin(tm + i) * 14, y = G - 60 - (i * 47) % 230 + Math.sin(tm * 1.3 + i * 2) * 12; cx.moveTo(x + 3, y); cx.arc(x, y, 3, 0, TAU); } cx.fill(); break;
    case 'gull': cx.strokeStyle = '#3f5870'; cx.lineWidth = 2.5; for (let i = 0; i < 4; i++) { const x = X(i, 263, .2), y = 60 + (i * 37) % 90, q = 5 + 4 * Math.sin(tm * 5 + i * 2); cx.moveTo(x - 14, y); cx.quadraticCurveTo(x - 7, y - q, x, y); cx.quadraticCurveTo(x + 7, y - q, x + 14, y); } cx.stroke(); break;
    case 'dust': cx.fillStyle = 'rgba(255,246,214,.55)'; for (let i = 0; i < 16 * n; i++) cx.rect(X(i, 149, 1.2), G - 14 - (i * 31) % 190, 16 + i % 4 * 6, 2); cx.fill(); break;
    case 'snow': cx.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 44 * n; i++) { const q = 1.2 + i % 3 * .8, x = X(i, 97.3, .7) + Math.sin(tm + i) * 8, y = Y(i, 83, 40 + i % 4 * 12); cx.moveTo(x + q, y); cx.arc(x, y, q, 0, TAU); } cx.fill(); break;
    case 'steam': cx.fillStyle = 'rgba(255,246,224,.16)'; for (let i = 0; i < 7 * n; i++) { const x = X(i, 187, .35), u = (tm * .12 + i * .37) % 1, q = 12 + u * 26; cx.moveTo(x + q, 0); cx.arc(x + u * 30, G - 60 - u * 220, q, 0, TAU); } cx.fill(); break;
    case 'confetti': { const C = ['#ffe3a0', '#a9e3cf', '#f7a8a0', '#c6b3f2']; for (let k = 0; k < 4; k++) { cx.fillStyle = C[k]; cx.beginPath(); for (let i = k; i < 32 * n; i += 4) cx.rect(X(i, 113, .6) + Math.sin(tm * 2 + i) * 10, Y(i, 71, 46), 3 + 3 * Math.abs(Math.sin(tm * 4 + i)), 5); cx.fill(); } break; }
    case 'ember': cx.fillStyle = 'rgba(255,190,110,.9)'; for (let i = 0; i < 26 * n; i++) { const q = 1.2 + i % 3 * .7, x = X(i, 131, .6) + Math.sin(tm * 1.5 + i) * 12, y = Y(i, 89, -52); cx.moveTo(x + q, y); cx.arc(x, y, q, 0, TAU); } cx.fill(); break;
    case 'rain': cx.strokeStyle = 'rgba(220,228,255,.4)'; cx.lineWidth = 1.5; for (let i = 0; i < 40 * n; i++) { const x = X(i, 91.7, 1.3), y = Y(i, 67, 520); cx.moveTo(x, y); cx.lineTo(x - 5, y + 16); } cx.stroke(); break;
  }
}

function worldTf(shx = 0, shy = 0) { cx.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * (OX + shx * SC), DPR * (OY + shy * SC)); }

function drawWorld(L, camX, t, tm, opts = {}) {
  const Wd = WORLDS[L.w] || WORLDS[0], top = -OY / SC - 20, bot = (H - OY) / SC + 20;
  const U = UNIV[L.w] || UNIV[0], TL = tilesFor(L.w);
  drawDecor(L.w, camX);
  drawAmb(U.amb, camX, tm, top);
  // lignes de vitesse
  const spd = opts.sp || 0;
  if (spd > 6.8) {
    cx.fillStyle = `rgba(255,255,255,${Math.min(.15, (spd - 6.8) * .05)})`;
    cx.beginPath();
    for (let i = 0; i < 9; i++) { const x = VWV + 60 - ((camX * 1.7 + i * 157) % (VWV + 200)), y = top + 30 + ((i * 71.3) % (G - top - 70)); cx.rect(x, y, 50 + (i % 3) * 35, 1.5); }
    cx.fill();
  }
  cx.save(); cx.translate(-camX, 0);
  const x0 = camX - 60, x1 = camX + VWV + 60;
  // sol
  let sx = x0;
  const drawSeg = (a, b) => {
    if (b <= a) return;
    if (bot > G + GR_H - 1) { cx.fillStyle = U.sub; cx.fillRect(a, G + GR_H - 1, b - a, bot - G - GR_H + 1); }
    for (let q = Math.floor(a / GRP); q * GRP < b; q++) { const u = Math.max(a, q * GRP), v = Math.min(b, (q + 1) * GRP); cx.drawImage(TL.gr, (u - q * GRP) * TL.s, 0, (v - u) * TL.s, GR_H * TL.s, u, G, v - u + (v < b ? .5 : 0), GR_H); }
    if (PULSE > .05) { cx.fillStyle = `rgba(255,255,255,${.4 * PULSE})`; cx.fillRect(a, G, b - a, 3); } // le bord s'éclaircit sur le temps, sans changer de taille
  };
  for (const gp of L.gaps) {
    if (gp.x + gp.w < x0) continue; if (gp.x > x1) break;
    drawSeg(sx, gp.x); sx = gp.x + gp.w;
    cx.fillStyle = U.gap[0]; cx.fillRect(gp.x, G + 11, gp.w, bot - G);
    cx.fillStyle = U.gap[1]; cx.fillRect(gp.x, G + 70, gp.w, bot - G);
    cx.strokeStyle = U.gap[2]; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(gp.x, G + 13); for (let q = 0; q < gp.w; q += 12) cx.lineTo(Math.min(gp.x + gp.w, gp.x + q + 12), G + 13 + 2.5 * Math.sin(tm * 3 + q * .13)); cx.stroke();
    cx.fillStyle = 'rgba(20,12,40,.35)'; cx.fillRect(gp.x, G, 4, bot - G); cx.fillRect(gp.x + gp.w - 4, G, 4, bot - G);
  }
  drawSeg(sx, x1);

  // ligne d'arrivée
  if (isFinite(L.len) && L.len < x1 + 40) {
    const fx = L.len;
    cx.strokeStyle = `hsl(${tm * 120 % 360},100%,60%)`; cx.lineWidth = 3; cx.setLineDash([12, 7]);
    cx.beginPath(); cx.moveTo(fx, top); cx.lineTo(fx, G); cx.stroke(); cx.setLineDash([]);
    cx.fillStyle = '#ddd'; cx.fillRect(fx - 2, G - 130, 4, 130);
    cx.fillStyle = Wd.ac; cx.beginPath(); cx.moveTo(fx + 2, G - 130); cx.lineTo(fx + 40, G - 116); cx.lineTo(fx + 2, G - 102); cx.fill();
  }

  // ligne du record
  if (opts.bestX > 0 && opts.bestX > x0 && opts.bestX < x1) {
    cx.strokeStyle = 'rgba(255,216,74,.55)'; cx.lineWidth = 2; cx.setLineDash([5, 8]);
    cx.beginPath(); cx.moveTo(opts.bestX, top); cx.lineTo(opts.bestX, G); cx.stroke(); cx.setLineDash([]);
    cx.fillStyle = 'rgba(255,216,74,.8)'; cx.font = '900 11px "Baloo 2","Arial Black",Arial'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillText(T('record'), opts.bestX, G - 210);
  }
  // croix aux endroits des morts précédentes
  if (opts.marks) {
    cx.strokeStyle = 'rgba(255,255,255,.65)'; cx.lineWidth = 2.5; cx.lineCap = 'round';
    for (const m of opts.marks) { if (m.x < x0 || m.x > x1) continue; cx.beginPath(); cx.moveTo(m.x - 6, m.y - 6); cx.lineTo(m.x + 6, m.y + 6); cx.moveTo(m.x + 6, m.y - 6); cx.lineTo(m.x - 6, m.y + 6); cx.stroke(); }
    cx.lineCap = 'butt';
  }
  // obstacles
  for (let k = lowerObs(L, x0 - 1400); k < L.obs.length; k++) {
    const o = L.obs[k]; if (o.x0 > x1) break; if (o.x1 < x0) continue;
    drawObs(o, t, Wd, top, tm, opts.P, U, TL);
  }
  // checkpoints (entraînement)
  if (opts.cps) for (const c of opts.cps) {
    cx.fillStyle = '#39ff9a'; cx.save(); cx.translate(c.P.x, G - 46); cx.rotate(Math.PI / 4); cx.fillRect(-7, -7, 14, 14); cx.restore();
  }
  cx.restore();
}

function drawObs(o, t, Wd, top, tm, P, U, TL) {
  switch (o.t) {
    case 'spk': {
      const n = Math.max(1, Math.round(o.w / 22)), sw = o.w / n;
      for (let i = 0; i < n; i++) cx.drawImage(TL.spk, o.x + i * sw - 2 * sw / 22, G - 32, 26 * sw / 22, 34);
      break;
    }
    case 'saw': case 'msaw': {
      const y = o.t === 'msaw' ? msawY(o, t) : o.y;
      if (o.t === 'msaw') { cx.strokeStyle = 'rgba(255,255,255,.4)'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(o.x, o.y); cx.lineTo(o.x, o.y - o.amp); cx.stroke(); }
      cx.save(); cx.translate(o.x, y); cx.rotate(t * (o.sp || .08) * 3);
      { const q = o.r * 1.1; cx.drawImage(TL.saw, -q, -q, 2 * q, 2 * q); }
      cx.restore();
      cx.strokeStyle = rgba(Wd.ob, .4 + .2 * PULSE); cx.lineWidth = 3; cx.beginPath(); cx.arc(o.x, y, o.r + 6, 0, TAU); cx.stroke();
      break;
    }
    case 'wal': {
      const bandB = o.gs + o.gh;
      cx.fillStyle = U.wall[0];
      cx.fillRect(o.x, top, WALL_W, o.gs - top);
      if (bandB < G) cx.fillRect(o.x, bandB, WALL_W, G - bandB);
      cx.fillStyle = U.wall[1]; cx.fillRect(o.x + 14, top, WALL_W - 14, o.gs - top); cx.fillRect(o.x - 3, o.gs - 9, WALL_W + 6, 9); if (bandB < G) { cx.fillRect(o.x + 14, bandB, WALL_W - 14, G - bandB); cx.fillRect(o.x - 3, bandB, WALL_W + 6, 9); }
      cx.strokeStyle = '#fff3e2'; cx.lineWidth = 2.5; cx.setLineDash([6, 5]);
      cx.strokeRect(o.x - 4, o.gs, WALL_W + 8, o.gh); cx.setLineDash([]);
      cx.fillStyle = 'rgba(255,243,226,.12)'; cx.fillRect(o.x - 110, o.gs, 110, o.gh); cx.fillStyle = 'rgba(255,243,226,.16)'; cx.fillRect(o.x - 50, o.gs, 50, o.gh);
      break;
    }
    case 'ceil': {
      const yb = G - o.cl;
      cx.fillStyle = U.wall[0]; cx.fillRect(o.x, top, o.w, yb - top); cx.fillStyle = U.wall[1]; cx.fillRect(o.x, yb - 10, o.w, 10); cx.fillRect(o.x + o.w - 8, top, 8, yb - top);
      cx.fillStyle = Wd.ob;
      for (let x = o.x; x < o.x + o.w - 1; x += 18) { cx.beginPath(); cx.moveTo(x, yb); cx.lineTo(x + 9, yb + 10); cx.lineTo(x + 18, yb); cx.fill(); }
      break;
    }
    case 'plt': case 'mpl': {
      const y = o.t === 'mpl' ? mplY(o, t) : o.y;
      if (o.t === 'mpl') { cx.strokeStyle = 'rgba(255,255,255,.4)'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(o.x + o.w / 2, o.mi); cx.lineTo(o.x + o.w / 2, o.ma + o.h); cx.stroke(); }
      cx.fillStyle = '#2f8f7a'; cx.fillRect(o.x, y + 3, o.w, o.h - 3);
      cx.fillStyle = '#9fe9d0'; cx.fillRect(o.x, y, o.w, o.h - 5);
      cx.fillStyle = '#ffffff'; cx.fillRect(o.x, y, o.w, 2.5);
      break;
    }
    case 'pad': {
      const p = .5 + .5 * Math.sin(tm * 10);
      cx.fillStyle = '#ffd84a'; cx.beginPath(); cx.moveTo(o.x, G); cx.lineTo(o.x + 6, G - 10); cx.lineTo(o.x + o.w - 6, G - 10); cx.lineTo(o.x + o.w, G); cx.fill();
      cx.fillStyle = `rgba(255,216,74,${.25 + .3 * p})`;
      for (let i = 0; i < 3; i++) { const y = G - 22 - i * 14 - p * 6; cx.beginPath(); cx.moveTo(o.x + 8, y + 8); cx.lineTo(o.x + o.w / 2, y); cx.lineTo(o.x + o.w - 8, y + 8); cx.lineTo(o.x + o.w - 8, y + 12); cx.lineTo(o.x + o.w / 2, y + 4); cx.lineTo(o.x + 8, y + 12); cx.fill(); }
      break;
    }
    case 'orb': {
      const used = P && P.orbs.includes('|' + o.x + ';'), p = .5 + .5 * Math.sin(tm * 6);
      cx.globalAlpha = used ? .25 : 1;
      cx.strokeStyle = '#ff7ae6'; cx.lineWidth = 3; cx.beginPath(); cx.arc(o.x, o.y, ORB_R + p * 3, 0, TAU); cx.stroke();
      cx.fillStyle = 'rgba(255,122,230,.35)'; cx.beginPath(); cx.arc(o.x, o.y, ORB_R * .7, 0, TAU); cx.fill();
      cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(o.x, o.y, 3, 0, TAU); cx.fill();
      cx.globalAlpha = 1;
      break;
    }
    case 'sign': break; // affiché en haut de l'écran (drawCaption)
  }
}

function drawBall(x, y, sk, tm, spin, sx = 1, sy = 1, alpha = 1, r = PR, curl = 1, ph = 0) {
  cx.save(); cx.globalAlpha = alpha; cx.translate(x, y); cx.scale(sx, sy);
  drawCat(cx, sk, curCos(), r, tm, spin, curl, ph);
  cx.restore();
}

function drawSides() {
  cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  cx.fillStyle = 'rgba(0,0,0,.6)';
  if (OX > 0.5) { cx.fillStyle = '#1c1a40'; cx.fillRect(0, 0, OX, H); cx.fillRect(OX + VWV * SC, 0, W - OX - VWV * SC, H); }
}

function drawBolt(x, y, s, alpha, tm) {
  cx.save(); cx.translate(x, y); cx.globalAlpha = alpha;
  const g = cx.createRadialGradient(0, 0, 2, 0, 0, 22 * s); g.addColorStop(0, 'rgba(255,225,77,.45)'); g.addColorStop(1, 'rgba(255,225,77,0)');
  cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, 22 * s, 0, TAU); cx.fill();
  cx.scale(s * Math.cos(tm * 3) * .25 + s * .85, s);
  cx.fillStyle = '#ffe14d'; cx.strokeStyle = '#7a5a00'; cx.lineWidth = 1.5; cx.lineJoin = 'round';
  cx.beginPath(); cx.moveTo(4, -15); cx.lineTo(-9, 2); cx.lineTo(-1, 2); cx.lineTo(-5, 15); cx.lineTo(9, -3); cx.lineTo(1, -3); cx.closePath(); cx.fill(); cx.stroke();
  cx.restore();
}
function lvCoins(i) { return (typeof COINS !== 'undefined' && COINS[i]) || []; }
function bits(n) { let c = 0; while (n) { c += n & 1; n >>= 1; } return c; }
function pop(x, y, txt, col, size) { Game.pops.push({ x, y, txt, col: col || '#fff', size: size || 15, a: 1.3 }); if (Game.pops.length > 12) Game.pops.shift(); }

function render(tm) {
  const st = Game.state;
  if (st === 'menu' || !Game.L) { PULSE = 0; drawMenuBg(tm); return; }
  if (st === 'done' && Game.rec.length) { renderReplay(tm); return; }
  const L = Game.L, P = Game.P, sk = curSkin();
  // interpolation entre deux pas de physique : fluide à toutes les fréquences d'écran
  const k = st === 'play' ? clamp(Game.acc / DT, 0, 1) : 1;
  const rx = lerp(Game.px, P.x, k), ry = lerp(Game.py, P.y, k), rt = Game.t - 1 + k;
  const spNow = L.spAt(P.x);
  Game.vsp += (spNow - Game.vsp) * .04; view(Game.vsp);
  const ph = (rt / 60 * L.bpm / 60) % 1;
  PULSE = st === 'play' && D().set.music ? Math.pow(1 - ph, 3) : 0;
  const camX = rx - PXV;
  let shx = 0, shy = 0;
  if (Game.shake > .1 && D().set.shake) { shx = (Math.random() - .5) * Game.shake; shy = (Math.random() - .5) * Game.shake; }
  drawBg(L.w, camX, tm);
  worldTf(shx, shy);
  drawWorld(L, camX, rt, tm, { cps: Game.practice ? Game.cps : null, P, sp: spNow, bestX: Game.bestX, marks: Game.marks });
  cx.save(); cx.translate(-camX, 0);
  // numéro de l'essai, écrit dans le décor au départ
  if (L.mode === 'story' && Game.attempt > 1 && rx - Game.spawnX < 700 && !Game.practice) {
    cx.fillStyle = 'rgba(255,255,255,.55)'; cx.font = '900 30px "Baloo 2","Arial Black",Arial'; cx.textAlign = 'left'; cx.textBaseline = 'middle';
    cx.fillText(T('attempt', Game.attempt), Game.spawnX + 40, G - 180);
  }
  // éclairs à ramasser
  if (L.mode === 'story' && !L.tut) {
    const C = lvCoins(L.i), own = (D().lv[L.i] && D().lv[L.i].co) || 0;
    for (let i = 0; i < C.length / 2; i++) {
      if (Game.coins >> i & 1) continue;
      const x = C[2 * i]; if (x < camX - 40 || x > camX + VWV + 40) continue;
      drawBolt(x, C[2 * i + 1] + Math.sin(tm * 4 + i) * 3, 1, own >> i & 1 ? .3 : 1, tm + i);
    }
  }
  // traînée
  const tr = Game.trail;
  for (let i = 0; i < tr.length; i++) {
    if (tr[i][0] > rx) continue;
    const a = i / tr.length;
    cx.globalAlpha = a * .45; cx.fillStyle = trailColor(sk, i, tm);
    cx.beginPath(); cx.arc(tr[i][0], tr[i][1], PR * (.25 + a * .6), 0, TAU); cx.fill();
  }
  cx.globalAlpha = 1;
  if (st === 'dying' || st === 'over') {
    if (Game.hit > 0) { // arrêt sur image : la balle s'écrase en blanc
      drawBall(P.x, P.y, sk, tm, Game.spin, 1.25, 1.25, 1, PR, P.onG ? 0 : 1, P.x * .11);
      cx.fillStyle = 'rgba(255,255,255,.85)'; cx.beginPath(); cx.arc(P.x, P.y, PR * 1.3, 0, TAU); cx.fill();
    } else if (Game.dieAge < .3) { // onde de choc
      const q = Game.dieAge / .3;
      cx.strokeStyle = `rgba(255,255,255,${.7 * (1 - q)})`; cx.lineWidth = 5 * (1 - q) + 1;
      cx.beginPath(); cx.arc(P.x, P.y, PR + q * 90, 0, TAU); cx.stroke();
    }
  } else drawBall(rx, ry, sk, tm, Game.spin, Game.sx, Game.sy, 1, PR, P.onG ? 0 : 1, rx * .11);
  for (const p of Game.parts) { cx.globalAlpha = Math.max(0, Math.min(1, p.a)); cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, TAU); cx.fill(); }
  cx.globalAlpha = 1;
  // textes flottants
  cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
  for (const q of Game.pops) {
    cx.globalAlpha = Math.max(0, Math.min(1, q.a)); cx.font = `900 ${q.size}px "Baloo 2","Arial Black",Arial`;
    cx.lineWidth = 4; cx.strokeStyle = 'rgba(0,0,0,.7)'; cx.strokeText(q.txt, q.x, q.y); cx.fillStyle = q.col; cx.fillText(q.txt, q.x, q.y);
  }
  cx.globalAlpha = 1;
  if (L.tut && st === 'play') drawTut(rx, ry, tm);
  cx.restore();
  drawSides();
  if (st === 'play' || st === 'dying') drawCaption(L, rx);
  if (st === 'count') { // reprise après pause : 3, 2, 1
    cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    cx.fillStyle = 'rgba(0,0,0,.35)'; cx.fillRect(0, 0, W, H);
    const n = Math.ceil(Game.countT / .5), f = (Game.countT / .5) % 1;
    cx.font = `900 ${Math.round(90 + 50 * f)}px "Baloo 2","Arial Black",Arial`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillStyle = '#fff'; cx.shadowColor = '#2c2a5c'; cx.shadowBlur = ECO ? 0 : 30; cx.fillText(String(Math.max(1, n)), W / 2, H * .42); cx.shadowBlur = 0;
  }
}

// consignes en haut de l'écran (remplacent les panneaux) : apparaissent à l'approche, s'effacent après
function drawCaption(L, rx) {
  let best = null;
  for (const o of L.obs) { if (o.x0 > rx + 100) break; if (o.t === 'sign') best = o; }
  if (!best) return;
  const d = rx + 100 - best.x, a = clamp(Math.min(d / 80, (800 - d) / 120), 0, 1);
  if (a <= 0) return;
  const txt = signText(best);
  cx.setTransform(DPR, 0, 0, DPR, 0, 0); cx.globalAlpha = a;
  let fs = clamp(Math.round(Math.min(W, H * 1.6) * .06), 20, 38);
  cx.font = `900 ${fs}px "Baloo 2","Arial Black",Arial`;
  const w0 = cx.measureText(txt).width; if (w0 > W * .86) { fs = Math.max(13, Math.floor(fs * W * .86 / w0)); cx.font = `900 ${fs}px "Baloo 2","Arial Black",Arial`; }
  const tw = cx.measureText(txt).width, y = Math.max(78, H * .15) - (1 - a) * 10, ph = fs * 1.7;
  cx.fillStyle = 'rgba(44,42,92,.92)'; cx.beginPath(); cx.roundRect(W / 2 - tw / 2 - fs * .8, y - ph / 2, tw + fs * 1.6, ph, ph / 2); cx.fill();
  cx.strokeStyle = '#ffc79a'; cx.lineWidth = 2; cx.stroke();
  cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#fff3e2'; cx.fillText(txt, W / 2, y + fs * .1);
  cx.globalAlpha = 1;
}

// fond animé des menus
const menuL = { w: 0 };
function drawMenuBg(tm) {
  if (cv.width && Math.abs(VWV - (H > W ? 420 : VW)) > 1) { view(6.2); BGW = -1; }
  const w = Game.menuW;
  drawBg(w, 0, tm); worldTf();
  const camX = tm * 120;
  drawDecor(w, camX); drawAmb(UNIV[w].amb, camX, tm, -OY / SC - 20);
  const e = TILES.get(w), bot = (H - OY) / SC + 10;
  cx.fillStyle = UNIV[w].sub; cx.fillRect(-OX / SC, G + GR_H - 1, VWV + 2 * OX / SC, Math.max(0, bot - G - GR_H));
  for (let x = -(camX % GRP); x < VWV + 2 * OX / SC; x += GRP) cx.drawImage(e.gr, x, G, GRP + .6, GR_H);
  const hop = Math.sin(tm * 1.6), bx = PXV + 40, by = G - PR - Math.max(0, hop) * 80;
  drawBall(bx, by, curSkin(), tm, tm * 6, 1, 1, 1, PR, hop > .08 ? 1 : 0, tm * 14);
}

// ── REPLAY DES MORTS (fin de niveau) ─────────────────────────────
function renderReplay(tm) {
  const L = Game.L, sk = curSkin();
  const maxN = Math.max(...Game.rec.map(r => r.n));
  Game.rt += 1.25; if (Game.rt > maxN + 90) Game.rt = 0;
  const t = Math.min(Math.floor(Game.rt), maxN);
  const x = L.sp * t, camX = x - PXV;
  drawBg(L.w, camX, tm); worldTf();
  drawWorld(L, camX, t, tm, {});
  cx.save(); cx.translate(-camX, 0);
  for (const r of Game.rec) {
    if (t <= r.n) {
      const y = r.ys[Math.max(0, t - 1)] / 4, gr = Math.abs(y - r.ys[Math.max(0, t - 2)] / 4) < .01 ? 0 : 1;
      if (r.win) drawBall(x, y, sk, tm, t * L.sp * .034, 1, 1, 1, PR, gr, x * .11);
      else drawBall(x, y, sk, tm, t * L.sp * .034, 1, 1, .32, PR * .9, gr, x * .11);
    } else if (!r.win && t - r.n < 25) {
      const y = r.ys[r.n - 1] / 4, xx = L.sp * r.n, a = 1 - (t - r.n) / 25;
      cx.strokeStyle = rgba(sk.c[1].length === 7 ? sk.c[1] : '#ff3333', a); cx.lineWidth = 3;
      cx.beginPath(); cx.arc(xx, y, PR + (t - r.n) * 1.5, 0, TAU); cx.stroke();
    }
  }
  cx.restore(); drawSides();
}

// ── BOUCLE ───────────────────────────────────────────────────────
const DT = 1 / 60;
// Les horloges des navigateurs (Safari surtout) sont arrondies : sans lissage, la durée mesurée de chaque image
// varie de ±1 ms et le défilement tremble. On cale donc la durée sur la cadence réelle de l'écran.
const FT = { buf: [], period: 1 / 60, drift: 0, k: 0 };
function smoothDt(el) {
  const b = FT.buf; b.push(el); if (b.length > 40) b.shift();
  if (++FT.k % 10 === 0 && b.length >= 20) {
    let p = b.slice().sort((x, y) => x - y)[b.length >> 1];
    for (const c of [1 / 120, 1 / 90, 1 / 60, 1 / 30]) if (Math.abs(p - c) < .0015) p = c;
    FT.period = p;
  }
  const n = Math.round(el / FT.period);
  if (n < 1 || n > 4 || Math.abs(el - n * FT.period) > .004) return el;
  const sn = n * FT.period; FT.drift += el - sn;
  const c = FT.drift * .05; FT.drift -= c; // rattrape en douceur l'écart avec le temps réel
  return sn + c;
}
// Si l'appareil ne tient pas la cadence, on réduit la résolution de rendu par paliers (jamais en mode 30 images/s imposé)
const PF = { n: 0, sum: 0, at30: 0 };
function perfWatch(raw) {
  PF.n++; PF.sum += raw; if (Math.abs(raw - 1 / 30) < .003) PF.at30++;
  if (PF.n < 150) return;
  const avg = PF.sum / PF.n, capped30 = PF.at30 > PF.n * .8;
  PF.n = 0; PF.sum = 0; PF.at30 = 0;
  // téléphone en économie d'énergie (bloqué à 30 i/s) ou trop lent : mode éco, appliqué au prochain essai pour ne pas saccader en pleine course
  if ((capped30 || avg > .03) && !ECO && !D().set.ecoAuto) { D().set.ecoAuto = true; D().set.eco = true; Save.save(); Game.pendingRes = true; Game.ecoMsg = true; }
  else if (avg > .0205 && !capped30 && DPRCAP > 1.25 && (window.devicePixelRatio || 1) > 1.25) { DPRCAP = DPRCAP > 1.5 ? 1.5 : 1.25; Game.pendingRes = true; }
}
function frame(now) {
  requestAnimationFrame(frame);
  const tm = now / 1000;
  if (!Game.last) Game.last = now;
  let el = (now - Game.last) / 1000; Game.last = now;
  if (el > .25) el = .25;
  if (Game.state === 'play' && el < .2) perfWatch(el);
  el = smoothDt(el);
  if (Game.state === 'play') {
    D().st.playSec += el;
    Game.acc += el;
    let n = 0;
    while (Game.acc >= DT && n < 6 && Game.state === 'play') { tick(); Game.acc -= DT; n++; }
    if (n === 6) Game.acc = 0;
  } else if (Game.state === 'clear') {
    const fw0 = Math.floor(Game.clearT / .22);
    Game.clearT += el; Game.P.x += Game.L.sp * 60 * el; Game.px = Game.P.x; Game.py = Game.P.y;
    if (Math.floor(Game.clearT / .22) > fw0 && Game.clearT < 1.3) burst(Game.P.x + 60 + Math.random() * (VWV * .6), 90 + Math.random() * 150, 18, ['#ffd84a', '#ffffff', WORLDS[Game.L.w].ac][fw0 % 3], 5); Game.spin += Game.L.sp * .034 * 60 * el;
    if (Game.clearT > 1.7) goNext();
  } else if (Game.state === 'count') {
    Game.countT -= el;
    if (Game.countT <= 0) { Game.state = 'play'; Game.acc = 0; Portal.gameplay(true); startMusic(); }
  } else if (Game.state === 'dying' || Game.state === 'over') {
    Game.dieT -= el;
    if (Game.hit > 0) Game.hit -= el; else Game.dieAge += el;
    if (Game.state === 'dying' && Game.dieT <= 0) afterDeath();
  }
  // effets visuels (indépendants de la physique), figés pendant l'arrêt sur image
  if (Game.hit <= 0) {
    const ps = Game.parts; let w = 0;
    for (let i = 0; i < ps.length; i++) { const p = ps[i]; p.x += p.vx * el * 60; p.y += p.vy * el * 60; p.vy += (p.g === undefined ? .35 : p.g) * el * 60; p.a -= (p.f || 1.6) * el; if (p.a > 0) ps[w++] = p; }
    ps.length = w;
    for (const q of Game.pops) { q.y -= 34 * el; q.a -= 1.1 * el; }
    Game.pops = Game.pops.filter(q => q.a > 0);
  }
  Game.shake *= Math.pow(.02, el);
  Game.sx += (1 - Game.sx) * Math.min(1, el * 12); Game.sy += (1 - Game.sy) * Math.min(1, el * 12);
  render(tm);
  if (Game.state === 'play' || Game.state === 'dying') hud();
}

function tick() {
  const L = Game.L, P = Game.P;
  if (L.tut && tutGate(L, P)) return;
  const press = Inp.queued, down = Inp.down || Inp.queued;
  Inp.queued = false;
  Game.t++;
  const wasG = P.onG;
  Game.px = P.x; Game.py = P.y;
  const ev = step(L, P, Game.t, press, down);
  Game.spin += L.spAt(P.x) * .034 * (P.onG ? 1 : .6);
  Game.trail.push([P.x, P.y]); if (Game.trail.length > 14) Game.trail.shift();
  if (Game.cur) { if (Game.cur.n < Game.cur.ys.length) Game.cur.ys[Game.cur.n++] = Math.round(P.y * 4); }

  if (ev === 'jump') { Snd.sfx('jump'); Game.sx = .72; Game.sy = 1.35; D().st.jumps++; dust(P.x, Game.py + PR, 4, 1.6); }
  else if (ev === 'djump') { Snd.sfx('djump'); Game.sx = .7; Game.sy = 1.4; D().st.jumps++; D().st.djumps++; Game.usedDj = true; burst(P.x, P.y + PR, 8, curSkin().c[0], 2.5); }
  else if (ev === 'orb') { Snd.sfx('orb'); D().st.orbs++; burst(P.x, P.y, 14, '#ff7ae6', 4); }
  else if (ev === 'pad') { Snd.sfx('pad'); D().st.pads++; Game.sx = .65; Game.sy = 1.5; }
  if (!wasG && P.onG && ev === '') { Game.sx = 1.32; Game.sy = .72; Snd.sfx('land'); dust(P.x, P.y + PR, 6, 2.4); }

  if (ev.startsWith('die')) return die(ev.slice(4));
  if (ev === 'win') return win();

  // éclairs
  if (L.mode === 'story' && !L.tut) {
    const C = lvCoins(L.i);
    for (let i = 0; i < C.length / 2; i++) {
      if (Game.coins >> i & 1) continue;
      const dx = P.x - C[2 * i], dy = P.y - C[2 * i + 1];
      if (dx * dx + dy * dy < 30 * 30) { Game.coins |= 1 << i; Snd.sfx('coin'); burst(C[2 * i], C[2 * i + 1], 12, '#ffe14d', 4); pop(C[2 * i], C[2 * i + 1] - 26, '⚡ ' + bits(Game.coins) + '/3', '#ffe14d', 16); }
    }
    if (L.boss && !Game.ph2 && P.x > L.len / 2) { Game.ph2 = true; banner(T('phase2'), T('faster'), 1000); Game.shake = 7; Snd.sfx('pad'); }
  }
  // record battu en direct
  if (Game.bestX > 0 && !Game.passedBest && P.x > Game.bestX) {
    Game.passedBest = true; Snd.sfx('star'); pop(P.x + 30, P.y - 46, T('recBeaten'), '#ffd84a', 17);
  }
  // entraînement : checkpoint automatique
  if (L.tut) { for (const c of L.cps) if (P.onG && P.x >= c && P.x < c + 40 && (!Game.cp || Game.cp.P.x < c)) { Game.cp = { P: clonePlayer(P), t: Game.t }; Game.cps.push(Game.cp); if (c > 0) Snd.sfx('cp'); } }
  else if (Game.practice && P.onG && Game.t - (Game.cp ? Game.cp.t : 0) >= 100) {
    Game.cp = { P: clonePlayer(P), t: Game.t }; Game.cps.push(Game.cp); Snd.sfx('cp');
  }
  // endless : flux + changement de décor tous les 500 m
  if (!isFinite(L.len)) {
    const m100 = Math.floor(P.x / METER / 100);
    if (m100 > Game.m100) { Game.m100 = m100; Snd.sfx('cp'); pop(P.x + 40, G - 150, m100 * 100 + ' m', '#fff', 22); }
    { const w = Math.floor(P.x / METER / 500) % 10; if (w !== L.w) { L.w = w; Snd.start(w, L.bpm, false, Game.t / 60); } } // nouvel univers : nouveau thème, en fondu
    if (Game.t % 15 === 0 && P.x / METER % 500 > 250) { buildStep((L.w + 1) % 10); if (Game.t % 60 === 0) Snd.prepare((L.w + 1) % 10, L.bpm, false); } // prépare l'univers suivant petit à petit
    if (L.gx < P.x + 2400) extendEndless(L, P.x + 3200);
    if (Game.t % 120 === 0) pruneEndless(L, P.x);
  }
}

// tutoriel : le jeu se fige devant l'obstacle jusqu'à ce que le joueur fasse la bonne action
function tutGate(L, P) {
  const s = L.steps[Game.tutI];
  if (!s) return false;
  // entre l'explication et le bon moment, les taps réflexes sont ignorés
  if (s.k !== 'info' && !Game.tutWait && Inp.queued) Inp.queued = false;
  if (s.k === 'air') { if (P.air === 0 || (P.onG && P.x > 3200)) { Game.tutI++; return false; } if (P.onG || P.vy < 1.2) return false; }
  else if (s.k === 'info') { if (P.x < s.x) return false; }
  else { if (P.x < s.x) return false; if (!P.onG) { Game.tutI++; return false; } }
  if (!Game.tutWait) { Snd.sfx('click'); clearTimeout(bannerTimer); $('banner').classList.add('off'); Game.tutWait = s; Game.tutAt = performance.now(); Inp.queued = false; }
  const ready = performance.now() - Game.tutAt > (s.k === 'info' ? 900 : 350);
  if (Inp.queued && ready) {
    Game.tutI++; Game.tutWait = null;
    if (s.k === 'info') { Inp.queued = false; Inp.ptr = 0; Inp.key = false; updDown(); }
    return false;
  }
  Inp.queued = false; Game.px = P.x; Game.py = P.y;
  return true;
}
function drawTut(rx, ry, tm) {
  const w = Game.tutWait, P = Game.P, keep = !w && Game.L.steps[Game.tutI - 1] && Game.L.steps[Game.tutI - 1].k === 'hold' && P.rising && Inp.down;
  if (!w && !keep) return;
  const cxm = rx - PXV + VWV / 2, pul = .5 + .5 * Math.sin(tm * 7);
  cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
  if (w) {
    cx.fillStyle = 'rgba(0,0,0,.35)'; cx.fillRect(rx - PXV - 80, -800, VWV + 160, VH + 1600);
    if (w.k !== 'info') { cx.strokeStyle = `rgba(255,216,74,${.5 + .5 * pul})`; cx.lineWidth = 4; cx.beginPath(); cx.arc(rx, ry, PR + 14 + pul * 8, 0, TAU); cx.stroke(); }
  }
  const info = w && w.k === 'info', key = info ? { tap: 'iTap', hold: 'iHold', dj: 'iDj' }[w.m] : w ? (w.k === 'tap' ? 'tTap' : w.k === 'hold' ? 'tHold' : 'tAir') : '';
  const big = w ? T(key) : T('tKeep'), sub = w ? T(key + 'S') : '';
  // taille ajustée à la largeur visible (une seule mesure, pas de boucle)
  const fit = (t, sz, mw) => { cx.font = `900 ${sz}px "Baloo 2","Arial Black",Arial`; const w0 = cx.measureText(t).width; if (w0 > mw) cx.font = `900 ${Math.max(10, Math.floor(sz * mw / w0))}px "Baloo 2","Arial Black",Arial`; };
  fit(big, Math.round(46 + pul * 6), VWV * .9);
  cx.lineWidth = 7; cx.strokeStyle = 'rgba(0,0,0,.75)'; cx.strokeText(big, cxm, 200); cx.fillStyle = '#ffc79a'; cx.fillText(big, cxm, 200);
  if (sub) { fit(sub, 17, VWV * .92); cx.lineWidth = 5; cx.strokeText(sub, cxm, 242); cx.fillStyle = '#fff'; cx.fillText(sub, cxm, 242); }
  if (info) {
    fit(T('iWait'), 14, VWV * .92); cx.lineWidth = 4; cx.strokeText(T('iWait'), cxm, 272); cx.fillStyle = '#ff9aa8'; cx.fillText(T('iWait'), cxm, 272);
    if (performance.now() - Game.tutAt > 900) { cx.globalAlpha = .55 + .45 * pul; cx.font = '900 15px "Baloo 2","Arial Black",Arial'; cx.strokeText(T('iGo'), cxm, 304); cx.fillStyle = '#fff'; cx.fillText(T('iGo'), cxm, 304); cx.globalAlpha = 1; }
  }
}

function dust(x, y, n, s) {
  if (Game.parts.length > (ECO ? 50 : 140)) return; if (ECO) n = Math.ceil(n / 2);
  for (let i = 0; i < n; i++) Game.parts.push({ x: x + (Math.random() - .5) * 10, y: y - 1, vx: -Math.random() * s - .4, vy: -Math.random() * s * .45, r: 1.5 + Math.random() * 2.2, a: .5, c: '#ffffff', g: .04, f: 1.5 });
}
function burst(x, y, n, col, s = 6) {
  if (ECO) n = Math.ceil(n / 2);
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 1 + Math.random() * s; Game.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, r: 2 + Math.random() * 4, a: 1, c: col }); }
}

// ── HUD ──────────────────────────────────────────────────────────
let hudCache = {};
function setTxt(id, v) { if (hudCache[id] !== v) { hudCache[id] = v; $(id).textContent = v; } }
function setBar(v, mark) {
  const q = Math.round(v * 300) / 300, mq = Math.round(mark * 300) / 300;
  if (hudCache.bar !== q) { hudCache.bar = q; $('progF').style.transform = `scaleX(${q})`; }
  if (hudCache.mark !== mq) { hudCache.mark = mq; $('progB').style.left = (mq * 100) + '%'; }
}
function hud() {
  const L = Game.L, P = Game.P;
  if (L.mode === 'story') {
    const pct = clamp(P.x / L.len, 0, 1), best = (D().lv[L.i] && D().lv[L.i].pct) || 0;
    setTxt('hName', L.tut ? T('tutorial') : L.boss ? bossName(L.w) : T('level', L.name));
    setTxt('hSub', L.tut ? T('attempt', Game.deaths + 1) : Game.practice ? T('practice') : T('attempt', Game.attempt));
    setTxt('hBolt', !L.tut && lvCoins(L.i).length ? `⚡ ${bits(Game.coins)}/3` : '');
    setTxt('hPct', Math.floor(pct * 100) + ' %');
    setBar(pct, best);
    setTxt('hDeaths', String(Game.deaths));
  } else {
    const m = Math.floor(P.x / METER), best = L.mode === 'daily' ? ((D().st.daily[Game.day] || {}).best || 0) : D().st.endBest;
    setTxt('hName', m + ' m');
    setTxt('hSub', T('recordM', best)); setTxt('hBolt', '');
    setTxt('hPct', 'x' + (L.spAt(P.x) / 6.5).toFixed(2));
    setBar(best ? Math.min(1, m / best) : 0, 1);
    setTxt('hDeaths', String(L.mode === 'daily' ? ((D().st.daily[Game.day] || {}).tries || 0) : D().st.endRuns));
  }
}

// ── DÉROULÉ D'UNE PARTIE ─────────────────────────────────────────
function startTutorial() {
  Game.mode = 'story'; Game.lvl = 0; Game.L = genTutorial(); Game.deaths = 0; Game.attempt = 1; Game.tut = true; Game.tutI = 0; Game.tutWait = null;
  Game.practice = true; Game.rec = []; Game.cps = []; Game.cp = null; Game.introShown = false; Game.marks = []; Game.coins = 0;
  timeFlags(); begin();
}
function startStory(i, practice) {
  Game.tut = false; Game.tutWait = null;
  Game.mode = 'story'; Game.lvl = i; Game.L = genStory(i); Game.deaths = 0; Game.attempt = 1;
  Game.practice = !!practice; Game.rec = []; Game.cps = []; Game.cp = null; Game.introShown = false; Game.marks = []; Game.coins = 0;
  timeFlags(); begin();
}
function startEndless(daily, retry) {
  Game.tut = false; Game.tutWait = null;
  Game.mode = daily ? 'daily' : 'endless'; Game.day = today();
  Game.seed = daily ? hashStr('DAILY' + Game.day) : (Math.random() * 4294967296) >>> 0;
  Game.L = newEndless(Game.seed, daily); Game.practice = false; Game.rec = []; Game.cps = []; Game.attempt = 1; Game.introShown = !!retry;
  if (!(daily && retry)) Game.marks = [];
  timeFlags(); begin();
}
function begin(fromCp) {
  const L = Game.L; view(L.spAt(0)); readyWorld(L.w);
  if (fromCp && Game.cp) { Game.P = clonePlayer(Game.cp.P); Game.t = Game.cp.t; }
  else {
    Game.P = newPlayer(); Game.t = 0; Game.coins = 0;
    if (L.mode === 'story' && Game.attempt > 1) {
      let fx = L.len; for (const o of L.obs) if (o.t !== 'sign') { fx = o.x0; break; }
      if (L.gaps.length) fx = Math.min(fx, L.gaps[0].x);
      const t0 = Math.max(0, Math.floor(fx / L.sp) - 62);
      for (let k = 0; k < t0; k++) Game.P.x += L.sp; // même arrondi que la simulation
      Game.t = t0;
    }
  }
  if (Game.pendingRes) { Game.pendingRes = false; applySettings(); resize(); if (Game.ecoMsg) { Game.ecoMsg = false; toastMsg(T('ecoOn')); } }
  Game.spawnX = Game.P.x; Game.t0 = Game.t;
  if (L.tut) { Game.tutWait = null; Game.tutI = L.steps.findIndex(s => (s.x || 1e9) > Game.P.x + 1); if (Game.tutI < 0) Game.tutI = L.steps.length; if (L.steps[Game.tutI] && L.steps[Game.tutI].k === 'air') Game.tutI--; }
  L.ci = 0; L.gi = 0;
  Game.trail = []; Game.usedDj = false; Game.acc = 0; Game.sx = Game.sy = 1;
  Game.px = Game.P.x; Game.py = Game.P.y; Game.vsp = L.spAt(Game.P.x); Game.hit = 0; Game.pops = []; Game.m100 = 0;
  Game.ph2 = L.boss && Game.P.x > L.len / 2; Game.passedBest = false;
  if (Game.practice) Game.bestX = 0;
  else if (L.mode === 'story') { const l = D().lv[L.i]; Game.bestX = l && l.pct > 0 && l.pct < 1 ? l.pct * L.len : 0; }
  else Game.bestX = (L.mode === 'daily' ? ((D().st.daily[Game.day] || {}).best || 0) : D().st.endBest) * METER;
  Inp.queued = false;
  if (L.mode === 'story' && !Game.practice) {
    const n = Math.ceil(L.len / L.sp) + 4;
    Game.cur = { ys: new Int16Array(n), n: 0, win: false };
  } else Game.cur = null;
  showScr(null); $('hud').classList.remove('off'); hudCache = {};
  Game.state = 'play'; resize();
  if (Game.wantPause) { Game.wantPause = false; pause(); return; }
  Portal.gameplay(true);
  startMusic();
  if (!fromCp && Game.attempt === 1 && !Game.introShown) {
    Game.introShown = true;
    if (L.tut) banner(T('tutorial'), T('tutSub'), 1600);
    else if (L.mode === 'story') banner(levelLabel(L), Game.practice ? T('practice') : T('chapter', L.w + 1, worldName(L.w)), 1400);
    else banner(L.mode === 'daily' ? T('daily') : T('endless'), T('tapToJump'), 1100);
  }
}
function startMusic() {
  const L = Game.L;
  Snd.start(L.w, L.bpm, L.boss, Game.t / 60);
}
function restart(byKey) {
  if (!Game.L) return;
  if (byKey) D().st.restarts++;
  if (Game.state === 'done') return startStory(Game.lvl, false);
  if (Game.mode === 'story') { if (Game.state === 'play' && Game.P.x > 30) { Game.deaths++; Game.attempt++; } Game.cp = null; Game.cps = []; begin(); }
  else startEndless(Game.mode === 'daily');
}

function die(type) {
  const P = Game.P, L = Game.L, s = D().st;
  Game.state = 'dying'; Snd.muffle(true); Snd.sfx('die');
  s.deaths++; s.dt[type] = (s.dt[type] || 0) + 1;
  if (Game.t - Game.t0 < 90 && !Game.cp) s.fastDeaths++;
  burst(P.x, P.y, 26, curSkin().c[1].length === 7 ? curSkin().c[1] : '#ff3333', 7);
  burst(P.x, P.y, 10, '#ffffff', 4);
  Game.shake = 14; Game.hit = .06; Game.dieAge = 0; Game.px = P.x; Game.py = P.y;
  Game.marks.push({ x: P.x, y: clamp(P.y, 40, G - 10) }); if (Game.marks.length > 40) Game.marks.shift();
  if (D().set.shake && navigator.vibrate) { try { navigator.vibrate(30); } catch (e) { } }
  if (D().set.flash) { const f = $('flash'); f.style.opacity = '1'; setTimeout(() => f.style.opacity = '0', 90); }
  let newBest = false;
  if (L.mode === 'story') {
    Game.deaths++; Game.attempt++;
    const pct = P.x / L.len;
    if (!Game.practice) {
      const l = D().lv[L.i] || (D().lv[L.i] = { done: false, best: 0, pct: 0 });
      newBest = !l.done && (l.pct || 0) > .02 && pct > (l.pct || 0) + .004;
      if (newBest) pop(P.x, clamp(P.y, 90, G - 40) - 46, T('newBestPct', Math.floor(pct * 100)), '#ffd84a', 18);
      l.pct = Math.max(l.pct || 0, pct);
      if (pct >= .99) D().fl.d99 = 1;
      if (Game.cur) { Game.rec.push(Game.cur); if (Game.rec.length > 80) Game.rec.splice(0, 1); }
    }
    Game.dieT = newBest ? .8 : .44;
    if (Game.deaths === 15 && !Game.practice) toastMsg(T('stuck'));
    Save.save();
  } else {
    Game.dieT = .7;
    endRun();
  }
  checkAch();
}
function afterDeath() {
  if (Game.mode === 'story') begin(Game.practice);
}

function win() {
  const L = Game.L, d = D();
  Snd.muffle(); Snd.sfx('win');
  Game.state = 'clear'; Game.clearT = 0; $('hud').classList.add('off');
  Portal.gameplay(false);
  burst(Game.P.x, Game.P.y, 30, '#ffd84a', 6);
  let line2;
  if (L.tut) {
    d.tutDone = 1; Game.tut = false;
    line2 = T('tutDoneS');
    Game.next = () => requireName(() => startStory(0, false));
  } else if (Game.practice) {
    d.st.practiceDone++;
    line2 = T('practiceOk');
    Game.next = () => startStory(L.i, false);
  } else {
    const l = d.lv[L.i] || (d.lv[L.i] = { done: false, best: 0, pct: 0 });
    const first = !l.done, improved = first || Game.deaths < l.best;
    l.pct = 1; if (improved) l.best = Game.deaths; l.done = true;
    if (Game.deaths >= 50) d.fl.per50 = 1;
    if (Game.deaths === 13) d.fl.ex13 = 1;
    if (!Game.usedDj && L.i >= 10) d.fl.nodj = 1;
    if (!d.set.music && !d.set.sfx) d.fl.silent = 1;
    const sNow = Game.deaths === 0 ? 3 : Game.deaths <= 5 ? 2 : 1;
    l.co = (l.co || 0) | Game.coins;
    line2 = '★'.repeat(sNow) + '☆'.repeat(3 - sNow) + '  ' + (Game.deaths === 0 ? T('noDeathUp') : Game.deaths === 1 ? T('death1Up') : T('deathsUp', Game.deaths)) + (!first && improved ? ' · ' + T('recUp') : '') + (lvCoins(L.i).length ? `  ⚡ ${bits(l.co)}/3` : '');
    if (improved) submitStory();
    if (first) Portal.happy();
    Game.next = L.i < 99 ? () => startStory(L.i + 1) : () => { quitToMenu(); openScr('story'); banner(T('congrats'), T('all100'), 3000); };
  }
  banner(L.tut ? T('tutDone') : levelLabel(L) + ' ✓', line2, 1500);
  if (L.tut) Snd.prepare(0, WORLDS[0].bpm, false);
  if (!Game.practice && L.i < 99) { const np = storyParams(L.i + 1); Snd.prepare(np.w, np.bpm, np.boss); if (L.i < 98) { const n2 = storyParams(L.i + 2); Snd.prepare(n2.w, n2.bpm, n2.boss); } }
  Save.save();
  checkAch();
}
function levelLabel(L) { if (L.tut) return T('tutorial'); return L.boss ? T('boss', bossName(L.w)) : T('level', L.name); }
let bannerTimer = 0;
function banner(t, s, ms) {
  const b = $('banner'); b.querySelector('.t').textContent = t; b.querySelector('.s').textContent = s || '';
  b.classList.remove('off', 'out'); void b.offsetWidth; b.classList.add('in');
  clearTimeout(bannerTimer); bannerTimer = setTimeout(() => b.classList.add('out'), ms);
}
function goNext() {
  if (Game.state !== 'clear' || !Game.next || Game.adWait) return;
  const f = Game.next;
  if (Game.practice || !Portal.active()) { Game.next = null; f(); return; }
  Game.adWait = true; // le portail limite lui-même la fréquence (une pub toutes les 3 min au plus)
  Portal.ad('midgame', () => { Game.adWait = false; if (Game.state === 'clear' && Game.next === f) { Game.next = null; f(); } });
}

function endRun() {
  const L = Game.L, m = Math.floor(Game.P.x / METER), s = D().st;
  s.endRuns += L.mode === 'endless' ? 1 : 0;
  s.endDist += m;
  let rec = false, best;
  if (L.mode === 'endless') {
    rec = m > s.endBest; if (rec) s.endBest = m; best = s.endBest;
  } else {
    const dd = s.daily[Game.day] || (s.daily[Game.day] = { best: 0, tries: 0 });
    dd.tries++; rec = m > dd.best; if (rec) dd.best = m; best = dd.best;
    if (!s.dailyDays.includes(Game.day)) s.dailyDays.push(Game.day);
    s.dailyBestEver = Math.max(s.dailyBestEver, m);
    for (const k of Object.keys(s.daily)) if (k < Game.day && Object.keys(s.daily).length > 40) delete s.daily[k];
  }
  if (m < 10) s.fastDeaths++;
  Save.save();
  Game.lastRun = { m, rec };
  setTimeout(() => {
    if (Game.state !== 'dying') return;
    startEndless(L.mode === 'daily', true);
    banner(m + ' m', rec ? T('newBest') : T('recordM', best), 1300);
  }, 550);
  if (rec && LB.online() && !D().name && !Game.askedName) { Game.askedName = true; setTimeout(() => toastMsg(T('recNoName')), 700); }
  if (rec) {
    const mode = L.mode, day = mode === 'daily' ? Game.day : 'all';
    const tries = mode === 'daily' ? s.daily[Game.day].tries : s.endRuns;
    LB.submit(mode, day, best, tries).then(ok => ok && LB.rank(mode, day, best)).then(rk => {
      if (!rk) return;
      toastMsg(T('worldRank', rk));
      if (mode === 'endless') { if (rk <= 100) D().fl.top100 = 1; if (rk <= 10) D().fl.top10 = 1; checkAch(); Save.save(); }
    });
  }
}

function submitStory() {
  let lv = 0, de = 0; for (let i = 0; i < 100; i++) { const l = D().lv[i]; if (l && l.done) { lv++; de += l.best; } }
  LB.submit('story', 'all', lv * 100000 - de, de, lv);
}

function pause() {
  if (Game.state === 'dying') { Game.wantPause = true; return; } // demandé pendant la mort : pause dès le nouvel essai
  if (Game.state !== 'play' && Game.state !== 'count') return;
  Game.state = 'pause'; Snd.stop(); D().st.pauses++; Portal.gameplay(false);
  $('bPractice').style.display = Game.mode === 'story' && !Game.L.tut ? '' : 'none';
  $('bPractice').textContent = Game.practice ? T('practiceOff') : T('practiceOn');
  clearTimeout(bannerTimer); $('banner').classList.add('off');
  refreshToggles(); showScr('s-pause'); checkAch();
}
function resume() {
  if (Game.state !== 'pause') return;
  showScr(null); Game.state = 'count'; Game.countT = 1.5; Game.acc = 0; Game.last = 0; Snd.sfx('click');
}
function quitToMenu() { Snd.stop(); Portal.gameplay(false); clearTimeout(bannerTimer); $('banner').classList.add('off'); Game.state = 'menu'; Game.L = null; Game.adWait = false; Game.wantPause = false; view(6.2); $('hud').classList.add('off');  Save.save(); openScr('home'); }

function timeFlags() {
  const h = new Date().getHours();
  if (h < 4) D().fl.night = 1;
  if (h >= 5 && h < 7) D().fl.dawn = 1;
  const td = today(); if (!D().st.days.includes(td)) D().st.days.push(td);
}

// ── EXPLOITS ─────────────────────────────────────────────────────
function checkAch() {
  const d = D(); let got = [], again = true;
  while (again) {
    again = false;
    for (const a of ACH) if (!d.ach[a.id]) { let ok = false; try { ok = a.ok(d); } catch (e) { } if (ok) { d.ach[a.id] = Date.now(); got.push(a); again = true; } }
  }
  if (got.length) { Save.save(); got.forEach(toast); if (Game.state !== 'dying') Portal.happy(); }
}
function skinCanvas(sk, px, locked) {
  const c = document.createElement('canvas'); c.width = c.height = px * 2;
  const g = c.getContext('2d'); g.translate(px * 1.04, px * 1.12); g.scale(px / 40, px / 40);
  if (sk.id === 'none') catPreview(g, curSkin(), NO_COS, 19, 0.6);
  else if (kindOf(sk) === 'cos') { g.translate(-6, 10); catPortrait(g, curSkin(), sk, 20, 0.6); }
  else catPreview(g, sk, NO_COS, 19, 0.6);
  return c;
}
const toastQ = []; let toastLive = 0;
function toast(a) { toastQ.push(a); pumpToast(); }
function pumpToast() {
  if (toastLive >= 2 || !toastQ.length) return;
  const a = toastQ.shift(); toastLive++;
  setTimeout(() => { toastLive--; pumpToast(); }, 2900);
  Snd.sfx('ach');
  const el = document.createElement('div'); el.className = 'toast' + (['play', 'dying', 'count', 'clear'].includes(Game.state) ? ' mini' : '');
  el.appendChild(skinCanvas(a.sk, 44));
  const tx = document.createElement('div');
  tx.innerHTML = `<div class="k"></div><div class="t"></div><div class="d"></div>`; tx.querySelector('.k').textContent = T('achUnlocked');
  tx.querySelector('.t').textContent = achName(a); tx.querySelector('.d').textContent = achDesc(a);
  el.appendChild(tx); $('toasts').appendChild(el);
  setTimeout(() => el.classList.add('out'), 2500); setTimeout(() => el.remove(), 2900);
}

// ── ÉCRANS ───────────────────────────────────────────────────────
function showScr(id) { document.querySelectorAll('.scr').forEach(s => s.classList.add('off')); if (id) $(id).classList.remove('off'); }
function openScr(name) {
  Snd.sfx('click');
  if (name === 'tut') { startTutorial(); return; }
  if (['cont', 'story', 'endless', 'daily'].includes(name) && !D().name && (D().tutDone || nextLevel() > 0)) { requireName(() => openScr(name)); return; }
  if (name === 'cont') { const i = nextLevel(); if (i === 0 && !D().tutDone) { startTutorial(); return; } if (i < 0) { buildStory(); showScr('s-story'); } else startStory(i); }
  else if (name === 'story') { buildStory(); showScr('s-story'); }
  else if (name === 'endless') startEndless(false);
  else if (name === 'daily') startEndless(true);
  else if (name === 'coll') { buildColl(); showScr('s-coll'); }
  else if (name === 'lb') { showScr('s-lb'); loadLb(lbMode); }
  else if (name === 'set') { buildSet(); showScr('s-set'); }
  else { Game.menuW = Math.floor(Math.max(0, nextLevel()) / 10); buildHome(); showScr('s-home'); }
}

function nextLevel() { for (let i = 0; i < 100; i++) if (!(D().lv[i] && D().lv[i].done)) return i; return -1; }
function buildHome() {
  const d = D();
  const ni = nextLevel(), np = ni >= 0 ? storyParams(ni) : null, nl = ni >= 0 ? d.lv[ni] : null;
  if (np) Snd.prepare(np.w, np.bpm, np.boss); // boucle musicale du prochain niveau prête avant de jouer
  $('bCont').firstChild.textContent = ni === 0 && !nl ? T('play') : ni < 0 ? T('storyDone') : T('cont');
  $('mCont2').textContent = $('mCont').textContent = ni < 0 ? T('replayFor') : (np.boss ? T('boss', bossName(np.w)) : T('level', np.name)) + (nl && nl.pct ? ' · ' + T('recPct', Math.floor(nl.pct * 100)) : '');
  $('hello').textContent = d.name ? T('hello', d.name) : T('tagline');
  let lv = 0; for (let i = 0; i < 100; i++) if (d.lv[i] && d.lv[i].done) lv++;
  $('mStory').textContent = `${lv}/100 · ★ ${starCount(d)}/300 · ⚡ ${boltCount(d)}/300`;
  $('mEnd').textContent = d.st.endBest ? T('endRec', d.st.endBest) : T('endNew');
  const dd = d.st.daily[today()];
  $('mDaily').textContent = dd ? (dd.tries > 1 ? T('dailyToday', dd.best, dd.tries) : T('dailyToday1', dd.best)) : T('dailyNew');
  $('mColl').textContent = `${Object.keys(d.ach).length}/${ACH.length}`;
  const c = $('homeSkin'), g = c.getContext('2d');
  homeSkinTick = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 120, 120); g.translate(64, 70); catPreview(g, curSkin(), curCos(), 26, performance.now() / 1000); };
}
let homeSkinTick = null;
setInterval(() => { if (!$('s-home').classList.contains('off') && homeSkinTick) homeSkinTick(); }, 33);

let storyCh = 0;
function lvUnlocked(i) { return i === 0 || !!(D().lv[i - 1] && D().lv[i - 1].done); }
function buildStory(ch) {
  const d = D();
  if (ch === undefined) { let i = 0; while (i < 99 && d.lv[i] && d.lv[i].done) i++; storyCh = Math.floor(i / 10); } else storyCh = ch;
  Game.menuW = storyCh; // le décor du chapitre choisi défile derrière
  $('stStars').textContent = `★ ${starCount(d)}/300`;
  const tabs = $('chTabs'); tabs.innerHTML = '';
  for (let w = 0; w < 10; w++) {
    const b = document.createElement('button'); b.textContent = w + 1;
    if (w === storyCh) b.className = 'on'; else if (!lvUnlocked(w * 10)) b.className = 'lk';
    b.onclick = () => { if (lvUnlocked(w * 10)) { Snd.sfx('click'); buildStory(w); } };
    tabs.appendChild(b);
  }
  $('chName').textContent = T('chapter', storyCh + 1, worldName(storyCh));
  const g = $('lvGrid'); g.innerHTML = '';
  let nextSet = false;
  for (let k = 0; k < 10; k++) {
    const i = storyCh * 10 + k, l = d.lv[i], un = lvUnlocked(i), s = starsOf(l), boss = k === 9;
    const c = document.createElement('div');
    c.className = 'lc' + (l && l.done ? ' done' : '') + (boss ? ' boss' : '') + (un ? '' : ' lck');
    if (un && !(l && l.done) && !nextSet) { c.className += ' nx'; nextSet = true; }
    c.innerHTML = `<b>${boss ? 'BOSS' : k + 1}</b><span class="st">${'★'.repeat(s)}<i>${'★'.repeat(3 - s)}</i></span><span class="dd">${l && l.done ? (l.best === 0 ? T('noDeath') : l.best === 1 ? T('death1') : T('deathsN', l.best)) : un ? (l && l.pct ? Math.floor(l.pct * 100) + ' %' : T('isNew')) : T('locked')}</span>${un && lvCoins(i).length ? `<span class="co">⚡ ${bits((l && l.co) || 0)}/3</span>` : ''}`;
    if (un) c.onclick = () => { Snd.unlock(); startStory(i); };
    g.appendChild(c);
  }
  $('chHint').textContent = T('starsHint');
  $('bTutCh').style.display = storyCh === 0 ? '' : 'none';
}

let collF = 'all', collSel = null, collK = 'coat';
function buildColl() {
  const d = D(), grid = $('collGrid'); grid.innerHTML = '';
  $('collCount').textContent = `${Object.keys(d.ach).length}/${ACH.length}`;
  document.querySelectorAll('#collKind button').forEach(b => b.classList.toggle('on', b.dataset.k === collK));
  const items = (collK === 'coat' ? [{ a: null, sk: BASE_COAT }, { a: null, sk: TUX_COAT }] : [{ a: null, sk: NO_COS }]).concat(ACH.filter(a => kindOf(a.sk) === collK).map(a => ({ a, sk: a.sk })));
  const worn = collK === 'coat' ? curSkin().id : curCos().id;
  for (const { a, sk } of items) {
    const got = !a || !!d.ach[a.id];
    if (collF === 'got' && !got) continue; if (collF === 'todo' && got) continue;
    const trial = Game.trialSkin === sk.id;
    const c = document.createElement('div'); c.className = 'cc' + (got || trial ? '' : ' lck') + (trial ? ' trial' : worn === sk.id ? ' on' : '');
    c.appendChild(skinCanvas(sk, 52));
    const tx = document.createElement('div');
    const pr = a && a.pr && !got ? a.pr(d) : null;
    const hidden = a && a.secret && !got;
    tx.innerHTML = `<div class="t"></div><div class="d"></div>${pr ? `<div class="pb"><i style="width:${Math.round(pr[0] / pr[1] * 100)}%"></i></div>` : ''}`;
    tx.querySelector('.t').textContent = hidden ? '???' : skinName(sk) + (trial ? ' · ' + T('trying') : '');
    tx.querySelector('.d').textContent = !a ? T(collK === 'coat' ? 'starter' : 'noCos') : hidden ? T('secret') : achDesc(a) + (pr ? ` (${pr[0]}/${pr[1]})` : '');
    if (!got && !hidden && !trial && Portal.active() && collSel === sk.id) {
      const b = document.createElement('button'); b.className = 'try'; b.textContent = T('tryAd');
      b.onclick = ev => { ev.stopPropagation(); Portal.ad('rewarded', ok => { if (ok) { Game.trialSkin = sk.id; toastMsg(T('trialOn')); buildColl(); } else toastMsg(T('adFail')); }); };
      tx.appendChild(b);
    }
    c.appendChild(tx);
    if (!got && !hidden && !trial && Portal.active()) c.onclick = () => { collSel = sk.id; Snd.sfx('click'); buildColl(); };
    const key = collK === 'coat' ? 'skin' : 'cos';
    if (got) c.onclick = () => { if (worn !== sk.id || Game.trialSkin) { Game.trialSkin = null; d[key] = sk.id; d.st.skinChanges++; Save.save(); Snd.sfx('star'); checkAch(); buildColl(); } };
    grid.appendChild(c);
  }
}

let lbMode = 'endless';
async function loadLb(mode) {
  lbMode = mode;
  document.querySelectorAll('#lbTabs button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
  const list = $('lbList'), info = $('lbInfo'); list.innerHTML = '';
  const day = mode === 'daily' ? today() : 'all', d = D();
  const fmt = r => mode === 'story' ? [T('lvls', r.extra), T('deathsLb', r.deaths)] : [`${r.score} m`, mode === 'daily' ? T('tries', r.deaths) : T('runs', r.deaths)];
  const mine = () => {
    if (mode === 'story') { let lv = 0, de = 0; for (let i = 0; i < 100; i++) { const l = d.lv[i]; if (l && l.done) { lv++; de += l.best; } } return { name: d.name, score: lv * 100000 - de, deaths: de, extra: lv, player_id: d.pid }; }
    if (mode === 'daily') { const x = d.st.daily[today()] || { best: 0, tries: 0 }; return { name: d.name, score: x.best, deaths: x.tries, player_id: d.pid }; }
    return { name: d.name, score: d.st.endBest, deaths: d.st.endRuns, player_id: d.pid };
  };
  const row = (r, rk) => {
    const e = document.createElement('div'); e.className = 'lr' + (r.player_id === d.pid ? ' me' : '');
    const [a, b] = fmt(r);
    e.innerHTML = `<span class="rk">${rk}</span><span class="nm"></span><span class="sc">${a}</span><span class="de">${b}</span>`;
    e.querySelector('.nm').textContent = r.name || T('you'); list.appendChild(e);
  };
  $('lbName').classList.toggle('off', !(LB.online() && !d.name));
  info.textContent = mode === 'story' ? T('lbStory') : mode === 'daily' ? T('lbDaily', LANG === 'fr' ? today().split('-').reverse().join('/') : today()) : T('lbEndless');
  if (!LB.online()) { info.textContent += T('lbOffline'); row(mine(), '—'); return; }
  const base = info.textContent; info.textContent = base + T('lbLoading');
  const rows = await LB.top(mode, day, 50);
  if (lbMode !== mode) return;
  info.textContent = base;
  if (!rows) { info.textContent += T('lbError'); row(mine(), '—'); return; }
  rows.forEach((r, i) => row(r, i + 1));
  if (!rows.some(r => r.player_id === d.pid)) { const me = mine(); if (me.score > 0) { const rk = await LB.rank(mode, day, me.score); row(me, rk || '—'); } }
  if (!rows.length) info.textContent += T('lbEmpty');
}

function refreshToggles() {
  const s = D().set;
  document.querySelectorAll('.tog,.tog2').forEach(b => { const k = b.dataset.s; b.classList.toggle('on', !!s[k]); b.textContent = (b.classList.contains('tog2') ? (k === 'music' ? T('musicTog') : T('sfxTog')) : '') + (s[k] ? T('on') : T('off')); });
  $('setLang').textContent = LANG === 'fr' ? 'FRANÇAIS' : 'ENGLISH';
}
function buildSet() { $('setName').value = D().name; $('setVol').value = D().set.vol; refreshToggles(); }
function applySettings() { const s = D().set; if (ECO !== !!s.eco) { ECO = !!s.eco; resize(); } Snd.S.music = s.music; Snd.S.sfx = s.sfx; Snd.setVol(s.vol); if (!s.music) Snd.stop(); }

// ── PARTAGE ──────────────────────────────────────────────────────
async function share(text) {
  const url = location.href.split('#')[0].split('?')[0];
  D().st.shares++; Save.save(); checkAch();
  try { if (navigator.share) { await navigator.share({ title: 'Meowball', text, url }); return; } } catch (e) { return; }
  try { await navigator.clipboard.writeText(text + ' ' + url); toastMsg(T('copied')); } catch (e) { }
}
function toastMsg(m) { const el = document.createElement('div'); el.className = 'toast'; el.innerHTML = '<div class="t"></div>'; el.querySelector('.t').textContent = m; $('toasts').appendChild(el); setTimeout(() => el.classList.add('out'), 1800); setTimeout(() => el.remove(), 2200); }

// ── ENTRÉES ──────────────────────────────────────────────────────
Inp.ptr = 0; Inp.key = false;
function updDown() { Inp.down = Inp.ptr > 0 || Inp.key; }
function pressStart() { if (Game.state === 'play') Inp.queued = true; }
function ptrEnd() { Inp.ptr = Math.max(0, Inp.ptr - 1); updDown(); }
cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
cv.addEventListener('touchend', e => e.preventDefault(), { passive: false });
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', e => { Snd.unlock(); Inp.ptr++; updDown(); if (Game.state === 'clear' && Game.clearT > .45) goNext(); else pressStart(); });
addEventListener('pointerup', ptrEnd); addEventListener('pointercancel', ptrEnd); addEventListener('blur', () => { Inp.ptr = 0; Inp.key = false; updDown(); });
const JUMP_KEYS = ['Space', 'ArrowUp', 'KeyW', 'KeyZ'];
addEventListener('keydown', e => {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') { if (e.key === 'Enter' && document.activeElement.id === 'inp') $('bName').click(); if (e.key === 'Enter' && document.activeElement.id === 'inpName') $('bName2').click(); return; }
  if (Portal.busy()) return;
  if (JUMP_KEYS.includes(e.code)) {
    e.preventDefault(); if (e.repeat) return; Snd.unlock();
    Inp.key = true; updDown();
    if (Game.state === 'play') pressStart();
    else if (Game.state === 'clear' && Game.clearT > .45) goNext();
  } else if (e.code === 'KeyR' && !e.repeat) { if (['play', 'dying', 'pause'].includes(Game.state)) restart(true); }
  else if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) { if (['play', 'count', 'dying'].includes(Game.state)) pause(); else if (Game.state === 'pause') resume(); }
});
addEventListener('keyup', e => { if (JUMP_KEYS.includes(e.code)) { Inp.key = false; updDown(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); Snd.stop(); Save.save(); } });
addEventListener('resize', resize);

// boutons
$('pbtn').addEventListener('pointerdown', e => { e.stopPropagation(); pause(); });
function cleanName(v) { return String(v || '').trim().toUpperCase().replace(/[^A-Z0-9ÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ _-]/g, '').slice(0, 12).trim(); }
// Envoie au classement tous les records déjà faits, dès qu'un pseudo existe
function submitAll() {
  const d = D(), dd = d.st.daily[today()];
  if (d.st.endBest > 0) LB.submit('endless', 'all', d.st.endBest, d.st.endRuns);
  if (dd && dd.best > 0) LB.submit('daily', today(), dd.best, dd.tries);
  if (Object.values(d.lv).some(l => l && l.done)) submitStory();
}
// renvoie '' si le pseudo est accepté, sinon la clé du message d'erreur
function nameErr(v) { const n = cleanName(v); return n.length < 3 ? 'nameShort' : isBadName(n) ? 'nameBad' : ''; }
function setName(v) { if (nameErr(v)) return false; D().name = cleanName(v); Save.save(); submitAll(); return true; }
function requireName(next) {
  if (D().name) return next();
  Snd.stop(); Portal.gameplay(false); Game.state = 'menu'; Game.L = null; $('hud').classList.add('off'); $('banner').classList.add('off');
  Game.afterName = next; $('nameErr').textContent = ''; $('inpName').value = ''; showScr('s-name'); setTimeout(() => $('inpName').focus(), 50);
}
$('bName2').onclick = () => {
  const e = nameErr($('inpName').value);
  if (e) { $('nameErr').textContent = T(e); Snd.sfx('die'); return; }
  setName($('inpName').value); $('nameErr').textContent = ''; $('inpName').blur(); Snd.sfx('star');
  const f = Game.afterName; Game.afterName = null; if (f) f(); else openScr('home');
};
$('bName').onclick = () => {
  const ne = nameErr($('inp').value); if (ne) { $('inp').value = ''; $('inp').placeholder = T(ne === 'nameBad' ? 'nameBad' : 'nameNeeded'); return; }
  setName($('inp').value);
  $('inp').blur(); setTimeout(() => loadLb(lbMode), 600);
};
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { Snd.unlock(); openScr(b.dataset.go); });
$('bResume').onclick = resume;
$('bRestart').onclick = () => { showScr(null); Game.state = 'play'; restart(); };
$('bPractice').onclick = () => startStory(Game.lvl, !Game.practice);
$('bQuit').onclick = quitToMenu;
$('bShare3').onclick = () => Game.mode === 'story' ? share(T('shareLvl', levelLabel(Game.L).toLowerCase())) : Game.mode === 'daily' ? share(T('shareDaily', (D().st.daily[Game.day] || {}).best || 0)) : share(T('shareEnd', D().st.endBest));
document.querySelectorAll('#collKind button').forEach(b => b.onclick = () => { collK = b.dataset.k; collSel = null; Snd.sfx('click'); buildColl(); });
document.querySelectorAll('#collTabs button').forEach(b => b.onclick = () => { collF = b.dataset.f; document.querySelectorAll('#collTabs button').forEach(x => x.classList.toggle('on', x === b)); buildColl(); });
document.querySelectorAll('#lbTabs button').forEach(b => b.onclick = () => loadLb(b.dataset.m));
document.querySelectorAll('.tog,.tog2').forEach(b => b.onclick = () => { const s = D().set, k = b.dataset.s; s[k] = !s[k]; Save.save(); applySettings(); refreshToggles(); });
$('setVol').oninput = e => { D().set.vol = +e.target.value; applySettings(); Save.save(); };
$('setName').onchange = e => { const ne = nameErr(e.target.value); if (ne) { toastMsg(T(ne)); e.target.value = D().name; return; } setName(e.target.value); e.target.value = D().name; };
$('setLang').onclick = () => { LANG = LANG === 'fr' ? 'en' : 'fr'; D().set.lang = LANG; Save.save(); applyLang(); refreshToggles(); Snd.sfx('click'); };
let resetArm = 0;
$('bReset').onclick = () => {
  if (Date.now() - resetArm > 3000) { resetArm = Date.now(); $('bReset').textContent = T('resetSure'); setTimeout(() => $('bReset').textContent = T('reset'), 3000); return; }
  Save.reset(); applySettings(); toastMsg(T('resetDone')); openScr('home');
};
let logoTaps = 0;
$('logo').onclick = () => { if (++logoTaps === 10) { D().fl.logo = 1; Save.save(); checkAch(); } };

// ── DÉMARRAGE ────────────────────────────────────────────────────
Save.load(); applySettings(); timeFlags(); Save.save();
if (document.fonts) document.fonts.load('900 20px "Baloo 2"').catch(() => {});
LANG = D().set.lang || detectLang(); applyLang(); ECO = !!D().set.eco;
resize();
openScr('home');
// Sur CrazyGames : SDK, et pseudo repris du compte du joueur s'il n'en a pas encore
Portal.init(u => { if (!D().name && setName(u)) { if (!$('s-home').classList.contains('off')) buildHome(); } });
checkAch();
requestAnimationFrame(frame);
addEventListener('pagehide', () => Save.save());
