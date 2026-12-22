"""Couvertures (titre + scène réelle du jeu), icône et captures d'écran."""
import asyncio, pathlib
from playwright.async_api import async_playwright
from press_lib import *

OUT = pathlib.Path(__file__).resolve().parent.parent / 'press'; OUT.mkdir(exist_ok=True)
COVER_LVL = 5  # LES TOITS : ciel violet et pêche, les couleurs de la marque

OVERLAY = """([w, h, tag]) => {
  const fs = Math.round(Math.min(w * .12, h * .17));
  const d = document.createElement('div'); d.id = '__ov';
  d.style.cssText = `position:fixed;left:0;right:0;top:${Math.round(h * (h > w ? .12 : .06))}px;text-align:center;pointer-events:none;z-index:99`;
  const mark = document.querySelector('#logo .mark').outerHTML;
  d.innerHTML = `<div class="logo" style="font-size:${fs}px;justify-content:center">${mark}<div><span>meow</span>ball</div></div>` +
    (tag ? `<div style="font:800 ${Math.round(fs * .2)}px var(--disp);color:#fff3e2;letter-spacing:.3em;margin-top:${Math.round(fs * .14)}px;text-shadow:0 2px 0 rgba(28,24,64,.7)">DIE · RETRY · DOMINATE</div>` : '');
  const v = document.createElement('div'); v.style.cssText = 'position:fixed;left:0;right:0;top:0;height:52%;background:linear-gradient(rgba(44,42,92,.95),rgba(44,42,92,.82) 45%,rgba(44,42,92,0));z-index:98'; document.body.appendChild(v);
  document.body.appendChild(d);
}"""

async def scene(b, w, h, lvl, tick, cam, overlay=True, tag=True, hud=False):
    ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, locale='en-US')
    await ctx.add_init_script(INIT)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(IDX); await pg.evaluate(PREP)
    if cam: await pg.evaluate(camera_js(*cam))
    await start_level(pg, lvl, tick)
    await pg.evaluate("() => { Game.sx = Game.sy = 1; Game.parts = []; Game.pops = []; document.querySelectorAll('.scr').forEach(s => s.classList.add('off')); document.getElementById('banner').classList.add('off'); }")
    if not hud: await pg.evaluate("() => document.getElementById('hud').classList.add('off')")
    else: await pg.evaluate("() => { document.getElementById('hud').classList.remove('off'); hud(); }")
    await pg.evaluate("() => __draw(12.3)")
    if overlay: await pg.evaluate("() => { Game.coins = 7; Game.spin = -0.25; __draw(12.3); }"); await pg.evaluate(OVERLAY, [w, h, tag]); await pg.evaluate('document.fonts.ready')
    await pg.wait_for_timeout(150)
    return ctx, pg, errs

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        # trouve le meilleur instant de la scène de couverture
        ctx = await b.new_context(); await ctx.add_init_script(INIT); pg = await ctx.new_page(); await pg.goto(IDX)
        bt = await best_tick(pg, COVER_LVL, .1, .9, 60, 125); print('scène de couverture :', bt); await ctx.close()

        # couvertures : (fichier, largeur, hauteur, largeur visible, position de la balle, hauteur du sol, accroche)
        covers = [
            ('cover-1920x1080.jpg', 1920, 1080, 600, .3, .86, True),
            ('cover-800x1200.jpg', 800, 1200, 360, .26, .84, True),
            ('cover-800x800.jpg', 800, 800, 430, .3, .86, True),
            ('itch-cover-630x500.jpg', 630, 500, 470, .3, .86, True),
            ('gd-1280x720.jpg', 1280, 720, 600, .3, .86, True),
            ('gd-1280x550.jpg', 1280, 550, 680, .3, .88, True),
            ('gd-512x512.jpg', 512, 512, 430, .3, .86, False),
            ('gd-512x384.jpg', 512, 384, 480, .3, .86, False),
            ('gd-512x340.jpg', 512, 340, 500, .3, .87, False),
        ]
        for name, w, h, vw, px, gr, tag in covers:
            ctx, pg, errs = await scene(b, w, h, COVER_LVL, bt['t'], (vw, px, gr), True, tag)
            await pg.screenshot(path=str(OUT / name), type='jpeg', quality=90)
            print(name, errs or 'ok'); await ctx.close()

        # icône : le chat endormi en boule sur fond indigo
        ctx = await b.new_context(viewport={'width': 512, 'height': 512}); pg = await ctx.new_page()
        mark = (pathlib.Path(__file__).resolve().parent.parent / 'brand' / 'mark.svg').read_text()
        await pg.set_content("""<body style="margin:0;background:#2c2a5c;width:512px;height:512px;display:grid;place-items:center">""" + mark.replace('<svg ', '<svg width="452" height="452" ') + "</body>")
        await pg.screenshot(path=str(OUT / 'icon-512.png')); await ctx.close(); print('icon ok')

        # captures de gameplay réelles, avec l'interface du jeu
        shots = [(12, .3), (23, .5), (45, .5), (66, .6), (77, .5)]
        for k, (lvl, where) in enumerate(shots, 1):
            ctx = await b.new_context(); await ctx.add_init_script(INIT); pg = await ctx.new_page(); await pg.goto(IDX)
            bt2 = await best_tick(pg, lvl, where - .2, where + .2, 40, 190); await ctx.close()
            ctx, pg, errs = await scene(b, 1920, 1080, lvl, bt2['t'], None, overlay=False, hud=True)
            await pg.screenshot(path=str(OUT / f'screenshot-{k}.jpg'), type='jpeg', quality=88)
            print(f'screenshot-{k}', lvl + 1, bt2, errs or 'ok'); await ctx.close()
        await b.close()

asyncio.run(main())
