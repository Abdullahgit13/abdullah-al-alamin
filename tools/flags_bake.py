"""flags.webp: 4x3 atlas of real flags from npm flag-icons (MIT). Usage: python3 -I flags_bake.py <flag-icons/flags/4x3> <out.webp>"""
import sys,io,os,asyncio,base64
from PIL import Image
from playwright.async_api import async_playwright
D,O=sys.argv[1:3];C='bd in ae jp de us ph th au kr mx'.split();w,h,g=120,90,4
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();t=await b.new_page(viewport=dict(width=w*2,height=h*2))
    A=Image.new('RGB',(4*(w+2*g),3*(h+2*g)))
    for i,c in enumerate(C):
      s=base64.b64encode(open(f'{D}/{c}.svg','rb').read()).decode()
      await t.set_content(f'<style>*{{margin:0}}img{{display:block;width:{w*2}px;height:{h*2}px}}</style><img src="data:image/svg+xml;base64,{s}">');await t.wait_for_timeout(120)
      im=Image.open(io.BytesIO(await t.screenshot())).convert('RGB').resize((w,h),Image.LANCZOS)
      e=im.resize((w+2*g,h+2*g),box=(0,0,w,h));x,y=i%4*(w+2*g),i//4*(h+2*g)   # gutter: stretched edge, so mip levels never bleed
      A.paste(e,(x,y));A.paste(im,(x+g,y+g))
    A.save(O,quality=82,method=6);print(O,A.size,os.path.getsize(O));await b.close()
asyncio.run(main())
