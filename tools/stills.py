"""Renders the still pictures used without WebGL and the picture shown when the link is shared. Needs dist/ served on port 8305."""
import asyncio,base64,io,os,sys
from PIL import Image
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/public/'
G=dict(face=[221,232,196],num=[243,246,236],city=[244,230,184],net=[12,58,45],globe=[207,226,234],tree=[221,232,196],heap=[243,246,236],sign=[221,232,196])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=await b.new_page(viewport=dict(width=1200,height=630))
    await g.goto('http://127.0.0.1:8305/index.html');await g.wait_for_timeout(1500)
    await g.evaluate("async()=>{const c=document.createElement('canvas');c.width=c.height=800;window.Q=World(c,{face:'face.webp',earth:'earth.webp',flags:'flags.webp'});await Q.ready;Q.number('15+');await Q.preload()}");await g.wait_for_timeout(800)
    async def shot(n,o):
      u=await g.evaluate("([n,o])=>Q.still(n,o).toDataURL('image/png')",[n,o]);return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')
    for n,c in (G.items() if '--share' not in sys.argv else ()):
      im=await shot(n,dict(w=800,h=800,ground=c,scale=.86));im.save(R+f'still-{n}.webp',quality=72,method=6);print(n,os.path.getsize(R+f'still-{n}.webp'))
    im=await shot('face',dict(w=1200,h=630,ground=G['face'],scale=.98,x=880,y=330));im.save('/tmp/shareface.png')
    d=base64.b64encode(open('/tmp/shareface.png','rb').read()).decode()
    await g.set_content(f"<style>@font-face{{font-family:M;src:url(http://127.0.0.1:8305/mona.woff2);font-weight:400 800;font-stretch:100% 118%}}body{{margin:0;width:1200px;height:630px;background:url(data:image/png;base64,{d});font-family:M;color:#0c3a2d}}h1{{position:absolute;left:60px;top:120px;margin:0;font-size:62px;line-height:1.05;letter-spacing:-.034em;font-stretch:116%;font-weight:700;width:640px}}p{{position:absolute;left:62px;bottom:70px;margin:0;font-size:29px;font-weight:600;line-height:1.35}}</style><h1>Building companies.<br>Scaling brands.<br>Shipping the future<br>with AI.</h1><p>Abdullah Al Alamin<br>Growth consultant, Dhaka</p>")
    await g.wait_for_timeout(600);await g.screenshot(path=R+'share.jpg',type='jpeg',quality=84);print('share',os.path.getsize(R+'share.jpg'))
    await b.close()
asyncio.run(main())
