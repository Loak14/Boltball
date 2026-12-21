"""Vidéo de gameplay : 3 passages réels (trajectoires gagnantes du solveur), filmés image par image à 30 i/s,
le dernier se termine par une vraie mort."""
import asyncio, pathlib, shutil, subprocess, sys
from playwright.async_api import async_playwright
from press_lib import *

OUT = pathlib.Path(__file__).resolve().parent.parent / 'press'
# (niveau, tick de départ, secondes, finir par une mort)
SEGMENTS = [(12, 60, 6.0, False), (39, 1640, 7.0, False), (88, 480, 5.0, True)]

async def film(b, w, h, name):
    fr = pathlib.Path(__file__).resolve().parent / f'frames_{w}x{h}'
    shutil.rmtree(fr, ignore_errors=True); fr.mkdir()
    ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, locale='en-US')
    await ctx.add_init_script(INIT)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(IDX); await pg.evaluate(PREP)
    n = 0; tm = 5.0
    for lvl, t0, secs, die_end in SEGMENTS:
        await start_level(pg, lvl, t0)
        await pg.evaluate("() => { document.querySelectorAll('.scr').forEach(s => s.classList.add('off')); document.getElementById('hud').classList.remove('off'); Game.parts = []; Game.pops = []; }")
        frames = int(secs * 30)
        cut = frames - 30 if die_end else frames  # dernière seconde : on lâche les commandes
        for k in range(frames):
            if k == cut: await pg.evaluate("() => { window.__path = []; }")
            await pg.evaluate("""(tm) => {
              if (Game.state === 'play') __step(2);
              else if (Game.state === 'dying') { if (Game.hit > 0) Game.hit -= 1 / 30; else Game.dieAge += 1 / 30; }
              Game.shake *= Math.pow(.02, 1 / 30); __fx(1 / 30); hud(); __draw(tm); }""", tm)
            await pg.screenshot(path=str(fr / f'f{n:04d}.jpg'), type='jpeg', quality=92)
            n += 1; tm += 1 / 30
    await ctx.close()
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', str(fr / 'f%04d.jpg'),
                    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(OUT / name)], check=True)
    shutil.rmtree(fr, ignore_errors=True)
    print(name, n, 'images', errs or 'ok')

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        await film(b, 1280, 720, 'gameplay-1280x720.mp4')
        await film(b, 720, 1280, 'gameplay-720x1280.mp4')
        await b.close()

asyncio.run(main())
