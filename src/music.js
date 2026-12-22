// ════════════════════════════════════════════════════════════════
//  MUSIQUES : un thème original par univers, 32 mesures, joué en boucle.
//  Écrit en notes, synthétisé ici (aucun fichier audio, aucun téléchargement).
//  MUSIC() est autonome : son texte est aussi envoyé tel quel à un Worker (voir audio.js).
//
//  Notation : « d5.2 » = ré 5 pendant 2 croches, « - » = silence, « | » = barre de mesure (8 croches).
//  Forme : A · A orné · B · A plein. Tempos fixés par WORLDS (les niveaux sont calés dessus : ne pas les changer ici).
// ════════════════════════════════════════════════════════════════
function MUSIC() {
  const SONGS = [
    // 1 LES TOITS : jazz de chat de gouttière, contrebasse qui marche, clarinette et vibraphone
    { sw: .62, lead: 'clar', lead2: 'vibe', comp: 'jazz', compI: 'vibe', bass: 'walk', bassI: 'upr', rev: .22,
      dr: { K: 'x.......x.....x.', C: '....x.......x...', R: 'x...x.x.x...x.x.', H: '....x.......x...' },
      A: ['Am Am Dm E7 Am F E7 Am', 'a4 c5 e5.2 d#5 e5 c5.2 | a4 c5 e5.2 g5 e5.3 | d5 f5 a5.2 g#5 a5 f5.2 | e5 g#4 b4 d5 c5.2 b4.2 | a4 c5 e5.2 d#5 e5 a5.2 | g5 f5 e5 f5 c5.2 a4.2 | b4 d5 f5 d5 g#4.2 b4.2 | a4.3 e4 a4.2 -.2'],
      B: ['Dm G7 C F Dm E7 Am E7', 'd5.3 e5 f5.2 a5.2 | g5.3 f5 d5.2 b4.2 | c5.3 d5 e5.2 g5.2 | f5.3 e5 c5.2 a4.2 | d5 f5 a5.2 a5 g5 f5.2 | e5 g#5 b5.2 d6 b5 g#5.2 | a5.2 e5.2 c5.2 a4.2 | b4.2 d5.2 e5.2 g#4.2'] },
    // 2 LA FORÊT : flûte et harpe, danse de lutins
    { sw: .5, lead: 'flute', lead2: 'harp', comp: 'arp', compI: 'harp', bass: 'root5', bassI: 'upr', rev: .3, fx: 'bird',
      dr: { D: 'x.....x...x.....', T: '....x..x....x.x.', S: 'x.x.x.x.x.x.x.x.' },
      A: ['Em C G D Em C D G', 'e5 g5 b5.2 a5 g5 a5.2 | g5 e5 g5.2 e5 d5 c5.2 | b4 d5 g5.2 g5 a5 b5.2 | a5.3 g5 f#5.2 d5.2 | e5 g5 b5.2 d6 b5 a5.2 | g5 a5 g5 e5 c5.2 e5.2 | d5 f#5 a5.2 c6 a5 f#5.2 | g5.6 -.2'],
      B: ['C D Bm Em C D G D', 'e5.2 g5 e5 c6.2 b5 a5 | a5.2 f#5 a5 d6.2 c6 a5 | b5.2 a5 f#5 d5.2 f#5.2 | g5.3 f#5 e5.4 | e5 g5 c6.2 b5 c6 e6.2 | d6 c6 a5.2 f#5 a5 c6.2 | b5.3 a5 g5.2 d5.2 | a5.2 f#5.2 d5.2 e5 f#5'] },
    // 3 LE PORT : chanson de marins, accordéon et pas lourds
    { sw: .56, lead: 'accor', lead2: 'fiddle', comp: 'oom', compI: 'accor', bass: 'oom', bassI: 'tuba', rev: .16, fx: 'bell',
      dr: { K: 'x.......x.......', C: '....x.......x...', M: '....x.......x..x', S: '..x...x...x...x.' },
      A: ['Dm Dm C Dm F C Am Dm', 'd5.2 d5 e5 f5.2 e5 d5 | a5.2 a5 g5 f5.2 d5.2 | c5.2 c5 d5 e5.2 d5 c5 | d5 e5 f5 e5 d5.4 | f5.2 f5 g5 a5.2 g5 f5 | e5.2 g5 e5 c5.2 c5 d5 | e5.2 c5 e5 a4.2 b4 c5 | d5.2 d5.2 d5.4'],
      B: ['F C Dm Am Bb F C A7', 'a5.3 a5 c6.2 a5.2 | g5.3 e5 c5.2 g5.2 | f5.3 e5 d5.2 f5.2 | e5.4 a4.2 e5.2 | d5 f5 bb5.2 a5 bb5 d6.2 | c6 a5 f5.2 a5.4 | g5 e5 g5.2 c6 bb5 g5.2 | a5.2 e5.2 c#5.2 e5.2'] },
    // 4 LE DÉSERT : mode oriental, oud, flûte ney et darbouka
    { sw: .5, lead: 'oud', lead2: 'ney', comp: 'drone', compI: 'str', bass: 'maq', bassI: 'syn', rev: .26,
      dr: { D: 'x.....x.x.......', T: '..x...x...x.x.x.', S: 'x.xxx.xxx.xxx.xx', K: 'x.......x.......' },
      A: ['D D Eb D Gm Eb Cm D', 'd5.2 eb5 f#5 g5.2 f#5 eb5 | d5 eb5 d5 c5 d5.4 | g5.2 a5 bb5 a5.2 g5 f#5 | eb5 f#5 eb5 d5 d5.4 | bb5.2 a5 g5 a5.2 bb5 a5 | g5 a5 g5 f#5 eb5.2 g5.2 | c6.2 bb5 a5 g5.2 eb5.2 | f#5 g5 f#5 eb5 d5.4'],
      B: ['Gm Gm Cm D Eb Gm Cm D', 'd6.3 c6 bb5.2 a5.2 | g5 a5 bb5 c6 d6.4 | eb6.3 d6 c6.2 bb5.2 | a5 bb5 a5 g5 f#5.4 | g5.2 bb5.2 eb6.2 d6 c6 | bb5.2 a5.2 g5.4 | c6 bb5 a5 g5 eb5 f#5 g5 a5 | f#5.2 eb5.2 d5.4'] },
    // 5 LES SOMMETS : boîte à musique, grelots et cordes
    { sw: .5, lead: 'bell', lead2: 'str', comp: 'arp', compI: 'glass', pad: 1, bass: 'oct', bassI: 'syn', rev: .36,
      dr: { K: 'x...x...x...x...', C: '....x.......x...', J: 'x.x.x.x.x.x.x.x.', H: '..x...x...x...x.' },
      A: ['F C Dm Bb F C Bb C', 'c6.2 a5 c6 f6.2 e6 c6 | d6.2 c6 g5 c6.4 | a5 d6 f6.2 e6 d6 a5.2 | bb5.2 d6 c6 bb5.2 a5 g5 | c6.2 a5 c6 f6.2 g6 a6 | g6.3 e6 c6.4 | d6 f6 bb5 d6 c6 bb5 a5 bb5 | g5.2 c6.2 e6.2 g5.2'],
      B: ['Dm Am Bb F Gm Am Bb C', 'f6.4 e6.2 d6.2 | e6.4 c6.2 a5.2 | d6.4 c6.2 bb5.2 | c6.6 a5.2 | bb5.2 d6.2 g6.4 | a6.2 g6.2 e6.2 c6.2 | f6.2 d6 f6 g6.2 f6 d6 | e6.4 g6.4'] },
    // 6 L'USINE : mécanique bien huilée, xylophone, tuba et coups de métal
    { sw: .5, lead: 'xylo', lead2: 'clar', comp: 'oom', compI: 'stab', bass: 'oom', bassI: 'tuba', rev: .12,
      dr: { K: 'x...x...x...x...', M: '....x.......x...', N: '..x.......x..x..', W: 'x.xx..x.x.xx..x.', H: '..x...x...x...x.' },
      A: ['Cm Cm G7 G7 Cm Fm G7 Cm', 'c5 eb5 g5 eb5 c6 g5 eb5 g5 | c5 eb5 g5 c6 b5.2 c6.2 | d5 f5 ab5 f5 b5 ab5 f5 d5 | g5 b5 d6 b5 f5.2 d5.2 | c5 eb5 g5 eb5 c6 eb6 d6 c6 | c6 ab5 f5 ab5 c6.2 ab5.2 | b5 g5 d5 f5 ab5 g5 f5 d5 | c5.2 g5.2 c5.2 -.2'],
      B: ['Ab Eb Bb Cm Ab Fm G7 G7', 'c6.2 ab5 c6 eb6.2 c6.2 | bb5.2 g5 bb5 eb6.2 bb5.2 | d6.2 bb5 d6 f6.2 d6.2 | eb6 d6 c6 b5 c6.4 | c6 eb6 ab6.2 g6 eb6 c6.2 | ab5 c6 f6.2 eb6 c6 ab5.2 | b5 d6 g6.2 f6 d6 b5.2 | g5 ab5 a5 bb5 b5.2 d6.2'] },
    // 7 LA FÊTE FORAINE : orgue de manège
    { sw: .5, lead: 'calli', lead2: 'bell', comp: 'oom', compI: 'calli', bass: 'oom', bassI: 'tuba', rev: .2,
      dr: { K: 'x.......x.......', M: '....x.......x...', Y: '....x.......x...', S: '..x...x...x...x.', O: '............x...' },
      A: ['C E7 Am D7 F C G7 C', 'e5 f5 f#5 g5 c6.2 g5.2 | e5 f5 e5 g#5 b5.2 g#5.2 | a5 b5 c6 b5 a5.2 e5.2 | f#5 g5 a5 c6 a5.2 f#5.2 | f5 a5 c6 a5 f6.2 c6.2 | e6 d#6 e6 c6 g5.2 e5.2 | d5 g5 b5 d6 f6 d6 b5 g5 | c6.2 g5.2 c6.2 -.2'],
      B: ['F Fm C A7 D7 G7 C G7', 'a5.3 g#5 a5.2 c6.2 | ab5.3 g5 ab5.2 c6.2 | g5.3 f#5 g5.2 e6.2 | c#6.2 a5.2 e5.2 g5.2 | f#5 a5 d6 a5 c6.2 a5.2 | f5 g5 b5 g5 d6.2 b5.2 | e6.2 c6 e6 g6.2 e6 c6 | d6.2 b5.2 g5.2 f5.2'] },
    // 8 L'ESPACE : synthés planants, arpège rapide, thérémine
    { sw: .5, lead: 'there', lead2: 'chip', comp: 'arp16', compI: 'chip', pad: 1, bass: 'eight', bassI: 'syn', rev: .38,
      dr: { K: 'x...x...x...x...', C: '....x.......x...', H: '..x...x...x...x.', Q: 'x.xxx.xxx.xxx.xx' },
      A: ['C#m A E B C#m A B C#m', 'g#5.3 e5 c#6.4 | b5.2 a5.2 e5.4 | g#5.3 b5 e6.4 | d#6.2 c#6.2 b5.4 | c#6.3 d#6 e6.2 c#6.2 | a5.3 b5 c#6.2 e6.2 | d#6.4 b5.2 f#5.2 | g#5.6 -.2'],
      B: ['F#m C#m A B F#m G#m A B', 'a5.2 c#6.2 f#6.4 | e6.3 d#6 c#6.4 | c#6.2 e6.2 a6.4 | f#6.3 e6 d#6.4 | a6.2 g#6.2 f#6.2 c#6.2 | d#6.2 b5.2 g#5.4 | a5.2 b5.2 c#6.2 e6.2 | d#6.4 f#6.4'] },
    // 9 LE VOLCAN : tambours de guerre et cuivres
    { sw: .5, lead: 'brass', lead2: 'choir', comp: 'stab', compI: 'brass', pad: 1, bass: 'gallop', bassI: 'dist', rev: .22,
      dr: { G: 'x..x..x.x..x..x.', L: '....x.x.....x.xx', K: 'x...x...x...x...', M: '....x.......x...', H: '..x...x...x...x.' },
      A: ['Em Em F Em Em C F Em', 'e5.2 e5 f5 e5.2 b4.2 | e5 g5 f5 e5 d5.2 e5.2 | f5.2 f5 g5 a5.2 f5.2 | e5.3 d5 b4.4 | e5.2 e5 f5 e5.2 b5.2 | c6 b5 g5.2 e5.2 g5.2 | a5 g5 f5.2 c5.2 f5.2 | e5.6 -.2'],
      B: ['Am Em F C Am F B7 B7', 'c6.3 b5 a5.2 e5.2 | b5.3 a5 g5.2 e5.2 | a5.2 c6.2 f6.2 e6 c6 | g5.2 c6.2 e6.4 | e6.2 c6 a5 e6.2 a6.2 | f6.2 c6 a5 f6.2 a6.2 | b5.2 d#6.2 f#6.2 a6.2 | a6 f#6 d#6 b5 f#5.2 b5.2'] },
    // 10 L'ORAGE : grand final, cordes, clavecin et chœur
    { sw: .5, lead: 'fiddle', lead2: 'brass', comp: 'arp16', compI: 'harps', pad: 1, bass: 'gallop', bassI: 'dist', rev: .3, fx: 'thunder',
      dr: { K: 'x...x...x...x...', M: '....x.......x...', H: '..x...x...x...x.', G: 'x.......x.....x.', Q: 'x.xxx.xxx.xxx.xx' },
      A: ['F#m D A E F#m D E C#7', 'f#5.2 c#6.4 b5 a5 | a5.2 f#5.2 d6.4 | c#6.2 a5.2 e6.3 d6 | b5.4 g#5.2 b5.2 | c#6.2 f#6.4 e6 d6 | d6.2 f#6.2 a6.2 g#6 f#6 | e6.3 d6 b5.2 e6.2 | f6.4 c#6.2 g#5.2'],
      B: ['D E F#m A Bm C#7 D C#7', 'a6.4 f#6.2 d6.2 | g#6.4 e6.2 b5.2 | a6.2 g#6 f#6 c#6.4 | e6.2 c#6.2 a5.2 e6.2 | d6.2 f#6.2 b6.3 a6 | g#6.2 f6.2 c#6.4 | f#6 e6 d6 a5 f#6 e6 d6 a5 | f6.2 g#6.2 c#6.2 g#5.2'] },
  ];
  // mixage mesuré par tools/mix.py : [mélodie, contre-chant, accords, basse, batterie]
  const MIX = [[1.21, 1.56, 1.24, 1.80, 0.92], [0.93, 4.40, 2.40, 2.18, 0.94], [3.30, 2.80, 3.52, 1.85, 0.94], [4.71, 1.09, 3.07, 1.80, 0.80], [1.10, 4.30, 1.54, 1.91, 0.72], [1.61, 1.08, 8.69, 1.98, 0.68], [1.31, 0.99, 1.64, 1.88, 0.93], [0.85, 4.24, 2.48, 1.53, 0.69], [2.77, 2.17, 2.31, 1.24, 0.42], [3.39, 3.31, 3.12, 1.22, 0.46]];
  const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  function midi(s) { let p = PC[s[0]], i = 1; if (s[1] === '#') { p++; i = 2; } else if (s[1] === 'b') { p--; i = 2; } return p + 12 * (+s.slice(i) + 1); }
  function chord(s) { const m = /^([A-G])([#b]?)(m?)(7?)$/.exec(s), r = PC[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); return { r: (r + 12) % 12, t: [0, m[3] ? 3 : 4, 7].concat(m[4] ? [10] : []) }; }
  function melody(str) {
    const out = []; let t = 0;
    str.split('|').forEach((bar, b) => { for (const tk of bar.trim().split(/\s+/)) { const [n, d] = tk.split('.'), du = d ? +d : 1; if (n !== '-') out.push([t, midi(n), du]); t += du; } if (t !== (b + 1) * 8) throw new Error('mesure ' + (b + 1) + ' fausse : ' + bar); });
    return out;
  }

  // ── timbres : harmoniques + enveloppe (secondes) ──
  const saw = n => Array.from({ length: n }, (_, i) => 1 / (i + 1)), sq = n => Array.from({ length: n }, (_, i) => i % 2 ? 0 : 1 / (i + 1));
  const I = {
    clar: { h: [1, .04, .55, .05, .3, .04, .14, .02, .06], a: .02, d: .2, s: .8, r: .07, vib: .12, v: .2, air: .012 },
    flute: { h: [1, .28, .1, .03], a: .035, d: .2, s: .85, r: .1, vib: .16, v: .23, air: .035 },
    ney: { h: [1, .5, .22, .1, .04], a: .05, d: .2, s: .85, r: .12, vib: .26, v: .19, air: .06 },
    accor: { h: [.8, .6, .5, .35, .3, .2, .16, .1, .08, .06], a: .025, d: .1, s: .9, r: .05, det: .11, v: .13 },
    fiddle: { h: saw(16), a: .045, d: .15, s: .85, r: .09, vib: .2, cut: 3600, v: .13, det: .05 },
    str: { h: saw(12), a: .09, d: .2, s: .85, r: .2, det: .09, cut: 2300, v: .11 },
    choir: { h: [1, .7, .5, .16, .1, .12, .06], a: .1, d: .2, s: .9, r: .2, det: .1, vib: .14, v: .13, air: .012 },
    calli: { h: [1, .5, .1, .35, .04, .06, .02, .12], a: .012, d: .06, s: .9, r: .04, vib: .16, v: .17, air: .02 },
    brass: { h: saw(18), a: .03, d: .18, s: .7, r: .07, cut: 900, cenv: 3200, v: .19, det: .05 },
    there: { h: [1, .12, .05], a: .06, d: .1, s: .95, r: .16, vib: .3, glide: .06, v: .22 },
    chip: { h: sq(14), a: .003, d: .16, s: .25, r: .05, v: .09, cut: 4200 },
    stab: { h: sq(12), a: .003, d: .09, s: .1, r: .03, v: .11, cut: 2600 },
    tuba: { h: [1, .7, .35, .16, .08], a: .014, d: .16, s: .5, r: .05, v: .4 },
    syn: { h: saw(20), a: .004, d: .18, s: .45, r: .04, cut: 320, cenv: 1100, v: .36 },
    dist: { h: saw(24), a: .003, d: .16, s: .5, r: .03, cut: 520, cenv: 1700, v: .34, det: .08 },
    // cordes pincées (Karplus-Strong) et percussions accordées (FM)
    harp: { ks: .996, br: .5, v: .5 }, oud: { ks: .992, br: .85, v: .55, dbl: 1 }, upr: { ks: .993, br: .22, v: .95 }, harps: { ks: .99, br: .95, v: .22 },
    vibe: { fm: 4, ix: .7, dc: 1.1, v: .16, trem: 5.5 }, bell: { fm: 3.5, ix: 1.3, dc: 1.2, v: .19 }, glass: { fm: 2, ix: .5, dc: .7, v: .1 }, xylo: { fm: 3, ix: 1.1, dc: .2, v: .3 },
  };

  const voice = I; // exposé pour les tests
  function* render(world, bpm, boss, sr, stem) { // stem : 'lead' ou 'back', pour mesurer l'équilibre
    const Z = SONGS[world] || SONGS[0], X = MIX[world] || [1, 1, 1, 1, 1], TAU = 6.283185307, STEPS = 512;
    const N = Math.round(STEPS * 15 / bpm * sr), sp = N / STEPS, BAR = N / 32;
    const L = new Float32Array(N), R = new Float32Array(N), S = new Float32Array(N);
    let rs = 12345 + world * 777; const rnd = () => (rs = (rs * 1664525 + 1013904223) >>> 0) / 4294967296;
    const tabs = {};
    const tab = (h, f) => { const m = Math.max(1, Math.min(h.length, Math.floor(sr * .45 / f))), key = h.join() + m; if (tabs[key]) return tabs[key]; const T = new Float32Array(1025); for (let k = 0; k < m; k++) if (h[k]) for (let i = 0; i <= 1024; i++) T[i] += h[k] * Math.sin(TAU * (k + 1) * i / 1024); let mx = 0; for (const v of T) mx = Math.max(mx, Math.abs(v)); for (let i = 0; i <= 1024; i++) T[i] /= mx; return tabs[key] = T; };
    const hz = m => 440 * Math.pow(2, (m - 69) / 12);
    // le swing décale les contretemps ; e = position en croches
    const at = e => { const b = Math.floor(e / 2), f = e / 2 - b; return (b + (f < .5 ? f * 2 * Z.sw : Z.sw + (f - .5) * 2 * (1 - Z.sw))) * sp * 4; };
    // la grosse caisse creuse légèrement basse et accords : ça respire
    const kick = Z.dr.K || Z.dr.D || '', duck = new Float32Array(Math.ceil(BAR) + 1).fill(1);
    for (let s = 0; s < 16; s++) if (kick[s] === 'x') for (let i = 0; i < sp * 3; i++) { const j = Math.floor(s * sp + i); if (j < duck.length) duck[j] = Math.min(duck[j], .45 + .55 * i / (sp * 3)); }

    let lastF = 0;
    let part = 'lead';
    function note(e, m, dur, vol, name, pan, send, dk) {
      if (stem && stem !== part) return;
      vol *= part === 'lead' ? (name === Z.lead ? X[0] : name === Z.lead2 ? X[1] : X[0]) : part === 'bass' ? X[3] : X[2];
      const q = I[name], t0 = Math.round(at(e)) % N, len = Math.max(.05, (at(e + dur) - at(e)) / sr), f0 = hz(m), pl = Math.cos((pan + 1) * .7854), pr = Math.sin((pan + 1) * .7854);
      vol *= q.v * (.94 + .12 * rnd());
      const put = (j, x) => { let p = t0 + j; if (p >= N) p -= N; if (dk) x *= duck[Math.floor(p % BAR)]; L[p] += x * pl; R[p] += x * pr; S[p] += x * send; };
      if (q.ks) {
        const D = sr / f0 - .5, n = Math.floor(D), fr = D - n, B = new Float32Array(n + 1); let y = 0;
        for (let i = 0; i <= n; i++) { y += q.br * ((rnd() * 2 - 1) - y); B[i] = y; }
        let mx = .01; for (const v of B) mx = Math.max(mx, Math.abs(v));
        const T = Math.floor(sr * Math.min(2.2, len + (name === 'upr' ? .12 : .9))), rel = Math.floor(sr * .12); let i = 0, pv = 0;
        const dec = Math.pow(q.ks, 220 / f0 < 1 ? 1 : 220 / f0 * .5 + .5);
        for (let j = 0; j < T; j++) { const i1 = i + 1 > n ? 0 : i + 1, c = B[i] * fr + B[i1] * (1 - fr), v = (c + pv) * .5 * dec; pv = c; B[i] = v; i = i1; put(j, v / mx * vol * .6 * (j < 40 ? j / 40 : 1) * (T - j < rel ? (T - j) / rel : 1)); }
        return;
      }
      if (q.fm) {
        const T = Math.floor(sr * Math.min(2, q.dc * 1.6)), w = TAU * f0 / sr, k = Math.exp(-1 / (sr * q.dc * .4)), k2 = Math.exp(-1 / (sr * q.dc * .12)); let g = 1, x = q.ix * (f0 > 1200 ? .6 : 1);
        for (let j = 0; j < T; j++) { put(j, Math.sin(w * j + x * Math.sin(w * q.fm * j)) * g * vol * (j < 30 ? j / 30 : 1) * (T - j < 400 ? (T - j) / 400 : 1) * (q.trem ? .85 + .15 * Math.sin(TAU * q.trem * j / sr) : 1)); g *= k; x *= k2; }
        return;
      }
      const W = tab(q.h, f0), A = q.a * sr, De = q.d * sr, H = len * sr, Rl = q.r * sr, T = Math.floor(H + Rl), d2 = q.det ? Math.pow(2, q.det / 12) : 0;
      let p1 = 0, p2 = .37, y1 = 0, y2 = 0, co = 1, inc = 0, last = 0, nzv = 0;
      const from = q.glide && lastF ? lastF : f0; if (q.glide) lastF = f0;
      for (let j = 0; j < T; j++) {
        if ((j & 31) === 0) {
          const ts = j / sr; let f = f0; if (q.glide && ts < q.glide) f = from * Math.pow(f0 / from, ts / q.glide);
          if (q.vib && ts > .12) f *= 1 + q.vib * .059 * Math.min(1, (ts - .12) * 5) * Math.sin(TAU * 5.4 * ts);
          inc = f / sr * 1024;
          if (q.cut) { const fc = Math.min(sr * .45, q.cut + (q.cenv ? q.cenv * Math.exp(-ts / .12) : 0)); co = 1 - Math.exp(-TAU * fc / sr); }
        }
        p1 += inc; if (p1 >= 1024) p1 -= 1024; let k = p1 | 0, x = W[k] + (W[k + 1] - W[k]) * (p1 - k);
        if (d2) { p2 += inc * d2; if (p2 >= 1024) p2 -= 1024; k = p2 | 0; x = (x + W[k]) * .6; }
        if (q.air) { nzv += .3 * ((rnd() * 2 - 1) - nzv); x += nzv * q.air * 6; }
        if (q.cut) { y1 += co * (x - y1); y2 += co * (y1 - y2); x = y2; }
        const env = j < A ? j / A : j < H ? (last = q.s + (1 - q.s) * Math.exp(-(j - A) / De * 2.5)) : (last || 1) * Math.max(0, 1 - (j - H) / Rl);
        put(j, x * env * vol);
      }
    }
    // ── percussions ── (fréquence qui chute + bruit filtré)
    function perc(t, vol, f1, f2, dT, nV, nD, hp, lp, pan, send) {
      if (stem && stem !== 'drum') return;
      vol *= X[4];
      const t0 = Math.round(t) % N, T = Math.floor(sr * Math.max(dT, nD) * 1.3), pl = Math.cos((pan + 1) * .7854), pr = Math.sin((pan + 1) * .7854); let ph = 0, a = 0, b = 0;
      const ch = hp ? 1 - Math.exp(-TAU * hp / sr) : 0, cl = lp ? 1 - Math.exp(-TAU * Math.min(lp, sr * .45) / sr) : 1;
      for (let j = 0; j < T; j++) {
        const ts = j / sr; let x = 0;
        if (dT) { ph += TAU * (f2 + (f1 - f2) * Math.exp(-ts / (dT * .16))) / sr; x = Math.sin(ph) * Math.exp(-ts / (dT * .32)); }
        if (nV) { let n = rnd() * 2 - 1; if (ch) { a += ch * (n - a); n -= a; } b += cl * (n - b); x += b * nV * Math.exp(-ts / (nD * .3)); }
        x *= vol * (j < 20 ? j / 20 : 1) * (T - j < 200 ? (T - j) / 200 : 1);
        let p = t0 + j; if (p >= N) p -= N; L[p] += x * pl; R[p] += x * pr; S[p] += x * send;
      }
    }
    const DR = {
      K: (t, v) => perc(t, .75 * v, 170, 46, .3, .12, .02, 0, 4000, 0, .02), C: (t, v) => perc(t, .3 * v, 200, 150, .09, .9, .16, 900, 7000, .05, .2),
      M: (t, v) => perc(t, .42 * v, 240, 170, .13, .8, .17, 700, 9000, -.05, .15), H: (t, v) => perc(t, .16 * v, 0, 0, 0, 1, .05, 7000, 0, .35, .02),
      Q: (t, v) => perc(t, .085 * v, 0, 0, 0, 1, .04, 8000, 0, -.4, .02), S: (t, v) => perc(t, .11 * v, 0, 0, 0, 1, .09, 4500, 9500, -.35, .05),
      R: (t, v) => { perc(t, .1 * v, 0, 0, 0, 1, .22, 6000, 0, .4, .08); perc(t, .035 * v, 3400, 3380, .3, 0, 0, 0, 0, .4, .05); },
      D: (t, v) => perc(t, .7 * v, 130, 72, .34, .1, .03, 0, 1500, 0, .12), T: (t, v) => perc(t, .3 * v, 520, 380, .09, .8, .07, 1500, 8000, .3, .15),
      G: (t, v) => perc(t, .8 * v, 120, 58, .5, .35, .08, 0, 900, -.15, .25), L: (t, v) => perc(t, .42 * v, 210, 120, .3, .3, .06, 0, 2200, .3, .2),
      J: (t, v) => { for (const f of [5200, 6700, 8100]) perc(t, .03 * v, f, f, .14, 0, 0, 0, 0, -.3, .12); }, W: (t, v) => perc(t, .13 * v, 980, 940, .06, .2, .02, 2000, 0, -.4, .1),
      N: (t, v) => { for (const f of [430, 1130, 1870, 2690]) perc(t, .06 * v, f, f, .5, .3, .02, 3000, 0, .45, .3); }, Y: (t, v) => perc(t, .1 * v, 0, 0, 0, 1, .5, 4000, 0, .3, .2), O: (t, v) => perc(t, .1 * v, 1500, 700, .12, 0, 0, 0, 0, -.5, .2),
    };

    const secs = [['A', 0], ['A', 1], ['B', 2], ['A', 3]], parsed = { A: [Z.A[0].split(' ').map(chord), melody(Z.A[1])], B: [Z.B[0].split(' ').map(chord), melody(Z.B[1])] };
    for (const [k, si] of secs) {
      const [ch, mel] = parsed[k], e0 = si * 64; part = 'lead';
      // mélodie, puis contre-chant à la tierce/sixte sous la mélodie
      for (const [t, m, d] of mel) {
        const du = d >= 4 ? d - .3 : d - .12, C = ch[Math.floor(t / 8)];
        const main = si === 2 ? Z.lead2 : Z.lead, hi = si === 2 && /str|choir|brass/.test(Z.lead2) ? 0 : 0;
        note(e0 + t, m + hi, du, si === 0 ? .95 : 1.05, main, -.08, Z.rev);
        if (d >= 2) note(e0 + t + 1.5, m, .8, .2, main, .55, Z.rev); // écho
        if (si === 3) note(e0 + t, m, du, .6, Z.lead2, .22, Z.rev);
        if ((si === 1 || si === 3 || boss) && d >= 2) { let q = m - 3; while (C.t.every(x => (q - C.r - x + 120) % 12)) q--; note(e0 + t, q, du, .5, si === 2 ? Z.lead : Z.lead2, .3, Z.rev); }
        if (boss) note(e0 + t, m - 12, du, .55, 'brass', -.25, Z.rev);
      }
      yield; part = 'back';
      for (let b = 0; b < 8; b++) {
        const C = ch[b], nx = ch[(b + 1) % 8], e = e0 + b * 8, lo = 36 + C.r - (C.r > 7 ? 12 : 0), mid = 55 + ((C.r - 7 + 24) % 12), tn = i => mid + C.t[i % C.t.length] + 12 * Math.floor(i / C.t.length);
        const ba = (t, m, d, v = 1) => { part = 'bass'; note(e + t, m, d, v, Z.bassI, 0, .02, 1); part = 'back'; }, bt = boss ? 'gallop' : Z.bass;
        // basse
        if (bt === 'walk') { const nl = 36 + nx.r - (nx.r > 7 ? 12 : 0); [lo + 0, lo + C.t[1], lo + 7, nl + (nl > lo + 5 ? -1 : 1)].forEach((m, i) => ba(i * 2, m, 1.8)); if (b % 2) ba(7, lo + 7, .5, .6); }
        else if (bt === 'root5') { ba(0, lo, 2.6); ba(3, lo + 7, .8, .8); ba(4, lo + 12, 1.6, .8); ba(6, lo + 7, 1.6, .85); }
        else if (bt === 'oom') { ba(0, lo + (lo < 34 ? 12 : 0), 1.2); ba(4, lo + (lo < 34 ? 7 : -5), 1.2, .9); if (b % 4 === 3) { ba(6, lo + 7, .8, .7); ba(7, lo + 9, .8, .7); } }
        else if (bt === 'maq') { ba(0, lo, 1.6); ba(3, lo, .8, .8); ba(4, lo + 12, .8, .7); ba(6, lo + 7, 1, .8); ba(7, lo, .7, .6); }
        else if (bt === 'oct') for (let i = 0; i < 8; i++) ba(i, lo + (i % 2 ? 12 : 0), .8, i % 2 ? .6 : .9);
        else if (bt === 'eight') for (let i = 0; i < 8; i++) ba(i, lo + (i === 7 ? 12 : i === 3 ? 7 : 0), .85, i % 2 ? .75 : .95);
        else for (let i = 0; i < 4; i++) { ba(i * 2, lo, .8); ba(i * 2 + 1, lo, .4, .65); ba(i * 2 + 1.5, lo + (i === 3 ? 7 : 0), .4, .75); }
        // accompagnement
        const cp = (t, m, d, v, pan) => note(e + t, m, d, v, Z.compI, pan, Z.rev * .8, 1), cv = si === 0 ? .55 : .7;
        if (Z.comp === 'jazz') { for (const t of b % 2 ? [1, 4] : [3, 6]) for (let i = 1; i < C.t.length + 1; i++) cp(t, tn(i), .8, cv, .35); }
        else if (Z.comp === 'arp') { const P = [0, 2, 1, 3, 2, 4, 3, 2]; for (let i = 0; i < 8; i++) cp(i, tn(P[i]) + (Z.compI === 'glass' ? 12 : 0), .9, cv, i % 2 ? .45 : -.35); }
        else if (Z.comp === 'arp16') { const P = [0, 1, 2, 3, 4, 3, 2, 1]; for (let i = 0; i < 16; i++) cp(i / 2, tn(P[i % 8]) + (si > 1 ? 12 : 0), .4, cv * (i % 4 ? .8 : 1.1), i % 2 ? .5 : -.5); }
        else if (Z.comp === 'oom') { for (const t of [2, 6]) for (let i = 0; i < 3; i++) cp(t, tn(i), .55, cv * .75, .35); if (si) for (const t of [3, 7]) for (let i = 1; i < 3; i++) cp(t, tn(i), .4, cv * .4, .35); }
        else if (Z.comp === 'stab') { for (const t of b % 2 ? [0, 3, 6] : [0, 3]) for (let i = 0; i < 3; i++) cp(t, tn(i), .5, cv * .6, i * .3 - .3); }
        else if (Z.comp === 'drone') { cp(0, 50, 7.8, cv * .7, -.4); cp(0, 57, 7.8, cv * .6, .4); if (si > 1) cp(0, tn(1), 7.8, cv * .5, 0); }
        if (Z.pad && (si || boss)) for (let i = 0; i < 3; i++) note(e, tn(i), 7.8, si === 2 ? .5 : .38, Z.comp === 'stab' ? 'choir' : 'str', i * .5 - .5, Z.rev, 1);
        // batterie : pleine dès le début (on recommence souvent), relance toutes les 4 mesures
        const fill = b % 4 === 3;
        for (const q in Z.dr) for (let s = 0; s < 16; s++) if (Z.dr[q][s] === 'x' && !(fill && s >= 12 && /[CMT]/.test(q))) DR[q](at(e + s / 2), (s % 4 ? .85 : 1) * (si === 0 && /[HQRS]/.test(q) ? .8 : 1));
        if (fill) for (let s = 12; s < 16; s++) DR[Z.dr.G ? 'G' : Z.dr.T ? 'T' : Z.dr.C ? 'C' : 'M'](at(e + s / 2), .5 + (s - 12) * .16);
        if (b === 0 && si) DR.Y(at(e), 1.5);
        if (boss) for (let s = 0; s < 16; s++) { if (s % 4 === 0) DR.K(at(e + s / 2), .7); if (s % 4 === 2) DR.G(at(e + s / 2), .42); DR.Q(at(e + s / 2), 1); }
        // couleurs d'ambiance
        if (Z.fx === 'bird' && b % 4 === 1) for (let i = 0; i < 3; i++) perc(at(e + 4 + i * .5), .035, 2600 + i * 300, 3500, .09, 0, 0, 0, 0, .7 - i * .1, .5);
        if (Z.fx === 'bell' && b === 0) for (const o of [0, 1]) for (const f of [1180, 1770, 2960]) perc(at(e + o), .035, f, f, 1.1, 0, 0, 0, 0, -.6, .4);
        if (Z.fx === 'thunder' && b === 0) perc(at(e), .5, 70, 38, 1.4, 1.6, 2.4, 0, 260, 0, .4);
        yield;
      }
    }
    // ── réverbération (la queue reboucle sur le début, donc aucune coupure) ──
    const pre = Math.floor(sr * 2);
    for (const [out, sh] of [[L, 0], [R, 23]]) {
      const cb = [1116, 1277, 1422, 1617].map(n => ({ b: new Float32Array(Math.floor((n + sh) * sr / 44100)), i: 0, f: 0 })), al = [556, 225].map(n => ({ b: new Float32Array(Math.floor((n + sh) * sr / 44100)), i: 0 }));
      for (let j = -pre; j < N; j++) {
        const x = S[j < 0 ? j + N : j]; let y = 0;
        for (const c of cb) { const v = c.b[c.i]; c.f = v * .72 + c.f * .28; c.b[c.i] = x + c.f * .8; if (++c.i >= c.b.length) c.i = 0; y += v; }
        for (const c of al) { const v = c.b[c.i], w = y + v * .5; c.b[c.i] = w; y = v - w * .5; if (++c.i >= c.b.length) c.i = 0; }
        if (j >= 0) out[j] += y * .3;
      }
      yield;
    }
    // ── volume égal d'un univers à l'autre, crêtes adoucies ──
    let e2 = 0; for (let j = 0; j < N; j += 3) e2 += L[j] * L[j] + R[j] * R[j];
    const gain = stem ? 1 : .17 / Math.sqrt(e2 / (N / 3) / 2);
    for (const o of [L, R]) for (let j = 0; j < N; j++) o[j] = Math.tanh(o[j] * gain * 1.15) * .92;
    return [L, R];
  }
  return { SONGS, render, melody, chord, voice };
}
if (typeof module !== 'undefined') module.exports = { MUSIC };
