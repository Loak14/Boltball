#!/usr/bin/env python3
"""Assemble src/ en un seul index.html (à déposer tel quel sur GitHub Pages)."""
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = root / 'src'
order = ['core.js', 'seedfix.js', 'coins.js', 'music.js', 'audio.js', 'skins.js', 'achievements.js', 'cat.js', 'worlds.js', 'save.js', 'profanity.js', 'i18n.js', 'portal.js', 'game.js']
js = '\n'.join((src / f).read_text(encoding='utf-8').replace("if (typeof module !== 'undefined')", "if (false)") for f in order)
html = (src / 'template.html').read_text(encoding='utf-8')
import base64
font = base64.b64encode((src / 'fonts' / 'baloo2-800.woff2').read_bytes()).decode()
html = html.replace('/*FONTS*/', '@font-face{font-family:"Baloo 2";font-style:normal;font-weight:100 900;font-display:block;src:url(data:font/woff2;base64,' + font + ') format("woff2")}')
html = html.replace('/*CSS*/', (src / 'style.css').read_text(encoding='utf-8')).replace('/*JS*/', js)
(root / 'index.html').write_text(html, encoding='utf-8')
print('index.html', len(html) // 1024, 'Ko')
