// Joueur simulé : vise le milieu de la fenêtre de saut, avec une imprécision humaine (écart-type en frames).
// Usage : node tools/bot.js <niveaux ex 8,9> <sigma> <essais> [graine]  -> taux de réussite et zones de mort
const path = require('path'), C = require(path.join(__dirname, '../src/core.js'));
const HS = [0, 6, 30];
const keyOf = (P, h) => `${P.y.toFixed(1)}|${P.vy.toFixed(1)}|${P.air}|${+P.onG}|${P.coy}|${+P.rising}|${P.plat}|${P.buf}|${h}`;
// existe-t-il une suite qui survit H frames ?
function alive(L, P0, t0, h0, H) {
  let S = [[P0, h0]];
  for (let t = t0 + 1; t <= t0 + H; t++) {
    const m = new Map();
    for (const [p, h] of S) {
      const acts = h > 0 ? [[false, true, h - 1]] : t % 4 === 0 ? [[false, false, 0], [true, true, 0], [true, true, 6], [true, true, 30]] : [[false, false, 0]];
      for (const [pr, dn, nh] of acts) {
        const P = C.clonePlayer(p), ev = C.step(L, P, t, pr, dn);
        if (ev === 'win') return true;
        if (ev.startsWith('die')) continue;
        const k = keyOf(P, nh); if (!m.has(k)) m.set(k, [P, nh]);
      }
    }
    if (!m.size) return false;
    S = [...m.values()]; if (S.length > 60) { const st = S.length / 60; S = Array.from({ length: 60 }, (_, i) => S[Math.floor(i * st)]); }
  }
  return true;
}
function run(L, sig, r, memo) {
  const gs = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());
  const P = C.newPlayer(); L.ci = L.gi = 0;
  let t = 0, plan = null, hold = 0, next = 0;
  for (;;) {
    if (!plan && hold <= 0 && t >= next) {
      const k = t + keyOf(P, 0); let pl = memo.get(k);
      if (pl === undefined) {
        // sans rien faire, quand meurt-on ?
        const Q = C.clonePlayer(P), snap = [C.clonePlayer(Q)]; let die = 0;
        for (let u = 1; u <= 60; u++) { const ev = C.step(L, Q, t + u, false, false); if (ev === 'win') break; if (ev.startsWith('die')) { die = u; break; } snap.push(C.clonePlayer(Q)); }
        pl = null;
        if (die) {
          for (const h of HS) {
            let a = -1;
            for (let d = 0; d <= die; d++) {
              let ok = false;
              if (d < die) { const R = C.clonePlayer(snap[d]), ev = C.step(L, R, t + d + 1, true, true); ok = ev === 'win' || (!ev.startsWith('die') && ev !== '' && alive(L, R, t + d + 1, h, 80)); }
              if (ok && a < 0) a = d;
              if (!ok && a >= 0) { if (!pl || d - a > pl.w) pl = { w: d - a, d: (a + d - 1) / 2, h }; a = -1; }
            }
          }
        }
        memo.set(k, pl);
      }
      if (pl) plan = { t: Math.max(t + 1, Math.round(t + 1 + pl.d + gs() * sig)), h: pl.h ? Math.max(1, Math.round(pl.h + gs() * sig * (pl.h < 10 ? 1 : 0))) : 0 };
      else next = t + 4;
    }
    t++;
    let pr = false, dn = false;
    if (plan && t >= plan.t) { pr = dn = true; hold = plan.h; plan = null; }
    else if (hold > 0) { dn = true; hold--; }
    const ev = C.step(L, P, t, pr, dn);
    if (ev === 'win') return 1;
    if (ev.startsWith('die')) return P.x / L.len;
  }
}
// marge de chaque saut (en frames) quand on joue parfaitement : les plus petites = les passages les plus serrés
function margins(L) { const m = new Map(); const q = run(L, 0, C.rngOf(7), m); return { q, w: [...m.entries()].filter(e => e[1]).map(e => [Math.round(parseInt(e[0]) * L.sp / L.len * 100), Math.round(e[1].w)]) }; }
module.exports = { run, margins };
if (require.main === module) {
  const [ls, s, n, f] = process.argv.slice(2);
  if (s === 'marges') { for (const i of ls.split(',').map(Number)) { const L = C.genStory(i, f === undefined ? undefined : +f), m = margins(L), v = m.w.map(e => e[1]).sort((a, b) => a - b); console.log(L.name, 'fin', m.q, 'sauts', v.length, 'min', v.slice(0, 6).join(' '), 'médiane', v[v.length >> 1]); } process.exit(); }
  for (const i of ls.split(',').map(Number)) {
    const L = C.genStory(i, f === undefined ? undefined : +f), r = C.rngOf(7), memo = new Map(), dz = Array(10).fill(0); let w = 0;
    for (let k = 0; k < +n; k++) { const q = run(L, +s, r, memo); if (q === 1) w++; else dz[Math.floor(q * 10)]++; }
    console.log(L.name, 'sigma', s, 'réussite', (100 * w / n).toFixed(1) + '%', 'essais~', w ? (n / w).toFixed(1) : '>' + n, 'morts/10e', dz.join(' '));
  }
}
