"""重拍選單的地圖預覽圖，存到 engine/maps/。加新地圖或改了地圖畫面就跑一次，再打包。用法：node build.mjs --test && python3 test/mapshots.py && node build.mjs --test"""
import asyncio,base64,io,os
from PIL import Image
from playwright.async_api import async_playwright
R='/home/claude/mini-games'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');g=await b.new_page();await g.goto(f'file://{R}/test/ghost.html');L=await g.evaluate('c=>window.__E(c)','MAPIMG=null;mapShots();MAPIMG');await b.close()
  os.makedirs(R+'/engine/maps',exist_ok=True)
  for i,u in enumerate(L):
    f=f'{R}/engine/maps/{i}.webp';Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').save(f,'WEBP',quality=82,method=6);print(f,os.path.getsize(f)//1024,'KB')
asyncio.run(main())
