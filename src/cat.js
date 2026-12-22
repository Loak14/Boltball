// ════════════════════════════════════════════════════════════════
//  LE CHAT : court au sol, se roule en boule en l'air.
//  Chaque récompense d'exploit devient un PELAGE ou un COSTUME,
//  selon le motif de l'ancien skin (couleurs conservées).
// ════════════════════════════════════════════════════════════════
const COAT_OF = {
  grad: 'solid', pulse: 'solid', neon: 'solid', stripes: 'tabby', spiral: 'tabby', saw: 'tabby',
  dots: 'spot', planet: 'spot', moon: 'spot', split: 'bi', yinyang: 'bi', crescent: 'bi',
  checker: 'calico', brick: 'calico', pixel: 'calico', galaxy: 'cosmic', void: 'cosmic', plasma: 'cosmic',
  rainbow: 'rainbow', disco: 'rainbow', glitch: 'rainbow', fire: 'flame', sun: 'flame',
  ice: 'crystal', gem: 'crystal', stitch: 'patch', cracked: 'patch', zombie: 'patch',
};
const COS_OF = {
  crown: 'crown', saturn: 'halo', atom: 'halo', medic: 'nurse', skull: 'pirate', ghost: 'sheet',
  bandage: 'bandage', eight: 'band', soccer: 'band', basket: 'band', tennis: 'band', angry: 'ninja',
  eyes: 'glasses', cyclops: 'monocle', smile: 'party', heart: 'hearts', broken: 'hearts', clock: 'tophat',
  radar: 'antenna', cog: 'antenna', wheel: 'antenna', spiky: 'mohawk', bolt: 'horns', cross: 'viking', target: 'aviator',
};
let ECO = false; // mode économie : moins de pixels, pas de flou lumineux, moins de particules
const kindOf = sk => sk && COS_OF[sk.p] ? 'cos' : 'coat';
// pelage de départ : le chat roux du logo. Le noir et blanc reste offert à tous dans la collection.
const BASE_COAT = { id: 'base', n: 'MEOW', p: 'grad', c: ['#fff3e2', '#ffb878', '#e8785a'], tc: '#ffb878', eye: '#a5e0c4' };
const TUX_COAT = { id: 'tux', n: 'SMOKING', p: 'grad', c: ['#f4f1ec', '#24212d', '#0c0b10'], tc: '#24212d', eye: '#ffd84a' };
const NO_COS = { id: 'none', n: '', p: 'none', c: ['#fff', '#fff', '#fff'] };

function catCols(sk) {
  if (sk.eye) return { main: sk.c[1], light: sk.c[0], dark: sk.c[2], eye: sk.eye };
  return { main: sk.c[1], light: sk.c[0], dark: sk.c[2], eye: typeof sk.x === 'string' && /^#/.test(sk.x) ? sk.x : '#ffd84a' };
}
function isDark(hex) { if (!/^#[0-9a-f]{6}$/i.test(hex)) return false; const n = parseInt(hex.slice(1), 16); return (n >> 16 & 255) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 70; }
// contour : clair sur un pelage sombre, indigo sur un pelage clair. Le chat ressort sur tous les décors.
function outl(main) { return isDark(main) ? 'rgb(176,168,172)' : '#3a2f5c'; }
function rim(c, r, main) { c.strokeStyle = outl(main); c.lineWidth = r * .08; c.stroke(); }
function catMain(sk, t) { return COAT_OF[sk.p] === 'rainbow' ? `hsl(${(t * 90) % 360},85%,58%)` : catCols(sk).main; }

// motif du pelage, dessiné par-dessus la couleur de base (le tracé courant sert de masque)
function furPattern(c, sk, r, t) {
  const k = catCols(sk), st = COAT_OF[sk.p] || 'solid';
  if (sk.eye) return;
  c.save(); c.clip();
  switch (st) {
    case 'tabby':
      c.fillStyle = k.dark; c.globalAlpha = .55;
      for (let x = -2.2; x < 2.2; x += .42) { c.beginPath(); c.moveTo(x * r, -2 * r); c.lineTo((x + .16) * r, -2 * r); c.lineTo((x - .2) * r, 2 * r); c.lineTo((x - .36) * r, 2 * r); c.fill(); }
      break;
    case 'spot':
      c.fillStyle = k.dark; c.globalAlpha = .6;
      for (const [x, y, s] of [[-.8, -.1, .22], [-.2, .25, .18], [.3, -.15, .15], [-1.2, .3, .16], [.7, .3, .14], [-.5, -.45, .12], [.9, -.55, .13]]) { c.beginPath(); c.arc(x * r, y * r, s * r, 0, TAU); c.fill(); }
      break;
    case 'bi':
      c.fillStyle = k.light; c.fillRect(0, -2 * r, 2.5 * r, 4 * r);
      break;
    case 'calico':
      c.globalAlpha = .9;
      for (const [x, y, s, col] of [[-.9, -.2, .45, '#e88a2a'], [.2, .2, .4, k.dark], [-.3, -.5, .3, k.light], [.8, -.5, .35, '#e88a2a']]) { c.fillStyle = col; c.beginPath(); c.arc(x * r, y * r, s * r, 0, TAU); c.fill(); }
      break;
    case 'cosmic':
      c.fillStyle = '#fff';
      for (let i = 0; i < 9; i++) { const x = ((i * 37) % 23 / 23 * 3 - 1.6) * r, y = ((i * 53) % 17 / 17 * 2 - 1) * r; c.globalAlpha = .4 + .5 * Math.abs(Math.sin(t * 2 + i)); c.fillRect(x, y, r * .08, r * .08); }
      break;
    case 'flame': {
      const g = c.createLinearGradient(0, r, 0, -r); g.addColorStop(0, k.dark); g.addColorStop(.5, 'rgba(0,0,0,0)'); g.addColorStop(1, k.light);
      c.fillStyle = g; c.globalAlpha = .7; c.fillRect(-2 * r, -2 * r, 4 * r, 4 * r);
      break;
    }
    case 'crystal':
      c.strokeStyle = '#fff'; c.lineWidth = r * .06; c.globalAlpha = .7;
      for (const [x, y] of [[-.7, -.2], [.1, .2], [.6, -.5]]) { c.beginPath(); c.moveTo((x - .15) * r, y * r); c.lineTo((x + .15) * r, y * r); c.moveTo(x * r, (y - .15) * r); c.lineTo(x * r, (y + .15) * r); c.stroke(); }
      break;
    case 'patch':
      c.strokeStyle = k.light; c.lineWidth = r * .06; c.globalAlpha = .85;
      c.beginPath(); c.moveTo(-1.1 * r, -.3 * r); c.lineTo(-.2 * r, .1 * r); c.stroke();
      for (let i = 0; i < 4; i++) { const x = (-1 + i * .27) * r, y = (-.25 + i * .12) * r; c.beginPath(); c.moveTo(x - r * .05, y - r * .1); c.lineTo(x + r * .05, y + r * .1); c.stroke(); }
      break;
  }
  c.restore();
}

// tête : origine au centre, rayon hr. closed = yeux fermés (en boule)
function catHead(c, sk, hr, t, closed) {
  const k = catCols(sk), main = catMain(sk, t);
  // oreilles
  for (const [ex, tilt] of [[-.5, -.25], [.42, .2]]) {
    c.fillStyle = main; c.lineJoin = 'round'; c.beginPath(); c.moveTo((ex - .32) * hr, -.55 * hr); c.lineTo((ex + tilt * .4) * hr, -1.35 * hr); c.lineTo((ex + .36) * hr, -.62 * hr); c.closePath(); c.fill(); rim(c, hr * 1.3, main);
    c.fillStyle = '#ff9aa8'; c.beginPath(); c.moveTo((ex - .16) * hr, -.62 * hr); c.lineTo((ex + tilt * .35) * hr, -1.12 * hr); c.lineTo((ex + .2) * hr, -.66 * hr); c.closePath(); c.fill();
  }
  c.fillStyle = main; c.beginPath(); c.arc(0, 0, hr, 0, TAU);
  c.fill(); rim(c, hr, main); c.beginPath(); c.arc(0, 0, hr, 0, TAU); furPattern(c, sk, hr * 1.4, t);
  // museau clair
  c.fillStyle = k.light; c.beginPath(); c.ellipse(.32 * hr, .38 * hr, .52 * hr, .4 * hr, 0, 0, TAU); c.fill();
  if (sk.id === 'base') { c.strokeStyle = k.dark; c.lineWidth = hr * .13; c.lineCap = 'round'; for (const [x, y, l] of [[-.02, -.88, .24], [.24, -.9, .34], [.5, -.8, .24]]) { c.beginPath(); c.moveTo(x * hr, y * hr); c.lineTo((x + .02) * hr, (y + l) * hr); c.stroke(); } }
  if (sk.id === 'tux') { c.fillStyle = k.light; c.beginPath(); c.moveTo(.1 * hr, .1 * hr); c.lineTo(.32 * hr, -.75 * hr); c.lineTo(.52 * hr, .1 * hr); c.fill(); }
  // yeux
  if (closed) {
    c.strokeStyle = isDark(main) ? '#f4f1ec' : '#111'; c.lineWidth = hr * .12; c.lineCap = 'round';
    for (const ex of [.0, .62]) { c.beginPath(); c.arc(ex * hr, -.05 * hr, .16 * hr, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
  } else {
    const blink = (t % 3.2) < .12;
    for (const ex of [.0, .62]) {
      if (blink) { c.strokeStyle = '#111'; c.lineWidth = hr * .1; c.beginPath(); c.moveTo((ex - .15) * hr, -.08 * hr); c.lineTo((ex + .15) * hr, -.08 * hr); c.stroke(); continue; }
      c.fillStyle = k.eye; c.beginPath(); c.ellipse(ex * hr, -.1 * hr, .19 * hr, .24 * hr, 0, 0, TAU); c.fill();
      c.fillStyle = '#111'; c.beginPath(); c.ellipse((ex + .05) * hr, -.1 * hr, .07 * hr, .19 * hr, 0, 0, TAU); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc((ex - .04) * hr, -.18 * hr, .05 * hr, 0, TAU); c.fill();
    }
  }
  // nez + moustaches
  c.fillStyle = '#ff7a8c'; c.beginPath(); c.moveTo(.62 * hr, .2 * hr); c.lineTo(.86 * hr, .2 * hr); c.lineTo(.74 * hr, .34 * hr); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = hr * .05;
  for (const dy of [-.05, .1]) { c.beginPath(); c.moveTo(.9 * hr, .32 * hr); c.lineTo(1.45 * hr, (.22 + dy) * hr); c.stroke(); }
}

// costume, dans le repère de la tête (rayon hr, haut = -y)
function catCostume(c, cs, hr, t) {
  if (!cs || cs.id === 'none') return;
  const a = cs.c[0], b = cs.c[1], d = cs.c[2], acc = typeof cs.x === 'string' ? cs.x : a;
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  switch (COS_OF[cs.p]) {
    case 'crown':
      c.fillStyle = acc === a ? '#ffd84a' : acc; c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = hr * .06;
      c.beginPath(); c.moveTo(-.5 * hr, -.72 * hr); c.lineTo(-.55 * hr, -1.35 * hr); c.lineTo(-.25 * hr, -1.05 * hr); c.lineTo(0, -1.5 * hr); c.lineTo(.25 * hr, -1.05 * hr); c.lineTo(.55 * hr, -1.35 * hr); c.lineTo(.5 * hr, -.72 * hr); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = b; c.beginPath(); c.arc(0, -.95 * hr, .1 * hr, 0, TAU); c.fill();
      break;
    case 'halo':
      c.strokeStyle = acc === a ? b : acc; c.lineWidth = hr * .14; if (!ECO) { c.shadowColor = c.strokeStyle; c.shadowBlur = hr * .6; }
      c.beginPath(); c.ellipse(0, -1.45 * hr, .7 * hr, .2 * hr, 0, 0, TAU); c.stroke();
      break;
    case 'nurse':
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-.6 * hr, -.7 * hr); c.lineTo(-.45 * hr, -1.2 * hr); c.lineTo(.45 * hr, -1.2 * hr); c.lineTo(.6 * hr, -.7 * hr); c.closePath(); c.fill();
      c.fillStyle = acc === a ? '#e22' : acc; c.fillRect(-.07 * hr, -1.12 * hr, .14 * hr, .36 * hr); c.fillRect(-.18 * hr, -1.01 * hr, .36 * hr, .14 * hr);
      break;
    case 'pirate':
      c.fillStyle = b; c.beginPath(); c.arc(0, -.35 * hr, 1.02 * hr, Math.PI * 1.08, Math.PI * 1.92); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-.95 * hr, -.5 * hr); c.lineTo(-1.5 * hr, -.2 * hr); c.lineTo(-1.35 * hr, -.65 * hr); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -.92 * hr, .14 * hr, 0, TAU); c.fill();
      c.fillStyle = '#111'; c.beginPath(); c.ellipse(.62 * hr, -.1 * hr, .24 * hr, .26 * hr, 0, 0, TAU); c.fill();
      c.strokeStyle = '#111'; c.lineWidth = hr * .06; c.beginPath(); c.moveTo(.4 * hr, -.2 * hr); c.lineTo(-.6 * hr, -.75 * hr); c.stroke();
      break;
    case 'sheet':
      c.globalAlpha = .82; c.fillStyle = b;
      c.beginPath(); c.moveTo(-1.15 * hr, .9 * hr); c.lineTo(-1.1 * hr, -.2 * hr); c.arc(0, -.2 * hr, 1.1 * hr, Math.PI, 0); c.lineTo(1.15 * hr, .9 * hr);
      for (let i = 4; i >= 0; i--) c.quadraticCurveTo((i - 2.1) * .46 * hr, (1.25 + .1 * Math.sin(t * 6 + i)) * hr, (i - 2.5) * .46 * hr + .02 * hr, .9 * hr);
      c.closePath(); c.fill(); c.globalAlpha = 1;
      c.fillStyle = acc === a ? '#1a1030' : acc; for (const ex of [0, .62]) { c.beginPath(); c.ellipse(ex * hr, -.1 * hr, .16 * hr, .22 * hr, 0, 0, TAU); c.fill(); }
      break;
    case 'bandage':
      c.fillStyle = acc === a ? '#f3e3c3' : acc; c.save(); c.rotate(-.35);
      c.fillRect(-1.05 * hr, -.72 * hr, 2.1 * hr, .3 * hr); c.fillStyle = '#e33'; c.fillRect(-.1 * hr, -.68 * hr, .2 * hr, .22 * hr); c.restore();
      break;
    case 'band': case 'ninja':
      c.fillStyle = b; c.fillRect(-1.02 * hr, -.62 * hr, 2.04 * hr, .28 * hr);
      if (COS_OF[cs.p] === 'ninja') {
        c.beginPath(); c.moveTo(-1 * hr, -.55 * hr); c.lineTo(-1.7 * hr, (-.75 + .15 * Math.sin(t * 9)) * hr); c.lineTo(-1.65 * hr, (-.4 + .15 * Math.sin(t * 9 + 1)) * hr); c.closePath(); c.fill();
        c.fillStyle = '#ddd'; c.fillRect(.15 * hr, -.58 * hr, .4 * hr, .2 * hr);
      } else { c.fillStyle = a; c.fillRect(-1.02 * hr, -.52 * hr, 2.04 * hr, .07 * hr); }
      break;
    case 'glasses':
      c.strokeStyle = acc === a ? '#111' : acc; c.lineWidth = hr * .09; c.fillStyle = 'rgba(180,220,255,.25)';
      for (const ex of [0, .62]) { c.beginPath(); c.arc(ex * hr, -.1 * hr, .27 * hr, 0, TAU); c.fill(); c.stroke(); }
      c.beginPath(); c.moveTo(.27 * hr, -.12 * hr); c.lineTo(.35 * hr, -.12 * hr); c.moveTo(-.27 * hr, -.12 * hr); c.lineTo(-.85 * hr, -.25 * hr); c.stroke();
      break;
    case 'monocle':
      c.strokeStyle = '#ffd84a'; c.lineWidth = hr * .08; c.beginPath(); c.arc(.62 * hr, -.1 * hr, .3 * hr, 0, TAU); c.stroke();
      c.lineWidth = hr * .04; c.beginPath(); c.moveTo(.75 * hr, .18 * hr); c.quadraticCurveTo(.9 * hr, .7 * hr, .5 * hr, .9 * hr); c.stroke();
      break;
    case 'party':
      c.fillStyle = b; c.beginPath(); c.moveTo(-.45 * hr, -.75 * hr); c.lineTo(.05 * hr, -1.9 * hr); c.lineTo(.45 * hr, -.78 * hr); c.closePath(); c.fill();
      c.fillStyle = a; for (const f of [.3, .6]) { c.beginPath(); c.arc((-.45 + .5 * f) * hr + f * .05 * hr, (-.75 - 1.15 * f) * hr, .07 * hr, 0, TAU); c.fill(); }
      c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(.05 * hr, -1.92 * hr, .14 * hr, 0, TAU); c.fill();
      break;
    case 'hearts':
      c.fillStyle = acc === a ? '#ff3366' : acc;
      for (const ex of [0, .62]) { c.save(); c.translate(ex * hr, -.1 * hr); c.scale(hr * .03, hr * .03); c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(-12, -1, -6, -10, 0, -4); c.bezierCurveTo(6, -10, 12, -1, 0, 8); c.fill(); c.restore(); }
      c.strokeStyle = c.fillStyle; c.lineWidth = hr * .06; c.beginPath(); c.moveTo(.2 * hr, -.15 * hr); c.lineTo(.42 * hr, -.15 * hr); c.stroke();
      break;
    case 'tophat':
      c.fillStyle = d; c.fillRect(-.75 * hr, -.85 * hr, 1.5 * hr, .16 * hr); c.fillRect(-.48 * hr, -1.75 * hr, .96 * hr, .95 * hr);
      c.fillStyle = b; c.fillRect(-.48 * hr, -1.05 * hr, .96 * hr, .18 * hr);
      break;
    case 'antenna':
      c.strokeStyle = '#888'; c.lineWidth = hr * .1; c.beginPath(); c.arc(0, -.1 * hr, 1.02 * hr, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
      c.lineWidth = hr * .07; c.beginPath(); c.moveTo(.1 * hr, -1.05 * hr); c.lineTo(.2 * hr, -1.6 * hr); c.stroke();
      c.fillStyle = acc === a ? b : acc; if (!ECO) { c.shadowColor = c.fillStyle; c.shadowBlur = hr * (.4 + .4 * Math.abs(Math.sin(t * 5))); }
      c.beginPath(); c.arc(.2 * hr, -1.65 * hr, .16 * hr, 0, TAU); c.fill();
      break;
    case 'mohawk':
      c.fillStyle = b;
      for (let i = 0; i < 5; i++) { const x = (-.6 + i * .3) * hr; c.beginPath(); c.moveTo(x - .14 * hr, -.85 * hr); c.lineTo(x - .05 * hr, (-1.55 - .1 * (i % 2)) * hr); c.lineTo(x + .16 * hr, -.85 * hr); c.closePath(); c.fill(); }
      break;
    case 'horns':
      c.fillStyle = b; c.strokeStyle = d; c.lineWidth = hr * .05;
      for (const ex of [-.35, .45]) { c.save(); c.translate(ex * hr, -1.05 * hr); c.scale(hr * .03, hr * .03); c.beginPath(); c.moveTo(4, -15); c.lineTo(-9, 2); c.lineTo(-1, 2); c.lineTo(-5, 15); c.lineTo(9, -3); c.lineTo(1, -3); c.closePath(); c.fill(); c.stroke(); c.restore(); }
      break;
    case 'viking':
      c.fillStyle = '#f0e6d0';
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .75 * hr, -.65 * hr); c.quadraticCurveTo(s * 1.45 * hr, -.9 * hr, s * 1.3 * hr, -1.6 * hr); c.quadraticCurveTo(s * 1.1 * hr, -1.05 * hr, s * .55 * hr, -.95 * hr); c.closePath(); c.fill(); }
      c.fillStyle = b; c.beginPath(); c.arc(0, -.5 * hr, .9 * hr, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); c.fill();
      c.fillStyle = a; c.fillRect(-.07 * hr, -1.35 * hr, .14 * hr, .75 * hr);
      break;
    case 'aviator':
      c.fillStyle = '#7a4a26'; c.beginPath(); c.arc(0, -.15 * hr, 1.04 * hr, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); c.fill();
      c.fillRect(-1.02 * hr, -.2 * hr, .3 * hr, .65 * hr);
      c.strokeStyle = '#333'; c.lineWidth = hr * .08; c.fillStyle = acc === a ? b : acc;
      for (const ex of [-.18, .42]) { c.beginPath(); c.arc(ex * hr, -.82 * hr, .2 * hr, 0, TAU); c.fill(); c.stroke(); }
      break;
  }
  c.restore();
}

// le chat entier. r = rayon de la hitbox, ph = phase de course, curl 0..1 (0 = court, 1 = boule)
function drawCat(c, coat, cos, r, t, spin, curl, ph) {
  const k = catCols(coat), main = catMain(coat, t);
  if (coat.g) { const g = c.createRadialGradient(0, 0, r * .3, 0, 0, r * 2.1); g.addColorStop(0, coat.g); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 2.1, 0, TAU); c.fill(); }
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  if (curl > .5) {
    // ── en boule : la queue fait le tour, tête et pattes rentrées ──
    c.rotate(spin);
    c.fillStyle = main; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); rim(c, r, main);
    c.beginPath(); c.arc(0, 0, r, 0, TAU); furPattern(c, coat, r, t);
    if (coat.id === 'base') { c.strokeStyle = k.dark; c.lineWidth = r * .13; for (const a of [-2.75, -3.1, -3.45, -.3, .05]) { c.beginPath(); c.moveTo(Math.cos(a) * r * .9, Math.sin(a) * r * .9); c.lineTo(Math.cos(a) * r * .68, Math.sin(a) * r * .68); c.stroke(); } }
    // grosse tête ronde au centre, queue enroulée devant, bout clair (même pose que le logo)
    c.save(); c.translate(0, -r * .22); catHead(c, coat, r * .7, t, true); catCostume(c, cos, r * .7, t); c.restore();
    const tc = coat.tc || main;
    c.strokeStyle = outl(tc); c.lineWidth = r * .4; c.beginPath(); c.arc(0, 0, r * .82, .35, 2.55); c.stroke();
    c.strokeStyle = tc; c.lineWidth = r * .27; c.beginPath(); c.arc(0, 0, r * .82, .35, 2.55); c.stroke();
    c.strokeStyle = k.light; c.beginPath(); c.arc(0, 0, r * .82, 2.3, 2.55); c.stroke();
  } else {
    // ── en course : galop à 4 pattes ──
    const bob = Math.abs(Math.sin(ph)) * r * .1, sw = Math.sin(ph), sw2 = Math.sin(ph + 1.2);
    const ol = outl(main);
    const leg = (x, a, col) => { for (const [k1, w] of [[ol, .4], [col, .26]]) { c.strokeStyle = k1; c.lineWidth = r * w; c.beginPath(); c.moveTo(x, r * .35 - bob); c.lineTo(x + Math.sin(a) * r * .5, r * .9 - bob * .3); c.stroke(); } c.fillStyle = k.light; c.beginPath(); c.arc(x + Math.sin(a) * r * .5, r * .9 - bob * .3, r * .13, 0, TAU); c.fill(); };
    leg(r * .5, -sw * .9, k.dark); leg(-r * .75, sw2 * .9, k.dark);
    // queue
    for (const [k1, w] of [[ol, .38], [coat.tc || main, .24]]) { c.strokeStyle = k1; c.lineWidth = r * w; c.beginPath(); c.moveTo(-r * 1.0, -r * .05 - bob); c.quadraticCurveTo(-r * 1.75, -r * .2, -r * (1.55 + .15 * Math.sin(ph * .5)), -r * 1.05 - bob); c.stroke(); }
    // corps
    c.fillStyle = main; c.beginPath(); c.ellipse(-r * .2, r * .1 - bob, r * .98, r * .52, 0, 0, TAU); c.fill(); rim(c, r, main); c.beginPath(); c.ellipse(-r * .2, r * .1 - bob, r * .98, r * .52, 0, 0, TAU); furPattern(c, coat, r, t);
    if (coat.id === 'base') { c.strokeStyle = k.dark; c.lineWidth = r * .14; for (const x of [-.75, -.42, -.09]) { c.beginPath(); c.moveTo(x * r, -r * .34 - bob); c.lineTo((x - .06) * r, r * .0 - bob); c.stroke(); } }
    c.fillStyle = k.light; c.beginPath(); c.ellipse(r * .45, r * .25 - bob, r * .35, r * .3, 0, 0, TAU); c.fill();
    leg(r * .3, sw * .9, main); leg(-r * .95, -sw2 * .9, main);
    c.save(); c.translate(r * .72, -r * .42 - bob); c.rotate(-.05 + sw * .04); catHead(c, coat, r * .56, t, false); catCostume(c, cos, r * .56, t); c.restore();
  }
  c.restore();
}

// aperçu pour la collection et l'accueil (chat qui court sur place)
function catPreview(g, coat, cos, r, t) { drawCat(g, coat, cos, r, t, 0, 0, t * 14); }
// portrait (tête seule, plus lisible pour les costumes)
function catPortrait(g, coat, cos, hr, t) { g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; catHead(g, coat, hr, t, false); catCostume(g, cos, hr, t); g.restore(); }
