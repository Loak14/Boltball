// Choisit pour les chapitres 1 à 4 un tracé dont le saut le plus serré laisse une marge minimale (en frames).
// Usage : node tools/pick.js <niveaux ex 0,1,2> <sortie.json>
const C = require('../src/core.js'), { margins } = require('./bot.js'), fs = require('fs');
const MIN = [10, 8, 6, 5];
const out = {};
for (const i of process.argv[2].split(',').map(Number)) {
  const w = Math.floor(i / 10), want = MIN[w]; let best = null;
  for (let f = 0; f < (i % 10 === 9 ? 60 : 40); f++) {
    const m = margins(C.genStory(i, f)); if (m.q !== 1) continue;
    const v = m.w.map(e => e[1]).sort((a, b) => a - b), s = Math.min(want, v[0]) * 100 + Math.min(want, v[1]);
    if (!best || s > best.s) best = { f, s, v: v.slice(0, 5), n: v.length };
    if (v[0] >= want) break;
  }
  out[i] = best; console.log(C.storyParams(i).name, JSON.stringify(best)); fs.writeFileSync(process.argv[3], JSON.stringify(out));
}
