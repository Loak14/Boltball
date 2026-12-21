"""Outils communs : charger le jeu figé, rejouer une trajectoire du solveur, cadrer la caméra."""
import json, pathlib
IDX = (pathlib.Path(__file__).resolve().parent.parent / 'index.html').as_uri()
PATHS = pathlib.Path(__file__).resolve().parent.parent / 'press' / 'paths'  # node tools/solve.js path N > press/paths/pathN.json

# Script injecté avant le chargement : boucle d'animation coupée (on pilote le rendu à la main)
INIT = """
window.__raf = window.requestAnimationFrame.bind(window);
window.requestAnimationFrame = () => 0;
try { localStorage.clear(); } catch (e) {}
"""

PREP = """() => {
  Save.d.name = 'PLAYER'; for (const a of ACH) Save.d.ach[a.id] = 1; Save.d.set.music = false; Save.d.set.sfx = false; applySettings();
  document.getElementById('toasts').style.display = 'none';
  window.__step = (n) => { for (let k = 0; k < n; k++) { if (Game.state !== 'play') break; const a = __path[Game.t] || [false, false]; Inp.queued = a[0]; Inp.down = a[1]; tick(); } };
  window.__draw = (tm) => { const st = Game.state; if (st === 'play') Game.state = 'pause'; Game.acc = 0; render(tm); Game.state = st; };
  window.__fx = (el) => { for (const p of Game.parts) { p.x += p.vx * el * 60; p.y += p.vy * el * 60; p.vy += (p.g === undefined ? .35 : p.g) * el * 60; p.a -= (p.f || 1.6) * el; } Game.parts = Game.parts.filter(p => p.a > 0); for (const q of Game.pops) { q.y -= 34 * el; q.a -= 1.1 * el; } Game.pops = Game.pops.filter(q => q.a > 0); Game.sx += (1 - Game.sx) * Math.min(1, el * 12); Game.sy += (1 - Game.sy) * Math.min(1, el * 12); };
}"""

def path(i):
    return json.loads((PATHS / f'path{i}.json').read_text())

async def start_level(pg, i, upto_tick=0):
    await pg.evaluate("""([i, p]) => { window.__path = p; for (let k = 0; k < i; k++) Save.d.lv[k] = { done: true, best: 0, pct: 1, co: 7 };
      startStory(i); Game.introShown = true; document.getElementById('banner').classList.add('off'); }""", [i, path(i)])
    if upto_tick:
        await pg.evaluate("n => __step(n)", upto_tick)

async def best_tick(pg, i, lo=.15, hi=.85, hmin=50, hmax=999):
    """Instant le plus spectaculaire : balle haute au-dessus d'un danger, beaucoup d'obstacles devant."""
    return await pg.evaluate("""([i, p, lo, hi, hmin, hmax]) => {
      const L = genStory(i); L.ci = 0; L.gi = 0; const P = newPlayer(); let best = null;
      for (let t = 1; t <= p.length; t++) {
        const ev = step(L, P, t, p[t - 1][0], p[t - 1][1]); if (ev.startsWith('die') || ev === 'win') break;
        const h = G - PR - P.y; if (h < hmin || h > hmax || P.x < L.len * lo || P.x > L.len * hi) continue;
        const below = L.obs.some(o => ['spk', 'saw', 'msaw'].includes(o.t) && Math.abs((o.x0 + o.x1) / 2 - P.x) < 40) || L.gaps.some(g => P.x > g.x && P.x < g.x + g.w);
        if (!below) continue;
        const ahead = L.obs.filter(o => o.t !== 'sign' && o.x0 > P.x + 40 && o.x0 < P.x + 520).length + L.gaps.filter(g => g.x > P.x && g.x < P.x + 520).length;
        const behind = L.obs.filter(o => ['spk','saw','msaw','wal'].includes(o.t) && o.x1 < P.x - 20 && o.x1 > P.x - 160).length;
        const sc = h * .2 + ahead * 30 + behind * 15;
        if (!best || sc > best.sc) best = { t, sc, h: Math.round(h), ahead };
      }
      return best; }""", [i, path(i), lo, hi, hmin, hmax])

def camera_js(vw, px_frac, ground_frac):
    """Remplace view() : largeur visible fixe (zoom) et sol placé à une hauteur donnée de l'image."""
    return f"""() => {{ view = function () {{ VWV = {vw}; PXV = VWV * {px_frac}; SC = W / VWV; OX = 0; OY = H * {ground_frac} - G * SC; }}; resize(); }}"""
