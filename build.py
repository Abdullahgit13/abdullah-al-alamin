"""Builds the site into dist/. Run: python build.py

Words: src/content.json. Look: src/style.css. Behaviour: src/page.js.
3D blocks: src/world.js, shipped as src/world.min.js (sh tools/world_min.sh after a change). Photos, creatives, film, font: public/.
"""
import html, json, os, re, shutil, urllib.parse

import build_articles as art

R = os.path.dirname(os.path.abspath(__file__)) + '/'
D = R + 'dist/'
SITE = os.environ.get('SITE_URL', 'https://abdullah-al-alamin.vercel.app').rstrip('/')
WA, MAIL, TEL = '8801680304788', 'abdullah.alamin13@gmail.com', '+880 1680-304788'
LINKS = [('LinkedIn', 'https://www.linkedin.com/in/abdullah13'), ('Facebook', 'https://www.facebook.com/abdullah.alamin58'),
         ('Instagram', 'https://www.instagram.com/abdullah_al_alamin'), ('X', 'https://x.com/alamin_alamin13')]
SIGN = open(R + 'src/sign.svg', encoding='utf-8').read().replace('<svg ', '<svg class="sig" aria-hidden="true" ', 1)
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


lines = lambda L, k: f'<span class="{k}">' + ' '.join(f'<span class="ln" style="--i:{n}">{e(x)}</span>' for n, x in enumerate(L)) + '</span>'
hero = chapter('top', 'face', 'pis', f'''<h1>{lines(h['h1'], 'ha')} {lines(h['h1b'], 'hb')}</h1>
<p class="lead">{e(h['sub'])}</p><div class="go"><a class="btn" href="{wa(HI)}">{e(c['cta'])}</a><a class="tl" href="#start">{e(h['cta2'])}</a></div>''',
    '<div class="tags" aria-hidden="true">' + ''.join(f'<span class="tg t{n}">{e(t)}</span>' for n, t in zip((0, 1, 2, 4), h['tags'])) + f'<span class="tg t3">{e(h["hint"])}</span></div>')

proof = chapter('proof', 'num', 'mist', f'''<h2>{st_(pr['h2'])}</h2><div class="nums" role="group" aria-label="Pick a number">''' +
    ''.join(f'<button type="button" class="nm" data-n="{e(x["n"])}" aria-pressed="{"true" if n == 0 else "false"}"><b>{e(x["n"])}</b><span>{e(x["t"])}</span></button>' for n, x in enumerate(pr['items'])) +
    f'''</div><p class="grp"><span class="soft">{e(pr['groups_intro'])}</span> <span class="all">{e(', '.join(pr['groups']))}.</span><b class="ty" id="ty" aria-hidden="true"></b></p>''')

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
    f'''</div><a class="tl" href="{wa(st['cta_wa'])}">{e(st['cta'])}</a></div><div class="ans" hidden aria-live="polite"><p class="svc" id="a-name"></p><p class="lead" id="a-say"></p><div class="go"><a class="btn" id="a-wa" href="{wa(HI)}">Tell me on WhatsApp</a></div><div class="go"><button type="button" class="tl" id="a-more">See what you get</button><button type="button" class="tl" id="a-again">{e(st['again'])}</button></div></div>''')

w = c['work']
PRESS = '<p class="prs">' + ''.join(f'<a class="tl" href="{e(x["url"])}">{e(x["who"].split(",")[0])}</a>' for x in c['about']['press']) + '</p>'
part = lambda t, s, x='': f'<div><h4>{t}</h4><p>{e(s)}</p>{x}</div>' if s else ''


def story(n, x):
    src = f'<a class="tl src" href="{e(x["source"]["url"])}">{e(x["source"]["name"])}</a>' if x.get('source', {}).get('url') else ''
    parts = part('What I did', x['did']) + part('What came out', x['out'], PRESS if x['id'] == 'bengal' else '') + part('The company', x['company'], src)
    return f'<article class="wt{" on" if n == 0 else ""}"><h3>{e(x["h3"])}</h3><p class="soft fd">{e(x["org"])}. {e(x["field"])}.{" " + e(x["when"]) + "." if x["when"] else ""}</p><div class="two n{parts.count("<h4>")}">{parts}</div></article>'


work = f'''<section class="sec" id="work"><div class="in"><h2>{wd(w['h2'])}</h2><p class="soft nt">{e(w['p'])}</p><div class="flow" id="flow" tabindex="0" role="group" aria-roledescription="carousel" aria-label="Photos of Abdullah"><div class="fl">''' + \
    ''.join(f'<figure class="fc" data-k="{n}"><img src="p-{i}.webp" width="720" height="720" alt="{e(t)}" loading="lazy" decoding="async" draggable="false">{f"<figcaption>{e(s)}</figcaption>" if s else ""}</figure>' for n, (i, t, s) in enumerate(w['photos'])) + \
    '''</div></div><div class="cos" role="group" aria-label="Choose a company">''' + ''.join(f'<button type="button" data-k="{n}" aria-pressed="{"true" if n == 0 else "false"}">{e(x["short"])}</button>' for n, x in enumerate(w['items'])) + \
    '''</div><div class="wts">''' + ''.join(story(n, x) for n, x in enumerate(w['items'])) + '</div></div></section>'

n_ = c['notes']
notes = f'''<section class="sec dark" id="notes"><div class="in"><div class="nh"><h2>{wd(n_['h2'])}</h2><p class="lead">{e(n_['p'])}</p></div>
<div class="nx"><div class="stagep"><div class="dev" id="dev"><div class="edge" aria-hidden="true">{'<i></i>' * 9}</div><div class="scr"><div class="who"><img src="mono.webp" width="76" height="76" alt="" loading="lazy" decoding="async"><b>Abdullah Al Alamin</b></div>
<div class="reel" id="reel">''' + ''.join(f'<img src="note-{x["id"]}.webp" width="720" height="900" alt="{e(x["poster"])} {e(x["sub"])}" loading="lazy" decoding="async" draggable="false" data-k="{n}">' for n, x in enumerate(n_['items'])) + \
    f'''</div><p class="cap" id="cap">{e(n_['items'][0]['sub'])}</p><div class="dots" aria-hidden="true">{'<i></i>' * len(n_['items'])}</div></div></div></div>
<div class="nr"><div class="pn"><button type="button" data-d="-1" aria-label="Previous note"></button><button type="button" class="pz" id="pz" aria-label="Pause the notes"></button><button type="button" data-d="1" aria-label="Next note"></button></div><div class="nts">''' + \
    ''.join(f'<article class="nt1{" on" if n == 0 else ""}"><h3>{e(x["poster"])}</h3><p>{e(x["caption"])}</p>' + (f'<a class="tl" href="{e(x["url"])}">Read the article</a>' if x.get('url') else '') + '</article>' for n, x in enumerate(n_['items'])) + \
    '''</div></div></div></div></section>'''

a = c['about']
row = lambda b, s, w='': f'<div class="job"><b>{e(b)}</b><span class="soft">{e(s)}</span>' + (f'<time class="soft">{e(w)}</time>' if w else '') + '</div>'
about = f'''<section class="sec" id="about"><div class="in"><h2 class="wide">{wd(a['h2'])}</h2>
<div class="film" id="film"><picture><source media="(max-width:640px)" srcset="film-tall.webp" width="720" height="1280"><img src="film.webp" width="1280" height="720" alt="Short film: Abdullah in the field, on stage, with teams and with guests from abroad" loading="lazy" decoding="async"></picture><button id="snd" type="button"><span>Sound on</span></button></div>
<div class="ab"><span class="ph"><img src="desk.webp" width="880" height="1100" alt="Abdullah at his desk with a laptop and coffee" loading="lazy" decoding="async">{COVER}</span>
<div class="rt"><div class="ps">{''.join(f'<p>{e(x)}</p>' for x in a['p'])}</div><div class="qa"><details><summary>{e(a['career_h3'])}</summary><div>{''.join(row(x['role'], x['org'], x['when']) for x in a['career'])}</div></details>
<details><summary>{e(a['study_h3'])}</summary><div>{''.join(row(x['what'], x['where']) for x in a['study'])}<p class="lang soft">{e(a['lang'])}</p></div></details></div></div></div></div></section>'''

s_, q = c['steps'], c['faq']
steps = f'''<section class="sec" id="how"><div class="in"><h2>{wd(s_['h2'])}</h2><ol class="steps">{''.join(f'<li><span class="cube" aria-hidden="true"><i>{n + 1}</i><i></i><i></i></span><h3>{e(x["h3"])}</h3><p>{e(x["p"])}</p></li>' for n, x in enumerate(s_['items']))}</ol>
<h3 class="hh">{e(q['h2'])}</h3><div class="qa">{''.join(f'<details><summary>{e(x["q"])}</summary><p>{e(x["a"])}</p></details>' for x in q['items'])}</div></div></section>'''

k = c['contact']
contact = f'''<section class="ch end g-pis" id="contact" data-s="sign" data-g="pis"><div class="sky">{flat('sign')}</div><div class="panel"><h2>{e(k['h2'])}</h2><p class="lead">{e(k['p'])}</p>
<form id="talk" action="mailto:{MAIL}" novalidate><div class="r2"><label>{e(k['name'])}<input type="text" id="f-name" autocomplete="name" maxlength="80"></label><label>{e(k['company'])}<input type="text" id="f-company" autocomplete="organization" maxlength="80"></label></div>
<label>{e(k['area'])}<select id="f-area">{''.join(f'<option>{e(x)}</option>' for x in k['areas'])}</select></label><label>{e(k['msg'])}<textarea id="f-msg" rows="3" maxlength="600" placeholder="{e(k['msg_hint'])}"></textarea></label>
<div class="go"><a class="btn" id="send" href="{wa(HI)}">{e(k['send'])}</a><a class="tl" id="mail" href="mailto:{MAIL}">{e(k['mail'])}</a></div><p class="soft">{e(k['note'])}</p></form>
<p class="dir"><a href="mailto:{MAIL}">{MAIL}</a><a href="tel:{TEL.replace(' ', '').replace('-', '')}">{TEL}</a></p>
<footer><b>Abdullah Al Alamin</b><span class="soft">{e(c['foot'])}</span><span class="so">{''.join(f'<a href="{u}">{t}</a>' for t, u in LINKS)}</span></footer></div></section>'''

ld = json.dumps({'@context': 'https://schema.org', '@type': 'Person', 'name': 'Abdullah Al Alamin', 'jobTitle': 'Business growth consultant', 'url': SITE + '/', 'image': SITE + '/share.jpg', 'worksFor': {'@type': 'Organization', 'name': 'Astronode'}, 'address': {'@type': 'PostalAddress', 'addressLocality': 'Dhaka', 'addressCountry': 'BD'}, 'sameAs': [u for _, u in LINKS]})


def bar(up=''):
    link = lambda u: e(u) if not up else e(up + u if u.startswith('#') else up + u)
    nav = ''.join(f'<a href="{link(x["h"])}">{e(x["t"])}</a>' for x in c['nav'])
    return f'''<header class="bar"><a class="me" href="{up or '#top'}" aria-label="Abdullah Al Alamin, home">{SIGN}</a><nav aria-label="Main">{nav}</nav><a class="btn bk" href="{wa(HI)}">WhatsApp</a><details id="menu"><summary>Menu</summary><div>{nav}<a href="{up}#contact">Contact</a></div></details></header>'''


def foot(up=''):
    return f'''<footer class="ft"><div class="in"><a href="{up}" aria-label="Home">{SIGN}</a><span>{e(c['foot'])}</span><span class="so">{''.join(f'<a href="{u}">{t}</a>' for t, u in LINKS)}</span></div></footer>'''


A = json.load(open(R + 'src/articles.json', encoding='utf-8'))
PICK = [next(x for x in A if x['id'] == i) for i in c['articles']['pick']]
reads = f'''<section class="sec" id="articles"><div class="in"><div class="ath"><h2>{wd(c['articles']['h2'])}</h2><a class="btn" href="articles/">{e(c['articles']['all'])}</a></div><div class="gd">{''.join(art.card(x, '') for x in PICK)}</div></div></section>'''

data = json.dumps({'wa': WA, 'mail': MAIL, 'start': [dict(o, name=next(s['name'] for s in c['services'] if s['id'] == o['to'])) for o in st['options']],
                   'ask': st['h2'], 'cap': [x['sub'] for x in n_['items']], 'groups': pr['groups']}).replace('</', '<\\/')
css = re.sub(r'\n+', '\n', ''.join(open(R + f'src/{f}.css', encoding='utf-8').read() for f in ('style', 'card')))
icon = "data:image/svg+xml," + urllib.parse.quote('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><path fill="#0c3a2d" d="M0 0h8v8H0z"/><path fill="#dde8c4" d="M3 1h2v2H3zM1 4h2v3H1zM5 4h2v3H5zM3 4h2v1H3z"/><path fill="#f2b134" d="M3 1h2v1H3z"/></svg>')
m = c['meta']
out = f'''<!DOCTYPE html>
<html lang="en" class="flat"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{e(m['title'])}</title><meta name="description" content="{e(m['description'])}">
<link rel="canonical" href="{SITE}/"><meta property="og:type" content="website"><meta property="og:url" content="{SITE}/"><meta property="og:title" content="{e(m['title'])}"><meta property="og:description" content="{e(m['description'])}"><meta property="og:image" content="{SITE}/share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#dde8c4"><script type="application/ld+json">{ld}</script><link rel="icon" href="{icon}"><link rel="preload" href="mona.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="face.webp" as="image">
<style>{css}</style><script>try{{if(document.createElement('canvas').getContext('webgl2'))document.documentElement.classList.remove('flat')}}catch(e){{}}</script></head><body>
{bar()}<canvas id="world" role="img" aria-label="A sculpture made of blocks that changes shape as you scroll: a portrait of Abdullah, a number, a city, a network, a globe with flags, a tree, a heap and his signature."></canvas>
<main><div id="trip">{hero}
{proof}
{start}
{''.join(service(s) for s in c['services'])}</div>
<div class="calm">{work}
{notes}
{reads}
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
    shutil.copy(R + 'src/articles.js', D)
    art.build(dict(D=D, SITE=SITE, css=css, icon=icon, bar=bar, foot=foot, SIGN=SIGN, wa=wa))
    shutil.copy(R + 'src/world.min.js', D + 'world.js')
    pages = [SITE + '/', SITE + '/articles/'] + [f"{SITE}/articles/{x['id']}.html" for x in A]
    open(D + 'sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + ''.join(f'<url><loc>{u}</loc></url>' for u in pages) + '</urlset>')
    print('Built dist/index.html,', len(out), 'characters')


if __name__ == '__main__':
    main()
