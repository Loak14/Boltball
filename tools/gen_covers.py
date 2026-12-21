"""Couvertures (titre + scène réelle du jeu), icône et captures d'écran."""
import asyncio, pathlib
from playwright.async_api import async_playwright
from press_lib import *

OUT = pathlib.Path(__file__).resolve().parent.parent / 'press'; OUT.mkdir(exist_ok=True)
COVER_LVL = 33  # monde ABYSSES : fond bleu, la balle rouge ressort

OVERLAY = """([w, h, tag]) => {
  const fs = Math.round(Math.min(w * .15, h * .2));
  const d = document.createElement('div'); d.id = '__ov';
  d.style.cssText = `position:fixed;left:0;right:0;top:${Math.round(h * (h > w ? .12 : .06))}px;text-align:center;pointer-events:none;z-index:99`;
  d.innerHTML = `<div class="logo" style="font-size:${fs}px;letter-spacing:.04em"><span>BOLT</span>BALL</div>` +
    (tag ? `<div style="font:900 ${Math.round(fs * .2)}px 'Arial Black',Arial,sans-serif;color:#ffd84a;letter-spacing:.3em;margin-top:${Math.round(fs * .12)}px;text-shadow:0 3px 10px rgba(0,0,0,.8)">DIE · RETRY · DOMINATE</div>` : '');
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
    if overlay: await pg.evaluate("() => { Game.coins = 7; __draw(12.3); }"); await pg.evaluate(OVERLAY, [w, h, tag])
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

        # icône : la balle en gros plan avec un éclair, sans texte
        ctx = await b.new_context(viewport={'width': 512, 'height': 512}); await ctx.add_init_script(INIT); pg = await ctx.new_page(); await pg.goto(IDX)
        await pg.evaluate("""() => {
          document.querySelectorAll('.scr,#hud').forEach(s => s.classList.add('off'));
          const c = document.getElementById('c'); c.width = c.height = 512; c.style.width = c.style.height = '512px';
          const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0);
          const bg = g.createRadialGradient(256, 230, 20, 256, 256, 360); bg.addColorStop(0, '#3a0610'); bg.addColorStop(1, '#07030a'); g.fillStyle = bg; g.fillRect(0, 0, 512, 512);
          for (let i = 0; i < 7; i++) { g.globalAlpha = .08 + i * .05; g.fillStyle = '#ff6600'; g.beginPath(); g.arc(120 + i * 18, 300 - i * 6, 40 + i * 9, 0, 6.29); g.fill(); }
          g.globalAlpha = 1; g.translate(268, 262); drawSkin(g, BASE_SKIN, 150, 0, 0);
          g.setTransform(1, 0, 0, 1, 0, 0); g.translate(268, 262); g.scale(7.2, 7.2);
          g.fillStyle = '#ffe14d'; g.strokeStyle = '#5a3a00'; g.lineWidth = 1.6; g.lineJoin = 'round'; g.shadowColor = 'rgba(255,225,77,.9)'; g.shadowBlur = 6;
          g.beginPath(); g.moveTo(4, -15); g.lineTo(-9, 2); g.lineTo(-1, 2); g.lineTo(-5, 15); g.lineTo(9, -3); g.lineTo(1, -3); g.closePath(); g.fill(); g.shadowBlur = 0; g.stroke();
        }""")
        await pg.screenshot(path=str(OUT / 'icon-512.png')); await ctx.close(); print('icon ok')

        # captures de gameplay réelles, avec l'interface du jeu
        shots = [(12, .3), (39, .55), (66, .75), (88, .5), (33, .45)]
        for k, (lvl, where) in enumerate(shots, 1):
            ctx = await b.new_context(); await ctx.add_init_script(INIT); pg = await ctx.new_page(); await pg.goto(IDX)
            bt2 = await best_tick(pg, lvl, where - .2, where + .2, 40, 190); await ctx.close()
            ctx, pg, errs = await scene(b, 1920, 1080, lvl, bt2['t'], None, overlay=False, hud=True)
            await pg.screenshot(path=str(OUT / f'screenshot-{k}.jpg'), type='jpeg', quality=88)
            print(f'screenshot-{k}', lvl + 1, bt2, errs or 'ok'); await ctx.close()
        await b.close()

asyncio.run(main())
