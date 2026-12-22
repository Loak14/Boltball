"""Équilibre les 5 pistes de chaque musique (mesure puis écrit MIX dans src/music.js). Usage : python3 tools/mix.py"""
import subprocess, re, tempfile, pathlib
import numpy as np
R = pathlib.Path(__file__).resolve().parent.parent; F = R / 'src/music.js'
JS = """const {MUSIC}=require('%s/src/music.js'),C=require('%s/src/core.js'),fs=require('fs');const M=MUSIC();
for(let w=0;w<10;w++)for(const st of ['lead','back','bass','drum']){const g=M.render(w,C.WORLDS[w].bpm,false,32000,st);let r;while(!(r=g.next()).done);const L=r.value[0].map((v,i)=>Math.atanh(Math.max(-.9999,Math.min(.9999,(v+r.value[1][i])/2/.92)))/1.15);fs.writeFileSync('%s/'+w+st,Buffer.from(L.buffer))}"""
# niveaux visés (dB) : mélodie devant, basse solide, batterie présente sans couvrir
TARGET = dict(lead=-24, lead2=-24.5, back=-31, bass=-26, drum=-24)
EXTRA = {8: dict(drum=2, back=2), 9: dict(drum=1.5, back=1), 7: dict(back=2), 1: dict(back=2)}
def band(x, a, b):
    X = np.abs(np.fft.rfft(x)) ** 2; f = np.fft.rfftfreq(len(x), 1 / 32000); return 10 * np.log10(X[(f >= a) & (f < b)].sum() / len(x) ** 2 + 1e-12)
mix = np.ones((10, 5))
for it in range(3):
    s = F.read_text(); F.write_text(re.sub(r'const MIX = \[.*?\];', 'const MIX = [' + ', '.join('[' + ', '.join(f'{v:.2f}' for v in m) + ']' for m in mix) + '];', s, flags=re.S))
    if it == 2: break
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(['node', '-e', JS % (R, R, t)], check=True)
        for w in range(10):
            g = lambda k: np.fromfile(f'{t}/{w}{k}', np.float32)
            l = g('lead'); q = len(l) // 4; T = {k: v + EXTRA.get(w, {}).get(k, 0) for k, v in TARGET.items()}
            lv = [band(l[:q], 200, 6000), band(l[2 * q:3 * q], 200, 6000), band(g('back'), 200, 6000), band(g('bass'), 30, 400), band(g('drum'), 30, 14000)]
            print(it, w + 1, [round(float(v), 1) for v in lv])
            mix[w] *= [10 ** ((T[k] - v) / 20) for k, v in zip(('lead', 'lead2', 'back', 'bass', 'drum'), lv)]
