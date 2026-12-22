// ════════════════════════════════════════════════════════════════
//  LES 10 UNIVERS : décors, sols et obstacles thématiques.
//  Tout est dessiné une seule fois dans des images (voir tilesFor dans game.js), puis recopié.
//  Repère : y = 0 au niveau du sol, négatif vers le haut. Aucune incidence sur la physique.
//  K = crayon : p(chemin,couleur,alpha) l(chemin,couleur,épaisseur,alpha) c(cercle) e(ellipse) r(rect) g(x,y,éch,rot,fn)
//  rep(fn) = dessine fn trois fois (gauche, centre, droite) pour que la tuile boucle sans couture.
// ════════════════════════════════════════════════════════════════
const FARP = 1200, NEARP = 1600, GRP = 480, TILE_H = 440, GR_H = 290;
const DGR = '#ff7d6b', DLT = '#ffd0c2'; // danger : même corail dans presque tous les univers

function canvasPen(c) {
  const fill = (f, a) => { c.globalAlpha = a === undefined ? 1 : a; c.fillStyle = f; };
  const K = {
    p(d, f, a) { fill(f, a); c.fill(new Path2D(d)); },
    l(d, col, w, a) { c.globalAlpha = a === undefined ? 1 : a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); },
    c(x, y, r, f, a) { fill(f, a); c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); },
    e(x, y, rx, ry, f, a) { fill(f, a); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.2832); c.fill(); },
    r(x, y, w, h, f, a) { fill(f, a); c.fillRect(x, y, w, h); },
    g(x, y, s, rot, fn) { c.save(); c.translate(x, y); if (rot) c.rotate(rot * Math.PI / 180); if (s !== 1) c.scale(s, s); fn(); c.restore(); },
  };
  return K;
}
function repeater(K, per, seed) {
  let n = 0;
  return fn => { const sd = seed * 97 + (++n) * 7919; for (const dx of [-per, 0, per]) K.g(dx, 0, 1, 0, () => fn(rngOf(sd))); };
}
const pick = (r, a) => a[Math.floor(r() * a.length)];
// relief périodique : la courbe se raccorde aux bords de la tuile
function waveD(per, base, fs) { let d = `M0 12`; for (let x = 0; x <= per; x += 16) { let h = 0; for (const [a, f, ph] of fs) h += a * Math.sin(x / per * 6.2832 * f + ph); d += `L${x} ${(-base - h).toFixed(1)}`; } return d + `L${per} 12Z`; }
const tri3 = (K, a, b) => { K.p('M0 0L11 -28L22 0Z', a); K.p('M11 -28L22 0H13.5Z', b, .6); };
// tête de chat, réutilisée en statues, enseignes, nuages
function catMask(K, fur, ink, inner, eyes = 'closed') {
  K.p('M-46 -14L-44 -58L-14 -40Z', fur); K.p('M46 -14L44 -58L14 -40Z', fur); K.p('M-39 -28L-38 -47L-24 -39Z', inner); K.p('M39 -28L38 -47L24 -39Z', inner);
  K.e(0, 0, 52, 43, fur);
  for (const s of [-1, 1]) eyes === 'closed' ? K.l(`M${s * 21 - 8} 2q8 8 16 0`, ink, 4) : K.e(s * 21, 2, 7, 9, ink);
  K.p('M-5 13h10l-5 6z', inner); K.l('M0 19q-5 6-10 2M0 19q5 6 10 2', ink, 3);
}
function firD(x, h, dy = 0) { let d = ''; for (let i = 0; i < 3; i++) { const w = h * (.15 + .07 * i), yt = -h + h * .22 * i + dy, yb = yt + h * .42; d += `M${x - w} ${yb}L${x} ${yt}L${x + w} ${yb}Z`; } return d + `M${x - h * .03} ${dy}V${-h * .2 + dy}H${x + h * .03}V${dy}Z`; }
function yarnBall(K, x, y, r, a, d) { K.g(x, y, r / 100, 0, () => { K.c(0, 0, 100, a); K.l('M-94 -24Q-20 -104 72 -64M-98 14Q-20 -74 94 -30M-84 50Q0 -40 98 6', d, 9); K.l('M-34 92Q56 64 86 -2M-70 68Q0 66 40 20M14 97Q74 76 90 34', d, 9); }); }

const UNIV = [
// 1 ── LES TOITS DE LA VILLE
{ sky: ['#3d2f6b', '#c0779a', '#ffc08f'], haze: ['#c0779a', .16], amb: 'star', wall: ['#f0b58a', '#8a5a6e'], gap: ['#1f1838', '#171129', '#8f6a9e'], sub: '#332650',
  cel(K, w) { K.c(w * .78, -290, 50, '#ffe6c0'); K.c(w * .78 - 18, -300, 8, '#f7d3a8'); K.c(w * .78 + 16, -275, 11, '#f7d3a8'); },
  far(K, rep) { rep(r => { let x = 0; while (x < FARP - 1) { const w = Math.min(FARP - x, 44 + r() * 50), h = 120 + r() * 120; K.r(x, -h, w + 1, h + 10, '#8f6a9e'); if (r() < .3) K.r(x + w / 2 - 1.5, -h - 26, 3, 26, '#8f6a9e'); x += w; } }); },
  near(K, rep) {
    rep(r => { let x = 0; while (x < NEARP - 40) { const w = Math.min(NEARP - x, 80 + r() * 60), h = 70 + r() * 100; K.r(x, -h, w, h + 10, '#5b4581');
      for (let i = 0; i < Math.floor((w - 18) / 22); i++) for (let k = 0; k < Math.floor((h - 18) / 30); k++) if (r() < .5) K.r(x + 13 + i * 22, -h + 14 + k * 30, 10, 15, pick(r, ['#ffd48a', '#ffd48a', '#f9a98c']));
      const q = r(); if (q < .3) K.g(x + w / 2, -h, 1, 0, () => { K.l('M-12 0V-16M12 0V-16', '#443266', 4); K.r(-18, -46, 36, 32, '#443266'); K.p('M-22 -46L0 -62L22 -46Z', '#443266'); }); else if (q < .5) { K.r(x + 14, -h - 22, 16, 22, '#443266'); K.r(x + 11, -h - 26, 22, 6, '#6b5590'); }
      x += w + r() * 14; } });
    rep(() => { for (const [a, b] of [[0, 400], [400, 800], [800, 1200], [1200, 1600]]) K.l(`M${a} -215Q${a + 200} -175 ${b} -215`, '#3c2c5c', 2.5);
      ['#f7a8a0', '#ffe3a0', '#a9e3cf', '#c6b3f2'].forEach((k, i) => { for (const o of [120, 960]) K.p(`M${o + i * 38} ${-200 + i * 1.5}h24v24l-12-6l-12 6z`, k); }); }); },
  ground(K) { K.r(0, 0, GRP, GR_H, '#332650'); for (let y = 0; y < 12; y++) for (let x = 0; x < 10; x++) K.r(x * 48 + (y % 2) * 24, 24 + y * 22, 34, 10, '#43335f'); K.r(0, 0, GRP, 12, '#f0b58a'); K.r(0, 12, GRP, 3, '#b97f72'); },
  spike(K) { tri3(K, DGR, DLT); K.r(1, -4, 20, 4, '#6b5a86'); },
  saw(K) { for (let a = 0; a < 6; a++) K.g(0, 0, 1, a * 60, () => K.p('M0 0Q17 -20 7 -40Q-13 -32 0 0Z', DGR)); K.c(0, 0, 10, DLT); K.c(0, 0, 4, '#6b5a86'); } },
// 2 ── LA FORÊT
{ sky: ['#7fc7c4', '#b8dfc4', '#e9f3c4'], haze: ['#a9dcc0', .2], amb: 'fly', wall: ['#8a6a52', '#5c4338'], gap: ['#5fb8c9', '#3f93ab', '#c9f0f0'], sub: '#4a3a3f',
  cel(K, w) { const x = w * .74; K.c(x, -300, 80, '#fff4c4', .3); K.c(x, -300, 54, '#fff4c4'); for (let a = 0; a < 4; a++) K.p(`M${x} -300L${x - 300 + a * 130} 0H${x - 240 + a * 130}Z`, '#fff4c4', .13); },
  far(K, rep) { K.r(0, -70, FARP, 82, '#86c3a4'); rep(r => { for (let i = 0; i < 22; i++) K.p(firD(i * 54.5 + r() * 20, 170 + r() * 90), '#86c3a4'); }); },
  near(K, rep) { K.r(0, -46, NEARP, 58, '#4f9a86'); rep(r => { for (let i = 0; i < 18; i++) K.p(firD(i * 88.9 + r() * 30, 150 + r() * 90, 4), '#4f9a86'); });
    rep(r => { for (let i = 0; i < 6; i++) { const x = 90 + i * 266 + r() * 80, w = 24 + r() * 14, h = 235 + r() * 40;
      K.p(`M${x - w} 6Q${x - w * .45} -50 ${x - w * .5} ${-h}H${x + w * .5}Q${x + w * .45} -50 ${x + w} 6Z`, '#2c5f5e'); K.p(`M${x + w * .3} -150q30 -10 44 -40l7 5q-8 40 -50 54z`, '#2c5f5e');
      for (const [a, b, q] of [[-46, 10, 46], [48, 6, 44], [0, -34, 58], [-24, 30, 34], [30, 32, 32]]) K.c(x + a, -h + b, q, '#2c5f5e'); for (const [a, b, q] of [[-40, 0, 24], [22, -44, 28]]) K.c(x + a, -h + b, q, '#3a7571');
      if (i % 3 === 1) { K.c(x, -120, 13, '#1e4547'); K.c(x - 5, -122, 2.8, '#ffe3a0'); K.c(x + 5, -122, 2.8, '#ffe3a0'); } }
      for (let i = 0; i < 9; i++) K.g(30 + i * 177 + r() * 60, 0, .7 + r() * .6, 0, () => { K.r(-6, -20, 12, 22, '#fff1dc'); K.p('M-22 -18Q-20 -44 0 -44Q20 -44 22 -18Z', pick(r, ['#f7b27a', '#c6b3f2', '#f3d58a'])); K.c(-8, -30, 4, '#fff1dc'); K.c(8, -28, 3, '#fff1dc'); }); }); },
  ground(K) { K.r(0, 0, GRP, GR_H, '#4a3a3f'); for (let i = 0; i < 16; i++) K.e(20 + (i * 137) % 440, 42 + (i * 61) % 230, 13, 8, '#5d4a4f'); K.r(0, 0, GRP, 15, '#8ccf7e'); for (let x = 0; x <= GRP; x += 24) K.c(x, 13, 12, '#8ccf7e'); K.r(0, 0, GRP, 4, '#b5e6a0'); },
  spike(K) { tri3(K, DGR, DLT); K.l('M1 -5Q11 -15 21 -5', '#b34f55', 3); },
  saw(K) { for (let a = 0; a < 12; a++) K.g(0, 0, 1, a * 30, () => K.p('M-7 -22L0 -40L7 -22Z', DGR)); K.c(0, 0, 26, '#a8624a'); K.c(-8, -8, 7, '#c98463'); } },
// 3 ── LE PORT
{ sky: ['#8fd0e0', '#d3e3d6', '#ffe4c4'], haze: ['#cfe8e6', .14], amb: 'gull', wall: ['#4a6a86', '#fff6ea'], gap: ['#3e8ba6', '#2f7391', '#bfe6ea'], sub: '#3e8ba6',
  cel(K, w) { K.c(w * .3, -195, 52, '#fff0c0'); for (const [x, y, q] of [[.5, -300, 62], [.86, -335, 50], [.12, -350, 46]]) { K.e(w * x, y, q, 12, '#fff', .75); K.e(w * x - q * .3, y - 9, q * .5, 14, '#fff', .75); } },
  far(K, rep) { K.p(waveD(FARP, 128, [[16, 2, 0], [8, 5, 1]]), '#9dc9d8'); rep(() => K.g(760, -108, .95, 0, () => { K.p('M12 -176L170 -206V-146Z', '#fff0c0', .5); K.p('M-22 0L-15 -150H15L22 0Z', '#fff6ea'); K.p('M-20 -40L-18 -75H18L20 -40Z', '#f59f8a'); K.p('M-17 -105L-16 -135H16L17 -105Z', '#f59f8a'); K.r(-20, -158, 40, 8, '#3f5870'); K.r(-12, -182, 24, 24, '#ffe3a0'); K.p('M-18 -182L0 -200L18 -182Z', '#3f5870'); }));
    rep(() => { for (const [x, k] of [[180, '#f7c9a0'], [222, '#a9d8c4'], [262, '#f7a8a0'], [304, '#ffe3a0']]) { K.r(x, -146, 38, 40, k); K.p(`M${x - 3} -146L${x + 19} -166L${x + 41} -146Z`, '#8a6a7a'); K.r(x + 8, -136, 8, 10, '#5f7f98'); K.r(x + 22, -136, 8, 10, '#5f7f98'); } });
    K.r(0, -110, FARP, 122, '#5aa9c0'); rep(r => { for (let i = 0; i < 26; i++) K.r(r() * FARP, -100 + r() * 90, 40 + r() * 50, 3, '#8fd0da'); }); },
  near(K, rep) { const boat = (x, y, s, k, sail) => K.g(x, y, s, 0, () => { K.p('M-60 0H60L44 28H-44Z', k); K.r(-60, -4, 120, 7, '#fff6ea'); K.r(-3, -96, 6, 94, '#6a4c43'); if (sail) { K.p('M6 -92L50 -14H6Z', '#fff6ea'); K.p('M-6 -80L-38 -14H-6Z', sail); } else { K.r(-30, -36, 40, 34, '#fff6ea'); K.r(-22, -28, 12, 12, '#5aa9c0'); } K.l('M-66 30q12 -8 24 0t24 0t24 0t24 0t24 0', '#bfe6ea', 3); });
    rep(() => { boat(140, -70, .9, '#e79a78', '#ffd8b8'); boat(470, -44, 1.05, '#5f86b8'); boat(800, -62, 1, '#7fbfa5', '#f7c9d0'); boat(1130, -48, .95, '#c98fb0'); boat(1420, -66, 1.05, '#e8b765', '#cfe4f4'); }); },
  ground(K) { K.r(0, 0, GRP, GR_H, '#3e8ba6'); for (let x = 0; x < 4; x++) { K.r(x * 120 + 24, 20, 18, GR_H, '#6d4a40'); K.r(x * 120 + 24, 20, 5, GR_H, '#83594c'); } for (let i = 0; i < 4; i++) K.g(80 + i * 122, 90 + (i * 53) % 130, .9, i % 2 ? 0 : 180, () => { K.p('M-18 0Q0 -14 18 0Q0 14 -18 0ZM14 0L28 -10V10Z', pick(() => i / 4, ['#ffd48a', '#f7a8a0', '#a9e3cf', '#ffd48a'])); K.c(-9, -2, 2, '#333'); }); K.r(0, 0, GRP, 26, '#b57f5f'); for (let x = 0; x < GRP; x += 48) K.r(x, 0, 3, 26, '#8f6049'); K.r(0, 0, GRP, 7, '#dba67d'); },
  spike(K) { for (const a of [-62, -32, 32, 62]) K.g(11, -5, 1, a, () => K.p('M-3 0L0 -15L3 0Z', DGR)); K.p('M7 -4L11 -28L15 -4Z', DGR); K.p('M11 -28L15 -4H11Z', DLT, .6); K.p('M1 0a10 9 0 0 1 20 0Z', '#7a3f5e'); },
  saw(K) { for (let a = 0; a < 8; a++) K.g(0, 0, 1, a * 45, () => { K.r(-3, -37, 6, 37, DGR); K.c(0, -36, 4.5, DLT); }); K.l('M0 -25A25 25 0 1 1 -.1 -25', DGR, 8); K.c(0, 0, 8, DLT); } },
// 4 ── LE DÉSERT DES CHATS SACRÉS
{ sky: ['#f59a86', '#fbb890', '#ffd59a'], haze: ['#ffd09a', .16], amb: 'dust', dg: '#a62c5c', dl: '#ffb9a8', wall: ['#a85a46', '#7a3a38'], gap: ['#f2c078', '#d99a55', '#fbe0a8'], sub: '#a85a46',
  cel(K, w) { K.c(w * .52, -230, 112, '#fff0b8', .35); K.c(w * .52, -230, 86, '#fff0b8'); },
  far(K, rep) { rep(() => { for (const [x, w, h] of [[170, 170, 190], [330, 110, 120], [780, 190, 205], [960, 120, 130], [640, 80, 86]]) { K.p(`M${x - w} 0L${x} ${-h}L${x + w} 0Z`, '#eaa069'); K.p(`M${x} ${-h}L${x + w} 0H${x + w * .25}Z`, '#d98a5c'); } }); K.p(waveD(FARP, 44, [[14, 2, 1], [8, 3, 4]]), '#e08e5f'); },
  near(K, rep) { rep(() => {
      const sph = (x, s) => K.g(x, 4, s, 0, () => { K.p('M-150 0V-36Q-150 -70 -110 -74L20 -80L34 -44H112Q126 -42 126 -20V0Z', '#c8744f'); K.p('M-150 0V-20Q-120 -44 -84 -20V0Z', '#b5633f'); K.p('M-8 -62L-18 -140Q-12 -182 34 -182Q80 -182 86 -140L76 -62Z', '#4f86a0'); for (let i = 0; i < 4; i++) K.r(-12 + i * 2.6, -120 + i * 15, 92 - i * 5.2, 5, '#ffd48a'); K.g(34, -132, .92, 0, () => { catMask(K, '#d9875d', '#5a2f35', '#f2b28c'); K.p('M-9 -42H9L0 -24Z', '#ffd48a'); }); });
      sph(520, 1.02); K.g(1240, 0, 1, 0, () => { K.p('M-20 6L-14 -170L0 -190L14 -170L20 6Z', '#c8744f'); K.p('M0 -190L14 -170L20 6H4Z', '#b5633f'); for (let i = 0; i < 4; i++) K.p(['M-8 8L-6 -8L0 -2L6 -8L8 8Z', 'M-9 0Q0 -9 9 0Q0 9 -9 0Z'][i % 2].replace(/M/, 'M'), '#f2c078', .0); K.g(0, -130, .16, 0, () => catMask(K, '#ffd48a', '#8a4238', '#b5633f')); K.l('M-6 -100H6M-7 -84H7M-6 -68H6M-8 -52H8', '#ffd48a', 3); });
      for (const [x, s] of [[70, 1], [820, 1.15], [905, .85], [1480, 1.05]]) K.g(x, 4, s, 0, () => { K.l('M0 0Q6 -50 -4 -96', '#8a5a42', 10); for (const q of [-1, -.6, .6, 1]) K.l(`M-4 -96Q${q * 30} ${-130 + Math.abs(q) * 8} ${q * 56} ${-96 + Math.abs(q) * 8}`, '#5f9a7c', 9); }); });
    K.p(waveD(NEARP, 14, [[9, 3, 2], [4, 5, 0]]), '#cd7852'); },
  ground(K) { K.r(0, 0, GRP, GR_H, '#a85a46'); for (let y = 0; y < 7; y++) { K.r(0, 54 + y * 40, GRP, 3, '#8d4639'); for (let x = 0; x < 6; x++) K.r(x * 80 + (y % 2) * 40, 16 + y * 40, 3, 38, '#8d4639'); } K.r(0, 0, GRP, 14, '#f2c078'); K.r(0, 0, GRP, 4, '#fbe0a8'); K.p('M52 42L54 26L60 32L66 26L68 42Z', '#f2c078'); K.p('M211 34Q220 25 229 34Q220 43 211 34Z', '#f2c078'); K.l('M380 26V44M373 31H387', '#f2c078', 3); },
  spike(K) { K.l('M11 -4V-21M11 -9H4.5V-14M11 -11H17.5V-17', '#a62c5c', 7); K.l('M10 -5V-20', '#ffb9a8', 1.5); for (const [x, y] of [[11, -28], [4.5, -20.5], [17.5, -23]]) K.p(`M${x - 2.5} ${y + 5}L${x} ${y}L${x + 2.5} ${y + 5}Z`, '#ffb9a8'); },
  saw(K) { for (let a = 0; a < 12; a++) K.g(0, 0, 1, a * 30, () => K.p('M-7 -23L0 -40L7 -23Z', '#a62c5c')); K.c(0, 0, 26, '#a62c5c'); K.c(0, 0, 17, '#ffb9a8'); K.c(0, 0, 7, '#a62c5c'); } },
// 5 ── LES SOMMETS
{ sky: ['#1d2454', '#4b6fa8', '#8fb7dc'], haze: ['#7fa6d0', .12], amb: 'snow', wall: ['#b4def2', '#6fa8cc'], gap: ['#14284a', '#0f1e3a', '#b4def2'], sub: '#8cc6e6',
  cel(K, w) { K.p(`M0 -360Q${w * .2} -450 ${w * .45} -380T${w} -430V-350Q${w * .7} -300 ${w * .45} -320T0 -270Z`, '#7ff0cf', .4); K.p(`M0 -410Q${w * .3} -480 ${w * .55} -420T${w} -470V-410Q${w * .7} -370 ${w * .4} -385T0 -330Z`, '#b79cf5', .4); },
  far(K, rep) { rep(() => { for (const [x, w, h] of [[90, 190, 230], [330, 210, 270], [600, 200, 215], [830, 220, 280], [1060, 190, 235]]) { K.p(`M${x - w} 10L${x} ${-h}L${x + w} 10Z`, '#5a7fb0'); K.p(`M${x} ${-h}L${x - w * .29} ${-h * .7}L${x - w * .12} ${-h * .76}L${x} ${-h * .64}L${x + w * .14} ${-h * .75}L${x + w * .29} ${-h * .7}Z`, '#d8ecfa'); } }); },
  near(K, rep) { rep(() => { for (const [x, w, h] of [[200, 180, 140], [560, 200, 165], [930, 190, 135], [1300, 210, 160]]) { K.p(`M${x - w} 10L${x} ${-h}L${x + w} 10Z`, '#3f6196'); K.p(`M${x} ${-h}L${x - w * .29} ${-h * .7}L${x - w * .1} ${-h * .78}L${x} ${-h * .66}L${x + w * .13} ${-h * .77}L${x + w * .29} ${-h * .7}Z`, '#eef8ff'); } });
    rep(r => { const f = (x, h) => { K.p(firD(x, h, 3), '#24476e'); for (let i = 0; i < 3; i++) { const q = .07 + .025 * i, y = 3 - h + h * .22 * i; K.p(`M${x} ${y}L${x - h * q} ${y + h * .19}q${h * q / 2} ${-h * .05} ${h * q} 0q${h * q / 2} ${h * .05} ${h * q} 0Z`, '#eef8ff'); } }; for (let i = 0; i < 17; i++) f(20 + i * 94 + r() * 40, 80 + r() * 60);
      for (const x of [400, 1160]) K.g(x, 0, 1, 0, () => { for (let i = 0; i < 3; i++) K.c(28 + i * 6, -104 - i * 16, 6 + i * 2, '#fff', .5); K.r(20, -92, 12, 40, '#8a5a50'); K.r(-44, -44, 88, 50, '#8a5a50'); K.p('M-60 -40L0 -86L60 -40Z', '#eef8ff'); K.r(-28, -30, 18, 16, '#ffd98a'); K.r(10, -32, 20, 36, '#5f3b3a'); }); }); },
  ground(K) { K.r(0, 0, GRP, GR_H, '#8cc6e6'); for (let i = 0; i < 5; i++) { K.p(`M${40 + i * 120} 34h30l-60 ${GR_H - 40}h-22z`, '#b4def2', .55); } K.r(0, 0, GRP, 15, '#fff'); for (let x = 0; x <= GRP; x += 30) K.e(x, 14, 17, x % 60 ? 7 : 11, '#fff'); },
  spike(K) { K.p('M0 0L6 -20L8.5 -9L12 -28L16 -9L18 -17L22 0Z', DGR); K.p('M12 -28L16 -9L18 -17L22 0H12Z', DLT, .65); },
  saw(K) { for (let a = 0; a < 6; a++) K.g(0, 0, 1, a * 60, () => K.l('M0 0V-36M-10 -33L0 -22L10 -33M-8 -17L0 -9L8 -17', DGR, 7)); K.c(0, 0, 10, DLT); } },
// 6 ── L'USINE À CROQUETTES
{ sky: ['#2b4a5e', '#6f8f8a', '#f0c48f'], haze: ['#b9b08f', .12], amb: 'steam', wall: ['#f3c677', '#b07b45'], gap: ['#c9704a', '#a4553c', '#f0a878'], sub: '#2f4a5a',
  cel(K, w) { K.c(w * .72, -215, 46, '#ffe9bd', .9); for (const [x, y, q] of [[.25, -330, 60], [.6, -360, 46], [.95, -300, 54]]) { K.e(w * x, y, q, 15, '#9db3a8', .5); K.e(w * x + q * .3, y - 12, q * .5, 15, '#9db3a8', .5); } },
  far(K, rep) { rep(r => { let x = 0; while (x < FARP - 1) { const n = 3 + Math.floor(r() * 3), w = Math.min(FARP - x, n * 40), h = 80 + r() * 50; K.r(x, -h, w, h + 10, '#5c7f84'); for (let i = 0; i < Math.floor(w / 40); i++) K.p(`M${x + i * 40} ${-h}V${-h - 28}L${x + i * 40 + 40} ${-h}Z`, '#5c7f84'); if (w > 90) { const cx0 = x + 24, ch = h + 70 + r() * 50; K.p(`M${cx0 - 11} ${-h}L${cx0 - 8} ${-ch}H${cx0 + 8}L${cx0 + 11} ${-h}Z`, '#5c7f84'); K.r(cx0 - 10, -ch, 20, 8, '#f0a878'); for (let i = 0; i < 3; i++) K.c(cx0 + 10 + i * 16, -ch - 12 - i * 14, 9 + i * 5, '#dfe3d0', .4); } x += w; } }); },
  near(K, rep) { rep(() => {
      for (const y of [-175, -158]) K.r(0, y, NEARP, 8, '#385a68'); for (let x = 0; x < NEARP; x += 200) { K.r(x + 90, -182, 14, 40, '#4a707c'); }
      for (const x of [170, 900]) K.g(x, 0, 1, 0, () => { K.r(-10, -166, 20, 30, '#385a68'); K.p('M-62 -136H62L62 -84L24 -40H-24L-62 -84Z', '#f3c677'); K.p('M20 -136H62V-84L24 -40H6Z', '#dca55c'); K.r(-68, -144, 136, 12, '#fbe0a8'); K.g(-6, -98, .42, 0, () => catMask(K, '#fff3e2', '#2b4a5e', '#f7a8a0', 'open')); K.r(-14, -40, 28, 14, '#385a68'); for (const s of [-1, 1]) K.r(s * 48 - 4, -84, 8, 90, '#385a68'); });
      for (const [x, k, d] of [[420, '#e88f7a', '#c9705f'], [500, '#7fbfa5', '#64a58b'], [1190, '#9d8fd0', '#8274b5']]) { K.r(x - 34, -94, 68, 100, k); K.r(x + 10, -94, 24, 100, d); K.e(x, -94, 34, 9, '#fff3e2'); K.r(x - 34, -64, 68, 26, '#fff3e2'); K.p(`M${x - 18} -51Q${x} -63 ${x + 12} -51Q${x} -39 ${x - 18} -51ZM${x + 9} -51L${x + 20} -58V-44Z`, k); }
      for (const [x, y, q] of [[660, -76, 46], [728, -44, 30], [1400, -80, 50], [1330, -38, 32]]) K.g(x, y, q / 40, x % 45, () => { for (let a = 0; a < 8; a++) K.g(0, 0, 1, a * 45, () => K.r(-7, -40, 14, 16, '#4a707c')); K.c(0, 0, 30, '#4a707c'); K.c(0, 0, 14, '#6f949c'); });
      K.r(0, -14, NEARP, 26, '#385a68'); for (let x = 20; x < NEARP; x += 40) K.c(x, -1, 6, '#6f949c'); }); },
  ground(K) { K.r(0, 0, GRP, GR_H, '#2f4a5a'); for (let i = 0; i < 34; i++) { const x = (i * 83) % GRP, y = 60 + (i * 47) % 215; K.g(x < 14 ? 14 : x > 466 ? 466 : x, y, .9, i * 40, () => i % 3 ? K.p('M-9 -5Q-13 -11 -6 -10Q0 -5 6 -10Q13 -11 9 -5Q5 0 9 5Q13 11 6 10Q0 5 -6 10Q-13 11 -9 5Q-5 0 -9 -5Z', '#3f6070') : K.c(0, 0, 7, '#3f6070')); } K.r(0, 0, GRP, 30, '#4a5f68'); K.r(0, 0, GRP, 8, '#f3c677'); for (let x = 0; x < GRP; x += 40) { K.p(`M${x} 0h20l-8 8h-20z`, '#2f4a5a'); K.c(x + 20, 19, 7, '#9db3a8'); K.c(x + 20, 19, 2.5, '#4a5f68'); } },
  spike(K) { for (const x of [3, 9.3, 15.6]) { K.p(`M${x} -8V${x > 5 && x < 12 ? -24 : -16}L${x + 1.9} ${x > 5 && x < 12 ? -28 : -20}L${x + 3.8} ${x > 5 && x < 12 ? -24 : -16}V-8Z`, DGR); } K.p('M1 0L2.5 -10H19.5L21 0Z', DGR); K.r(3, -7, 16, 2.5, DLT, .7); },
  saw(K) { for (let a = 0; a < 10; a++) K.g(0, 0, 1, a * 36, () => K.p('M-8 -24L-5 -40H5L8 -24Z', DGR)); K.c(0, 0, 29, DGR); K.c(0, 0, 20, DLT); K.g(-2, 0, .75, 0, () => K.p('M-18 0Q0 -14 14 0Q0 14 -18 0ZM10 0L22 -9V9Z', DGR)); } },
// 7 ── LA FÊTE FORAINE
{ sky: ['#241f5a', '#7a3f8f', '#f48fa8'], haze: ['#b06aa8', .14], amb: 'confetti', wall: ['#8a6cd0', '#fff3e2'], gap: ['#6fc3d8', '#4f8fc0', '#ffe3a0'], sub: '#4a3378',
  cel(K, w) { K.c(w * .2, -330, 34, '#ffe6c0'); K.c(w * .2 + 13, -338, 29, '#3f2c6c'); for (const [x, y, k] of [[.62, -350, '#ffe3a0'], [.85, -290, '#a9e3cf']]) for (let a = 0; a < 12; a++) K.g(w * x, y, 1, a * 30, () => { K.l('M0 -14V-32', k, 3, .7); K.c(0, -40, 2.5, k, .9); }); },
  far(K, rep) { rep(() => {
      K.g(300, -150, 1, 0, () => { K.l('M0 0L-54 155M0 0L54 155', '#6a4a9e', 8); for (let a = 0; a < 6; a++) K.g(0, 0, 1, a * 30, () => K.l('M0 -112V112', '#8a68be', 3)); K.l('M0 -112A112 112 0 1 1 -.1 -112M0 -92A92 92 0 1 1 -.1 -92', '#c79ae0', 5); K.c(0, 0, 13, '#ffe3a0'); for (let a = 0; a < 12; a++) { const q = a * Math.PI / 6, x = Math.cos(q) * 112, y = Math.sin(q) * 112; K.p(`M${x - 13} ${y + 3}h26l-4 17h-18z`, ['#f7a8a0', '#ffe3a0', '#a9e3cf'][a % 3]); K.p(`M${x - 15} ${y + 4}Q${x} ${y - 13} ${x + 15} ${y + 4}Z`, '#fff3e2'); } });
      let d = 'M560 0', s = ''; for (let x = 560; x <= 1120; x += 10) { const y = -90 - 62 * Math.sin((x - 560) / 560 * 9.42) * (1 - (x - 560) / 1400) - 20; d += `L${x} ${y}`; if ((x - 560) % 40 === 0) s += `M${x} ${y}V4`; } K.l(s, '#6a4a9e', 3); K.l(d.replace('M560 0L', 'M'), '#f7a8a0', 6); });
    K.p(waveD(FARP, 26, [[8, 4, 0], [5, 7, 2]]), '#5a3f92'); },
  near(K, rep) { rep(() => {
      const tent = (x, w, h, a, b) => { K.p(`M${x - w * .86} 6L${x - w * .8} ${-h * .5}H${x + w * .8}L${x + w * .86} 6Z`, b); for (let i = 0; i < 4; i++) { const u = -.8 + i * .4; K.r(x + u * w, -h * .5, w * .2, h * .5 + 6, a); } K.p(`M${x - w} ${-h * .5}L${x} ${-h}L${x + w} ${-h * .5}Z`, a); for (const [u, v] of [[-.6, -.2], [.2, .6]]) K.p(`M${x} ${-h}L${x + u * w} ${-h * .5}H${x + v * w}Z`, b); for (let i = 0; i < 8; i++) K.c(x - w + w * .125 + i * w * .25, -h * .5, w * .125, i % 2 ? b : a); K.p(`M${x - w * .2} 6L${x - w * .12} ${-h * .32}H${x + w * .12}L${x + w * .2} 6Z`, '#35245e'); K.l(`M${x} ${-h}V${-h - 22}`, '#fff3e2', 3); K.p(`M${x} ${-h - 24}l22 7l-22 7z`, '#ffe3a0'); };
      tent(190, 120, 165, '#f7a8a0', '#fff3e2'); tent(1010, 135, 180, '#9d7fe0', '#fff3e2'); tent(1420, 95, 130, '#7fc4b8', '#fff3e2');
      K.g(480, 0, 1, 0, () => { K.r(-6, -66, 12, 70, '#6a4a9e'); K.c(0, -112, 52, '#ffe3a0'); K.g(0, -110, .8, 0, () => catMask(K, '#fff3e2', '#4a2f6e', '#f7a8a0', 'open')); for (let a = 0; a < 12; a++) K.c(Math.cos(a * .5236) * 52, -112 + Math.sin(a * .5236) * 52, 4, a % 2 ? '#fff' : '#f7a8a0'); });
      K.g(690, 0, 1, 0, () => { K.r(-52, -54, 104, 60, '#e88f9a'); for (let i = 0; i < 3; i++) K.r(-52 + i * 40, -54, 20, 60, '#fff3e2'); K.r(-46, -108, 5, 54, '#fff3e2'); K.r(41, -108, 5, 54, '#fff3e2'); K.p('M-62 -104L-50 -130H50L62 -104Z', '#ffe3a0'); for (const [x, y] of [[-24, -60], [-10, -66], [5, -62], [18, -66], [28, -60], [-3, -74]]) K.c(x, y, 9, '#fff6d8'); });
      for (const [x, k] of [[590, '#f7a8a0'], [606, '#ffe3a0'], [576, '#a9e3cf'], [1230, '#ffe3a0'], [1248, '#c6b3f2']]) { K.l(`M${x} -120Q${x + 6} -60 ${x > 1000 ? 1238 : 592} 0`, '#fff3e2', 1.5, .7); K.e(x, -136, 14, 18, k); } });
    rep(() => { for (let x = 0; x < NEARP; x += 200) { K.l(`M${x} -228Q${x + 100} -190 ${x + 200} -228`, '#4a2f6e', 2.5); for (let i = 1; i < 8; i++) { const t = i / 8; K.c(x + t * 200, -228 + 4 * 19 * t * (1 - t) + 6, 5, ['#ffe3a0', '#f7a8a0', '#a9e3cf'][i % 3]); } } }); },
  ground(K) { K.r(0, 0, GRP, GR_H, '#4a3378'); for (let i = 0; i < 13; i++) K.p(`M${i * 48} 24h24l-60 ${GR_H}h-24z`, '#543c86'); K.r(0, 0, GRP, 22, '#fff3e2'); for (let x = 0; x < GRP; x += 48) K.r(x, 0, 24, 22, '#f7a8a0'); K.r(0, 0, GRP, 5, '#ffe3a0'); for (let x = 12; x < GRP; x += 24) K.c(x, 22, 4, '#ffe3a0'); },
  spike(K) { K.p('M0 0L11 -28L22 0Z', DGR); K.p('M4 -10L6.4 -16L16.8 -12L18.8 -8Z', '#fff3e2'); K.p('M8.8 -22L11 -28L13.5 -21Z', '#fff3e2'); K.p('M11 -28L22 0H15Z', '#c2505a', .35); },
  saw(K) { for (let a = 0; a < 8; a++) K.g(0, 0, 1, a * 45, () => { K.p('M0 0L0 -40L20 -20Z', a % 2 ? DGR : '#fff3e2'); K.p('M0 0L0 -40L10 -20Z', a % 2 ? '#d9596a' : DLT); }); K.c(0, 0, 8, '#ffe3a0'); } },
// 8 ── L'ESPACE
{ sky: ['#1a1440', '#2f2468', '#4a3a8c'], haze: ['#3a2d78', .1], amb: 'star', wall: ['#c6b3f2', '#7566bd'], gap: ['#1a1440', '#120d30', '#c6b3f2'], sub: '#8577cc',
  cel(K, w) { K.p(`M0 -120Q${w * .4} -330 ${w} -380V-280Q${w * .45} -230 0 -30Z`, '#5b4aa0', .35); },
  far(K, rep) { rep(() => { K.l('M612 -260Q520 -170 430 -230T250 -270', '#f7a8a0', 6); yarnBall(K, 680, -290, 78, '#f7a8a0', '#e0857f'); yarnBall(K, 120, -230, 40, '#a9e3cf', '#7cc4ab'); K.g(120, -230, 1, -16, () => K.l('M-40 -6A86 16 0 1 0 40 -6', '#ffe3a0', 7)); yarnBall(K, 1010, -190, 34, '#ffe3a0', '#e6bf6c'); yarnBall(K, 900, -350, 18, '#c6b3f2', '#a58ddf');
      K.g(385, -340, .85, 58, () => { K.p('M0 -46Q26 -20 20 22H-20Q-26 -20 0 -46Z', '#fbf3ff'); K.c(0, -10, 9, '#6fc3d8'); K.p('M-20 4L-36 28L-18 22ZM20 4L36 28L18 22Z', '#c6b3f2'); K.p('M-10 24H10L0 48Z', '#ffd48a'); }); }); },
  near(K, rep) { K.p(waveD(NEARP, 48, [[18, 3, 0], [8, 5, 2]]), '#5d4ea6'); rep(r => { for (let i = 0; i < 14; i++) { const q = 14 + r() * 18; K.e(i * 114 + r() * 50, -12 - r() * 22, q, q * .3, '#4d3f94'); }
      for (const x of [260, 1000]) K.g(x, -44, 1, 0, () => { K.p('M-60 6A60 56 0 0 1 60 6Z', '#a9d8f0', .35); K.l('M-60 6A60 56 0 0 1 60 6', '#dff2ff', 4); K.g(0, -14, .5, 0, () => catMask(K, '#fff3e2', '#33285a', '#f7a8a0', 'open')); K.r(-68, 2, 136, 12, '#8d7fd0'); });
      for (const x of [640, 1380]) K.g(x, -40, 1, 0, () => { K.r(-3, -70, 6, 80, '#c6b3f2'); K.p('M3 -70h46l-10 14l10 14H3Z', '#f7a8a0'); K.g(22, -55, .2, 0, () => catMask(K, '#fff3e2', '#33285a', '#e0857f', 'open')); }); }); },
  ground(K) { K.r(0, 0, GRP, GR_H, '#8577cc'); for (let i = 0; i < 14; i++) K.e(40 + (i * 131) % 400, 42 + (i * 67) % 225, i % 2 ? 22 : 13, i % 2 ? 9 : 6, '#7265b8'); K.r(0, 0, GRP, 12, '#d9ceff'); K.r(0, 0, GRP, 4, '#f3edff'); },
  spike(K) { K.p('M3 0L1.5 -13L11 -28L20.5 -13L19 0Z', DGR); K.p('M11 -28L20.5 -13L19 0H11Z', DLT, .6); },
  saw(K) { for (let a = 0; a < 9; a++) K.g(0, 0, 1, a * 40, () => K.p('M-8 -22Q13 -28 0 -40Q-13 -33 -8 -22Z', DGR)); K.c(0, 0, 25, DGR); K.c(0, 0, 13, DLT); K.c(-4, -4, 4, '#fff'); } },
// 9 ── LE VOLCAN
{ sky: ['#2e1238', '#8f2f4a', '#f58a55'], haze: ['#a03a4a', .14], amb: 'ember', dg: '#ffb85c', dl: '#fff0b8', wall: ['#7a3350', '#ff9a5c'], gap: ['#ff8a4a', '#f0603a', '#ffe08a'], sub: '#2c1431',
  cel(K, w) { for (const [x, y, q] of [[.2, -350, 74], [.55, -385, 90], [.9, -340, 70]]) { K.e(w * x, y, q, 22, '#5a2145', .7); K.e(w * x - q * .3, y - 16, q * .5, 20, '#5a2145', .7); } },
  far(K, rep) { rep(() => { const v = (x, w, h) => { for (let i = 0; i < 4; i++) K.c(x + 6 + i * 15, -h - 14 - i * 20, 18 + i * 7, '#6a2a50', .75); K.p(`M${x - w} 6L${x - w * .18} ${-h}H${x + w * .18}L${x + w} 6Z`, '#5f2048'); K.p(`M${x - w * .18} ${-h}H${x + w * .18}L${x + w * .3} ${-h * .82}L${x + w * .16} ${-h * .62}L${x + w * .12} ${-h * .8}L${x + w * .02} ${-h * .45}L${x - w * .05} ${-h * .78}L${x - w * .17} ${-h * .66}Z`, '#ffa05a'); K.e(x, -h, w * .18, 6, '#ffe08a'); }; v(300, 230, 240); v(880, 200, 200); }); K.p(waveD(FARP, 40, [[14, 3, 1], [9, 7, 3]]), '#4a1840'); },
  near(K, rep) { rep(r => { for (let i = 0; i < 9; i++) { const x = i * 178 + r() * 40, n = 3 + Math.floor(r() * 3); for (let k = 0; k < n; k++) { const h = 50 + r() * 105, w = 24; K.p(`M${x + k * w} 8V${-h}l6 -7h12l6 7V8Z`, k % 2 ? '#3a1738' : '#43203f'); K.r(x + k * w + 5, -h + 4, 3, h, '#5a2d50'); } }
      for (const x of [110, 830, 1300]) { K.p(`M${x} 8V-86Q${x + 14} -100 ${x + 28} -86V8Z`, '#ff8a4a'); K.p(`M${x + 9} 8V-80h6V8Z`, '#ffe08a'); K.r(x - 8, -96, 44, 14, '#3a1738'); }
      K.g(560, -54, 1.25, 0, () => { catMask(K, '#4d2647', '#ffb14d', '#ff8a4a'); }); K.r(488, -14, 144, 24, '#4d2647'); }); },
  ground(K) { K.r(0, 0, GRP, GR_H, '#2c1431'); for (const [x, y] of [[30, 40], [190, 70], [330, 36], [90, 150], [270, 170], [410, 130], [180, 240], [360, 235]]) K.l(`M${x} ${y}l22 14l10 22l24 6l8 20`, y > 100 ? '#a8443c' : '#ff8a4a', 4); K.r(0, 0, GRP, 13, '#6a2a48'); K.r(0, 0, GRP, 5, '#ff9a5c'); for (let x = 0; x < GRP; x += 60) K.p(`M${x} 12h34l-9 10h-15z`, '#6a2a48'); },
  spike(K) { K.p('M1 0Q-1 -10 5 -16Q6 -11 8 -10Q7 -21 12 -28Q13 -19 17 -14Q18 -16 18 -18Q24 -8 21 0Z', '#ffb85c'); K.p('M6 0Q5 -8 11 -15Q17 -7 16 0Z', '#fff0b8'); },
  saw(K) { for (let a = 0; a < 9; a++) K.g(0, 0, 1, a * 40, () => K.p('M-9 -22Q-4 -34 5 -40Q3 -32 10 -22Z', '#ffb85c')); K.c(0, 0, 26, '#6a2a48'); K.l('M-16 -8L-2 -2L4 -16M-2 -2L2 14L16 10', '#ffb85c', 4); K.c(-1, -1, 5, '#fff0b8'); } },
// 10 ── L'ORAGE
{ sky: ['#1f2450', '#4a529a', '#9aa0de'], haze: ['#7a82c8', .12], amb: 'rain', wall: ['#b9bdea', '#ffe08a'], gap: ['#1f2450', '#161a3c', '#c9cdf2'], sub: '#8088cc',
  cel(K, w) { for (const [x, y, q] of [[.15, -380, 90], [.5, -410, 110], [.88, -370, 90]]) for (const [a, b, s] of [[0, 0, 1], [-.6, 8, .7], [.6, 10, .75]]) K.e(w * x + a * q, y + b, q * s * .7, q * s * .34, '#323a78', .8); },
  far(K, rep) { rep(() => { const b = (x, y, s) => K.g(x, y, s, 0, () => K.p('M8 0L-22 60H-4L-20 118L26 46H6L22 0Z', '#ffe08a')); b(220, -330, .9); b(860, -350, 1.15); b(560, -260, .55); });
    rep(r => { for (let i = 0; i < 12; i++) K.c(i * 100 + r() * 30, -40 - r() * 40, 52 + r() * 26, '#6a72b8'); }); K.r(0, -50, FARP, 62, '#6a72b8'); },
  near(K, rep) { rep(() => { const tw = (x, w, h, k) => { K.r(x - w / 2, -h, w, h + 8, k); K.p(`M${x - w / 2 - 6} ${-h}L${x - w / 2 - 2} ${-h - 30}L${x - w * .12} ${-h - 10}H${x + w * .12}L${x + w / 2 + 2} ${-h - 30}L${x + w / 2 + 6} ${-h}Z`, k); K.p(`M${x - 8} ${-h + 42}V${-h + 26}a8 9 0 0 1 16 0V${-h + 42}Z`, '#ffe08a'); };
      for (const o of [300, 1120]) { tw(o - 78, 46, 130, '#b9a8e6'); tw(o + 78, 46, 130, '#b9a8e6'); tw(o, 74, 180, '#cdbff2'); K.r(o - 100, -84, 200, 92, '#cdbff2'); K.p(`M${o - 20} 0V-36a20 22 0 0 1 40 0V0Z`, '#4a529a'); for (const s of [-1, 1]) K.r(o + s * 56 - 7, -62, 14, 18, '#ffe08a'); K.l(`M${o} -192V-226`, '#fff3e2', 3); K.p(`M${o} -228l26 8l-26 8z`, '#f7a8a0'); } });
    rep(r => { for (let i = 0; i < 20; i++) K.c(i * 80 + r() * 24, -6 - r() * 16, 30 + r() * 20, '#8f97d8'); for (let i = 0; i < 20; i++) K.c(i * 80 + 30 + r() * 20, 6 - r() * 6, 24 + r() * 10, '#a9b0e6'); }); },
  ground(K) { K.r(0, 0, GRP, GR_H, '#8088cc'); for (let i = 0; i < 12; i++) K.e(20 + (i * 40), 110 + (i * 59) % 160, 34, 14, '#757dc2'); for (let x = 0; x <= GRP; x += 40) { K.c(x, 24, 26, '#c9cdf2'); } for (let x = 20; x <= GRP; x += 40) K.c(x, 14, 20, '#f3f1ff'); K.r(0, 0, GRP, 16, '#f3f1ff'); K.c(0, 14, 18, '#f3f1ff'); K.c(GRP, 14, 18, '#f3f1ff'); },
  spike(K) { tri3(K, DGR, DLT); K.p('M13 -23L7 -11H11L8 -2L16 -14H12Z', '#fff6e4'); },
  saw(K) { for (let a = 0; a < 6; a++) K.g(0, 0, 1, a * 60, () => K.p('M3 -40L-11 -22H-3L-9 -8L11 -26H3L9 -36Z', DGR)); K.c(0, 0, 21, '#5a62ac'); K.l('M10 0A10 10 0 1 1 -3 -9.5A6 6 0 1 0 5 -2', DLT, 4); } },
];
// hauteur utile de chaque plan [lointain, proche] : on ne stocke ni ne recopie le vide au-dessus
const TOPS = [[270, 230], [270, 370], [310, 180], [210, 200], [290, 170], [310, 190], [280, 240], [380, 120], [360, 160], [360, 240]];
if (typeof module !== 'undefined') module.exports = { UNIV, repeater, FARP, NEARP, GRP, TILE_H, GR_H };
