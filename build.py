"""Builds the site into dist/. Run: python build.py

Words: src/content.json. Look: src/style.css. Behaviour: src/page.js.
3D blocks: src/world.js, shipped as src/world.min.js (sh tools/world_min.sh after a change). Photos, creatives, film, font: public/.
"""
import html, json, os, re, shutil, urllib.parse

R = os.path.dirname(os.path.abspath(__file__)) + '/'
D = R + 'dist/'
SITE = os.environ.get('SITE_URL', 'https://abdullah-al-alamin.vercel.app').rstrip('/')
WA, MAIL, TEL = '8801680304788', 'abdullah.alamin13@gmail.com', '+880 1680-304788'
LINKS = [('LinkedIn', 'https://www.linkedin.com/in/abdullah13'), ('Facebook', 'https://www.facebook.com/abdullah.alamin58'),
         ('Instagram', 'https://www.instagram.com/abdullah_al_alamin')]
c = json.load(open(R + 'src/content.json', encoding='utf-8'))
e = lambda s: html.escape(str(s), quote=True).replace('&#x27;', "'")
wa = lambda t: f'https://wa.me/{WA}?text=' + urllib.parse.quote(t)
# a heading whose words turn round to face the reader
wd = lambda s: ' '.join(f'<span class="wd" style="--i:{n}">{e(x)}</span>' for n, x in enumerate(s.split()))
li = lambda L: ''.join(f'<li>{e(x)}</li>' for x in L)
COVER = '<span class="cv" aria-hidden="true">' + ''.join(f'<i style="--i:{n}"></i>' for n in range(7)) + '</span>'
st_ = lambda s: ' '.join(f'<span class="st">{e(x)}</span>' for x in re.split(r'(?<=[.?]) ', s))
flat = lambda s: f'<img class="fb" src="still-{s}.webp" width="800" height="800" alt="" loading="lazy" decoding="async">'
HI = 'Hi Abdullah, I saw your website. My company is '

h, pr, st = c['hero'], c['proof'], c['start']


def chapter(sid, shape, ground, body, extra=''):
    return f'<section class="ch g-{ground}" id="{sid}" data-s="{shape}" data-g="{ground}"><div class="pin">{extra}{flat(shape)}<div class="say">{body}</div></div></section>'


hero = chapter('top', 'face', 'pis', f'''<h1>{' '.join(f'<span class="ln" style="--i:{n}">{e(x)}</span>' for n, x in enumerate(h['h1']))}</h1>
<p class="lead">{e(h['sub'])}</p><div class="go"><a class="btn" href="{wa(HI)}">{e(c['cta'])}</a><a class="tl" href="#start">{e(h['cta2'])}</a></div>''',
    '<div class="tags" aria-hidden="true">' + ''.join(f'<span class="tg t{n}">{e(t)}</span>' for n, t in zip((0, 1, 2, 4), h['tags'])) + f'<span class="tg t3">{e(h["hint"])}</span></div>')

proof = chapter('proof', 'num', 'mist', f'''<h2>{st_(pr['h2'])}</h2><div class="nums" role="group" aria-label="Pick a number">''' +
    ''.join(f'<button type="button" class="nm" data-n="{e(x["n"])}" aria-pressed="{"true" if n == 0 else "false"}"><b>{e(x["n"])}</b><span>{e(x["t"])}</span></button>' for n, x in enumerate(pr['items'])) +
    f'''</div><p class="grp"><span class="soft">{e(pr['groups_intro'])}</span> {e(', '.join(pr['groups']))}.</p>''')

GROUND = dict(scale='but', net='bot', globe='sky', tree='pis')
SHAPE = dict(scale='city', net='net', globe='globe', tree='tree')


def service(s):
    return chapter(s['id'], SHAPE[s['id']], GROUND[s['id']], f'''<h2>{st_(s['h2'])}</h2><p class="lead">{e(s['p'])}</p><p class="time"><b>{e(s['name'])}.</b> {e(s['time'])}</p>
<div class="go"><button type="button" class="btn" data-open="d-{s['id']}">See what you get</button><a class="tl" href="{wa(s['wa'])}">Ask on WhatsApp</a></div>''')


def sheet(s):
    return f'''<dialog class="sheet" id="d-{s['id']}" aria-labelledby="t-{s['id']}"><div class="sh"><p class="xx"><button type="button" class="x" data-close>Close</button></p>
<h2 id="t-{s['id']}">{e(s['name'])}</h2><h3>Who this is for</h3><p>{e(s['who'])}</p><h3>What I do</h3><ul class="tick">{li(s['do'])}</ul><h3>What you get</h3><ul class="tick">{li(s['get'])}</ul>
<h3>Time and fee</h3><p>{e(s['time'])}</p><p class="soft">{e(c['models'])}</p><p class="shb"><a class="btn" href="{wa(s['wa'])}">Ask on WhatsApp</a></p></div></dialog>'''


start = chapter('start', 'heap', 'mist', f'''<h2 id="s-h">{e(st['h2'])}</h2><div class="ask"><p class="lead">{e(st['p'])}</p><div class="opts">''' +
    ''.join(f'<button type="button" class="op" data-k="{n}">{e(o["t"])}</button>' for n, o in enumerate(st['options'])) +
    f'''</div></div><div class="ans" hidden aria-live="polite"><p class="svc" id="a-name"></p><p class="lead" id="a-say"></p><div class="go"><a class="btn" id="a-wa" href="{wa(HI)}">Tell me on WhatsApp</a></div><div class="go"><button type="button" class="tl" id="a-more">See what you get</button><button type="button" class="tl" id="a-again">{e(st['again'])}</button></div></div>''')

w = c['work']
PRESS = '<p class="prs">' + ''.join(f'<a class="tl" href="{e(x["url"])}">{e(x["who"].split(",")[0])}</a>' for x in c['about']['press']) + '</p>'
ALT = dict(stage='Abdullah speaking with a microphone on stage', hall='Abdullah in front of a seated audience', beliefs='Abdullah explaining a slide', present='Abdullah presenting at a screen')
work = f'''<section class="sec" id="work"><div class="in"><h2>{wd(w['h2'])}</h2><p class="soft nt">{e(w['p'])}</p><div class="flow" id="flow" aria-roledescription="carousel" aria-label="{e(w['h2'])}"><div class="fl">''' + \
    ''.join(f'<figure class="fc" data-k="{n}"><img src="{x["img"]}.webp" width="1000" height="1000" alt="{ALT[x["img"]]}" loading="lazy" decoding="async" draggable="false"></figure>' for n, x in enumerate(w['items'])) + \
    '''</div></div><div class="cos" role="group" aria-label="Choose a company">''' + ''.join(f'<button type="button" data-k="{n}" aria-pressed="{"true" if n == 0 else "false"}">{e(x["short"])}</button>' for n, x in enumerate(w['items'])) + '''</div><div class="wts">''' + \
    ''.join(f'<article class="wt{" on" if n == 0 else ""}"><h3>{e(x["h3"])}</h3><p class="soft fd">{e(x["org"])}. {e(x["field"])}.</p><div class="two"><div><h4>What I did</h4><p>{e(x["did"])}</p></div><div><h4>What came out</h4><p>{e(x["out"])}</p>{PRESS if x["img"] == "present" else ""}</div></div></article>' for n, x in enumerate(w['items'])) + \
    f'''</div></div></section>'''

n_ = c['notes']
notes = f'''<section class="sec dark" id="notes"><div class="in"><div class="nh"><h2>{wd(n_['h2'])}</h2><p class="lead">{e(n_['p'])}</p></div>
<div class="nx"><div class="stagep"><div class="dev" id="dev"><div class="edge" aria-hidden="true">{'<i></i>' * 9}</div><div class="scr"><div class="who"><img src="mono.webp" width="76" height="76" alt="" loading="lazy" decoding="async"><b>Abdullah Al Alamin</b></div>
<div class="reel" id="reel">''' + ''.join(f'<img src="note-{x["id"]}.webp" width="720" height="900" alt="{e(x["poster"])} {e(x["sub"])}" loading="lazy" decoding="async" draggable="false" data-k="{n}">' for n, x in enumerate(n_['items'])) + \
    f'''</div><p class="cap" id="cap">{e(n_['items'][0]['sub'])}</p><div class="dots" aria-hidden="true">{'<i></i>' * len(n_['items'])}</div></div></div></div>
<div class="nr"><div class="pn"><button type="button" data-d="-1" aria-label="Previous note"></button><button type="button" data-d="1" aria-label="Next note"></button></div><div class="nts">''' + \
    ''.join(f'<article class="nt1{" on" if n == 0 else ""}"><h3>{e(x["poster"])}</h3><p>{e(x["caption"])}</p>' + (f'<a class="tl" href="{e(x["url"])}">Read it on LinkedIn</a>' if x.get('url') else '') + '</article>' for n, x in enumerate(n_['items'])) + \
    '''</div></div></div></div></section>'''

a = c['about']
row = lambda b, s, w='': f'<div class="job"><b>{e(b)}</b><span class="soft">{e(s)}</span>' + (f'<time class="soft">{e(w)}</time>' if w else '') + '</div>'
about = f'''<section class="sec" id="about"><div class="in"><h2 class="wide">{wd(a['h2'])}</h2>
<div class="film"><img src="film.webp" width="1280" height="720" alt="" loading="lazy" decoding="async"><button id="play" type="button"><span>{e(a['film'])}</span></button></div>
<div class="ab"><span class="ph"><img src="desk.webp" width="880" height="1100" alt="Abdullah at his desk with a laptop and coffee" loading="lazy" decoding="async">{COVER}</span>
<div class="rt"><div class="ps">{''.join(f'<p>{e(x)}</p>' for x in a['p'])}</div><div class="qa"><details><summary>{e(a['career_h3'])}</summary><div>{''.join(row(x['role'], x['org'], x['when']) for x in a['career'])}</div></details>
<details><summary>{e(a['study_h3'])}</summary><div>{''.join(row(x['what'], x['where']) for x in a['study'])}<p class="lang soft">{e(a['lang'])}</p></div></details></div></div></div></div></section>'''

s_, q = c['steps'], c['faq']
steps = f'''<section class="sec" id="how"><div class="in"><h2>{wd(s_['h2'])}</h2><ol class="steps">{''.join(f'<li><span class="cube" aria-hidden="true"><i>{n + 1}</i><i></i><i></i></span><h3>{e(x["h3"])}</h3><p>{e(x["p"])}</p></li>' for n, x in enumerate(s_['items']))}</ol>
<h3 class="hh">{e(q['h2'])}</h3><div class="qa">{''.join(f'<details><summary>{e(x["q"])}</summary><p>{e(x["a"])}</p></details>' for x in q['items'])}</div></div></section>'''

k = c['contact']
contact = f'''<section class="ch end g-pis" id="contact" data-s="bubble" data-g="pis"><div class="sky">{flat('bubble')}</div><div class="panel"><h2>{e(k['h2'])}</h2><p class="lead">{e(k['p'])}</p>
<form id="talk" action="mailto:{MAIL}" novalidate><div class="r2"><label>{e(k['name'])}<input type="text" id="f-name" autocomplete="name" maxlength="80"></label><label>{e(k['company'])}<input type="text" id="f-company" autocomplete="organization" maxlength="80"></label></div>
<label>{e(k['area'])}<select id="f-area">{''.join(f'<option>{e(x)}</option>' for x in k['areas'])}</select></label><label>{e(k['msg'])}<textarea id="f-msg" rows="3" maxlength="600" placeholder="{e(k['msg_hint'])}"></textarea></label>
<div class="go"><a class="btn" id="send" href="{wa(HI)}">{e(k['send'])}</a><a class="tl" id="mail" href="mailto:{MAIL}">{e(k['mail'])}</a></div><p class="soft">{e(k['note'])}</p></form>
<p class="dir"><a href="mailto:{MAIL}">{MAIL}</a><a href="tel:{TEL.replace(' ', '').replace('-', '')}">{TEL}</a></p>
<footer><b>Abdullah Al Alamin</b><span class="soft">{e(c['foot'])}</span><span class="so">{''.join(f'<a href="{u}">{t}</a>' for t, u in LINKS)}</span></footer></div></section>'''

nav = ''.join(f'<a href="{e(x["h"])}">{e(x["t"])}</a>' for x in c['nav'])
bar = f'''<header class="bar"><a class="me" href="#top">Abdullah Al Alamin</a><nav aria-label="Main">{nav}</nav><a class="btn bk" href="{wa(HI)}">WhatsApp</a><details id="menu"><summary>Menu</summary><div>{nav}<a href="#contact">Contact</a></div></details></header>'''

data = json.dumps({'wa': WA, 'mail': MAIL, 'start': [dict(o, name=next(s['name'] for s in c['services'] if s['id'] == o['to'])) for o in st['options']],
                   'ask': st['h2'], 'cap': [x['sub'] for x in n_['items']]}).replace('</', '<\\/')
css = re.sub(r'\n+', '\n', open(R + 'src/style.css', encoding='utf-8').read())
icon = "data:image/svg+xml," + urllib.parse.quote('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><path fill="#0c3a2d" d="M0 0h8v8H0z"/><path fill="#dde8c4" d="M3 1h2v2H3zM1 4h2v3H1zM5 4h2v3H5zM3 4h2v1H3z"/><path fill="#f2b134" d="M3 1h2v1H3z"/></svg>')
m = c['meta']
out = f'''<!DOCTYPE html>
<html lang="en" class="flat"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{e(m['title'])}</title><meta name="description" content="{e(m['description'])}">
<link rel="canonical" href="{SITE}/"><meta property="og:type" content="website"><meta property="og:url" content="{SITE}/"><meta property="og:title" content="{e(m['title'])}"><meta property="og:description" content="{e(m['description'])}"><meta property="og:image" content="{SITE}/share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#dde8c4"><link rel="icon" href="{icon}"><link rel="preload" href="mona.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="face.webp" as="image">
<style>{css}</style><script>try{{if(document.createElement('canvas').getContext('webgl2'))document.documentElement.classList.remove('flat')}}catch(e){{}}</script></head><body>
{bar}<canvas id="world" role="img" aria-label="A sculpture made of blocks that changes shape as you scroll: a portrait of Abdullah, a number, a city, a network, a globe, a tree, a heap and a speech bubble."></canvas>
<main><div id="trip">{hero}
{proof}
{start}
{''.join(service(s) for s in c['services'])}</div>
<div class="calm">{work}
{notes}
{about}
{steps}</div>
{contact}</main>
{''.join(sheet(s) for s in c['services'])}
<script type="application/json" id="data">{data}</script><script src="world.js" defer></script><script src="page.js" defer></script></body></html>'''


def main():
    shutil.rmtree(D, ignore_errors=True)
    shutil.copytree(R + 'public', D)
    open(D + 'index.html', 'w', encoding='utf-8').write(out)
    shutil.copy(R + 'src/page.js', D)
    shutil.copy(R + 'src/world.min.js', D + 'world.js')
    print('Built dist/index.html,', len(out), 'characters')


if __name__ == '__main__':
    main()
