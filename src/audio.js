// ════════════════════════════════════════════════════════════════
//  AUDIO : lecture des musiques (voir music.js) + effets sonores
//  Chaque musique est calculée une fois puis jouée comme un seul son en boucle : aucun travail audio pendant le jeu.
// ════════════════════════════════════════════════════════════════
const Snd = (() => {
  let ac = null, master, mus, sfx, noise;
  let A = null, NZ = null;       // contexte et bruit utilisés par les instruments (temps réel ou hors ligne)
  let src = null, sg = null, lp = null, tok = 0;
  const cache = new Map();       // univers|tempo|boss -> { pr, pcm, buf }
  const MUS_VOL = .6;
  const S = { music: true, sfx: true, vol: .8 };
  let muted = false;

  function mkNoise(c) {
    const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  function ctx() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ac = new AC();
      master = ac.createGain(); master.gain.value = muted ? 0 : S.vol; master.connect(ac.destination);
      mus = ac.createGain(); mus.gain.value = MUS_VOL; lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 16000; lp.Q.value = .7; mus.connect(lp); lp.connect(master);
      sfx = ac.createGain(); sfx.gain.value = .9; sfx.connect(master);
      noise = mkNoise(ac); A = ac; NZ = noise;
    }
    if (ac.state !== 'running') ac.resume();
    return ac;
  }

  // ── instruments ──
  function osc(dest, type, f1, f2, t, dur, vol, att = .004) {
    const o = A.createOscillator(), g = A.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + .02);
  }
  function nz(dest, t, dur, vol, hp, lp) {
    const s = A.createBufferSource(); s.buffer = NZ;
    const g = A.createGain(); let n = s;
    if (hp) { const f = A.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; n.connect(f); n = f; }
    if (lp) { const f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; n.connect(f); n = f; }
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(g); g.connect(dest); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
  }
  // ── boucle musicale : calculée une fois par univers dans un Worker (ou par petits lots si indisponible) ──
  const SR = 32000;
  let wk = null, wkBad = false, jobs = 0; const waiting = new Map();
  function worker() {
    if (wk || wkBad) return wk;
    try {
      const code = 'const M=(' + MUSIC.toString() + ')();onmessage=e=>{const [id,w,b,x,sr]=e.data;try{const g=M.render(w,b,x,sr);let r;while(!(r=g.next()).done);postMessage([id,r.value[0],r.value[1]],[r.value[0].buffer,r.value[1].buffer])}catch(q){postMessage([id])}}';
      wk = new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
      wk.onmessage = e => { const f = waiting.get(e.data[0]); waiting.delete(e.data[0]); if (f) e.data[1] ? f.ok([e.data[1], e.data[2]]) : f.slow(); };
      wk.onerror = () => { wkBad = true; wk = null; for (const f of waiting.values()) f.slow(); waiting.clear(); };
    } catch (e) { wkBad = true; wk = null; }
    return wk;
  }
  function render(world, bpm, boss) {
    return new Promise((ok, ko) => {
      const slow = () => { let g; try { g = MUSIC().render(world, bpm, boss, SR); } catch (e) { return ko(e); } const go = () => { try { const r = g.next(); r.done ? ok(r.value) : setTimeout(go, 8); } catch (e) { ko(e); } }; go(); };
      if (!worker()) return slow();
      const id = ++jobs; waiting.set(id, { ok, slow }); wk.postMessage([id, world, bpm, !!boss, SR]);
    });
  }
  function entry(world, bpm, boss) {
    const key = world + '|' + bpm + '|' + (boss ? 1 : 0);
    let e = cache.get(key);
    if (e) { cache.delete(key); cache.set(key, e); return e; } // la plus récente en dernier
    e = { key, pcm: null, buf: null }; cache.set(key, e);
    for (const k of cache.keys()) { if (cache.size <= 3) break; if (k !== key && k !== cur.key) cache.delete(k); }
    e.pr = render(world, bpm, boss).then(d => { e.pcm = d; return e; });
    e.pr.catch(() => cache.delete(key));
    return e;
  }
  function bufferOf(e) {
    if (!e.buf) { const [L, R] = e.pcm; e.buf = ac.createBuffer(2, L.length, SR); e.buf.getChannelData(0).set(L); e.buf.getChannelData(1).set(R); e.pcm = null; }
    return e.buf;
  }
  // morceau en cours et position dans la boucle : la musique continue d'un essai à l'autre
  const cur = { key: '', pos: 0, at: 0, dur: 0 };
  function songPos() { return src && cur.dur ? (cur.pos + ac.currentTime - cur.at) % cur.dur : cur.pos; }
  function tone(freq, vol, sec) {
    const t = ac.currentTime;
    lp.frequency.cancelScheduledValues(t); lp.frequency.setValueAtTime(Math.max(60, lp.frequency.value), t); lp.frequency.exponentialRampToValueAtTime(freq, t + sec);
    mus.gain.cancelScheduledValues(t); mus.gain.setValueAtTime(mus.gain.value, t); mus.gain.linearRampToValueAtTime(vol, t + sec);
  }
  function drop(sec) {
    if (!src) return;
    const s = src, g = sg; cur.pos = songPos(); src = sg = null;
    try { const t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(1, t); g.gain.linearRampToValueAtTime(0, t + sec); s.stop(t + sec + .02); } catch (e) { }
  }

  return {
    S,
    unlock() { ctx(); },
    setVol(v) { S.vol = v; if (master && !muted) master.gain.value = v; },
    // coupe tout le son (pendant une pub du portail)
    mute(m) { muted = !!m; if (master) master.gain.value = muted ? 0 : S.vol; },
    // calcule à l'avance la musique d'un univers
    prepare(world, bpm, boss) { if (S.music) entry(world, bpm, boss).pr.catch(() => { }); },
    // t = temps de jeu du niveau (s) : les temps forts tombent toujours sur ceux du niveau.
    // Après une mort ou d'un niveau au suivant, le morceau reprend à la mesure suivante au lieu de repartir du début.
    start(world, bpm, boss, t = 0) {
      const my = ++tok;
      if (!S.music || !ctx()) return;
      const asked = ac.currentTime, e = entry(world, bpm, boss);
      const play = () => {
        if (my !== tok || !S.music) return;
        const buf = bufferOf(e), bar = 240 / bpm, now = ac.currentTime + .01, late = now - asked, same = cur.key === e.key;
        const from = same ? Math.ceil(songPos() / bar - .05) * bar : 0;
        drop(same ? .03 : .4);
        const pos = (((from + (t + late) % bar) % buf.duration) + buf.duration) % buf.duration;
        const n = ac.createBufferSource(), g = ac.createGain(); n.buffer = buf; n.loop = true; n.connect(g); g.connect(mus);
        g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(1, now + (same ? .02 : .25));
        n.start(now, pos); src = n; sg = g;
        cur.key = e.key; cur.pos = pos; cur.at = now; cur.dur = buf.duration;
        tone(16000, MUS_VOL, .05);
      };
      if (e.buf || e.pcm) play(); else e.pr.then(play, () => { });
    },
    // la musique s'étouffe sans s'arrêter (mort, fin de niveau)
    muffle(deep) { tok++; if (ac && src) tone(deep ? 420 : 900, MUS_VOL * (deep ? .7 : .45), .09); },
    stop(now) { tok++; if (ac) drop(now ? .01 : .06); },
    playing() { return !!src; },
    info() { return { key: cur.key, pos: +(ac ? songPos() : 0).toFixed(2), dur: cur.dur, on: !!src, prêts: [...cache.values()].filter(e => e.buf || e.pcm).length }; },
    // ── effets ──
    sfx(name) {
      if (!S.sfx || !ctx()) return;
      const t = ac.currentTime;
      switch (name) {
        case 'jump': { const v = 1 + (Math.random() - .5) * .08; osc(sfx, 'sine', 300 * v, 620 * v, t, .12, .25); break; }
        case 'coin': [1319, 1760, 2637].forEach((f, k) => osc(sfx, 'triangle', f, 0, t + k * .05, .22, .16)); break;
        case 'djump': osc(sfx, 'sine', 480, 980, t, .13, .22); osc(sfx, 'triangle', 720, 1400, t, .1, .08); break;
        case 'land': osc(sfx, 'sine', 160, 90, t, .07, .12); break;
        case 'die': osc(sfx, 'sawtooth', 380, 40, t, .38, .3); nz(sfx, t, .3, .35, 200, 3000); break;
        case 'orb': [880, 1320, 1760].forEach((f, k) => osc(sfx, 'sine', f, 0, t + k * .04, .2, .14)); break;
        case 'pad': osc(sfx, 'square', 200, 900, t, .25, .12); break;
        case 'cp': osc(sfx, 'triangle', 660, 990, t, .15, .14); break;
        case 'win': [[523, 659], [659, 784], [784, 1047], [1047, 1568]].forEach(([a, b], k) => osc(sfx, 'sine', a, b, t + k * .13, .3, .2)); break;
        case 'ach': [988, 1319, 1976].forEach((f, k) => osc(sfx, 'triangle', f, 0, t + k * .07, .35, .13)); break;
        case 'click': osc(sfx, 'sine', 700, 500, t, .05, .1); break;
        case 'star': osc(sfx, 'triangle', 1200, 1800, t, .18, .15); break;
      }
    },
  };
})();
