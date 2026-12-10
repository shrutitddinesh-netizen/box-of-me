import asyncio,subprocess
from playwright.async_api import async_playwright
FPS=30;DUR=25.2
async def m():
  ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart','collections-hero.mp4'],stdin=subprocess.PIPE)
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':1920,'height':1080})
    await pg.goto('file:///home/claude/vid/hero/index.html');await pg.wait_for_timeout(600)
    n=int(FPS*DUR)
    for i in range(n):
      await pg.evaluate(f'render({i/FPS})')
      ff.stdin.write(await pg.screenshot(type='jpeg',quality=92))
    await b.close()
  ff.stdin.close();ff.wait();print('frames',n)
asyncio.run(m())
