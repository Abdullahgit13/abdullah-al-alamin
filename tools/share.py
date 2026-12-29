"""Draws the picture shown when an article is shared (1200x630): public/share-<id>.jpg. Run after a title or photo changes: python tools/share.py [id ...]"""
import base64, json, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
sys.path.insert(0, R)
import build_articles as art
from playwright.sync_api import sync_playwright
b64 = lambda f: base64.b64encode(open(R + f, 'rb').read()).decode()
A = json.load(open(R + 'src/articles.json', encoding='utf-8'))
pick = sys.argv[1:]
SIGN = open(R + 'src/sign.svg').read()
CSS = '''@font-face{font-family:M;src:url(data:font/woff2;base64,%s);font-weight:400 800;font-stretch:100%% 118%%}*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;font-family:M;background:var(--pn);color:var(--pw);position:relative;overflow:hidden}
.t-bot{--pn:#0c3a2d;--pw:#fff;--lt:#f2b134}.t-leaf{--pn:#2a7355;--pw:#fff;--lt:#f2b134}.t-mar{--pn:#f2b134;--pw:#12201a;--lt:#0c3a2d}.t-but{--pn:#f4e6b8;--pw:#12201a;--lt:#2e7d5b}.t-sky{--pn:#cfe2ea;--pw:#12201a;--lt:#f2b134}.t-pis{--pn:#dde8c4;--pw:#12201a;--lt:#2e7d5b}
.im{position:absolute;right:0;top:0;width:660px;height:630px;overflow:hidden}.im img,.im>svg:first-child{width:100%%;height:100%%;object-fit:cover}.ed{position:absolute;left:0;top:0;height:630px;width:110px;color:var(--pn)}
h1{position:absolute;left:56px;top:92px;width:505px;margin:0;font-weight:700;font-stretch:114%%;letter-spacing:-.034em;line-height:1.04;text-wrap:balance}.c{position:absolute;left:58px;top:48px;font-weight:650;font-size:24px}.t{position:absolute;left:58px;bottom:128px;width:470px;margin:0;font-size:25px;line-height:1.32}.s{position:absolute;left:54px;bottom:40px;width:300px}.s svg{display:block;width:100%%}''' % b64('public/mona.woff2')


def edge(seed):
    import random
    r = random.Random(seed); n = 21; c = ''; hs = [r.choice((0, 0, 1, 1, 2, 3)) for _ in range(n)]
    for i, h in enumerate(hs):
        if h: c += f'<path d="M-1 {i * 30}h{h * 30 + 1}v30.5h-{h * 30 + 1}z"/>'
    k = r.randrange(4, 17)
    return f'<svg class="ed" viewBox="0 0 110 630"><g fill="currentColor">{c}</g><path fill="var(--lt)" d="M{hs[k] * 30} {k * 30}h30v30.5h-30z"/></svg>'


def html(a):
    pic = f'<img src="data:image/webp;base64,{b64("public/a-" + a["id"] + ".webp")}">' if a['img'] else art.art(a, '')
    n = len(a['title']); fs = 74 if n < 24 else 64 if n < 36 else 56 if n < 50 else 49
    return f'<style>{CSS}</style><body class="t-{art.TONE.get(a["cat"], "bot")}"><div class="im">{pic}{edge(a["id"])}</div><span class="c">{art.e(a["cat"])}</span><h1 style="font-size:{fs}px">{art.e(a["title"])}</h1><p class="t">{art.e(a["tag"])}</p><div class="s">{SIGN}</div></body>'


with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport=dict(width=1200, height=630))
    for a in A:
        if pick and a['id'] not in pick: continue
        g.set_content(html(a)); g.evaluate('document.fonts.ready'); g.wait_for_timeout(120)
        o = g.evaluate("()=>{const h=document.querySelector('h1').getBoundingClientRect(),t=document.querySelector('.t').getBoundingClientRect();return t.top-h.bottom}")
        if o < 14: print('tight', a['id'], o)
        g.screenshot(path=R + f'public/share-{a["id"]}.jpg', type='jpeg', quality=82)
    if not pick or 'articles' in pick:
        x = dict(id='articles', cat='Life', title='Articles', tag='Business, brand, AI, sports, family and life. Written from Dhaka in plain words.', img='1')
        h = html(dict(x, id='mountains')); g.set_content(h.replace('>Life<', '>Abdullah Al Alamin<')); g.wait_for_timeout(120); g.screenshot(path=R + 'public/share-articles.jpg', type='jpeg', quality=82)
    b.close()
