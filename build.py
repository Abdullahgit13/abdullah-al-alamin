"""Builds the site into dist/. Run: python build.py

Words live in src/copy.json, look in src/style.css, behaviour in src/page.js,
the 3D portrait in src/hero.js, photos and film in public/."""
import json,html,re,os,shutil
R=os.path.dirname(os.path.abspath(__file__))+'/';D=R+'dist/'
c=json.load(open(R+'src/copy.json',encoding='utf-8'));e=lambda s:html.escape(s,quote=True).replace('&#x27;',"'")
css=re.sub(r'\n+','\n',open(R+'src/style.css',encoding='utf-8').read())
WAH='https://wa.me/8801680304788?text=Hi%20Abdullah%2C%20I%20saw%20your%20website%20and%20I%20would%20like%20to%20book%20a%20call.%20My%20company%20is%20'
P=lambda L:''.join(f'<p>{e(x)}</p>' for x in L);LI=lambda L,k='tick':f'<ul class="{k}">'+''.join(f'<li>{e(x)}</li>' for x in L)+'</ul>'
h,a,w,o,s,f,i,ab,q,b=(c[k] for k in('hero','angles','work','offers','sheet','film','ideas','about','faq','book'))
nav=list(zip(['#work','#services','#sheet','#about'],c['nav']));links=''.join(f'<a href="{u}">{e(t)}</a>' for u,t in nav)
WD=lambda s:' '.join(f'<span class="wd" style="--i:{n}">{e(x)}</span>' for n,x in enumerate(s.split()))
SL='<span class="cv" aria-hidden="true">'+''.join(f'<i style="--i:{n}"></i>' for n in range(7))+'</span>'
PH=lambda im:f'<span class="ph">{im}{SL}</span>'
def case(n,x):
    im=f'<img src="{x["img"]}.webp" width="1000" height="750" alt="{ALT[x["img"]]}" loading="lazy" decoding="async" style="object-position:{POS[x["img"]]}">'
    ch=f'<p class="ch">{e(x["change"])}</p>' if x['change'] else ''
    pr=f'<p>{e(x["problem"])}</p>'
    return f'<article class="case{" lead1" if n==0 else ""}"><div class="tx"><h3>{e(x["h3"])}</h3><p class="soft">{e(x["org"])}</p>{ch}{pr if n==0 else ""}</div>{PH(im)}<details class="fold" open><summary>{"What I did" if n==0 else "The full story"}</summary>{"" if n==0 else pr}<p>{e(x["did"])}</p></details></article>'
A0=a['items'][0];ALT=dict(stage='Abdullah speaking with a microphone on stage',beliefs='Abdullah explaining a slide',present='Abdullah presenting at a screen',hall='Abdullah in front of a seated audience');POS=dict(stage='72% 20%',beliefs='74% 20%',present='38% 20%',hall='34% 20%')
data=json.dumps(dict(angles=a['items'],sheet=dict(fields=[dict(id=x['id'],short=x['short']) for x in s['fields']],sentence=s['result']['sentence'],empty=s['empty'],eg={x['id']:x['hint'].replace('Example: ','') for x in s['fields']},wait=s['wait'])),ensure_ascii=False).replace('<','\\u003c')
out=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>{e(c['meta']['title'])}</title>
<meta name="claude:search" content="Portfolio and consultancy website for Abdullah Al Alamin, a brand and communication consultant in Dhaka. A 3D sculpture of floating blocks lines up into his portrait from one angle. Visitors turn a billboard to compare four brand positions, read his work and services, write a free one-page brand sheet and book a call on WhatsApp. Pistachio, bottle green and white, light on phones.">
<meta name="description" content="{e(c['meta']['description'])}">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#dde8c4">
<link rel="preload" href="mona.woff2" as="font" type="font/woff2" crossorigin>
<style>
{css}</style><noscript><style>#poster,canvas,.turn{{display:none!important}}.art .fr{{background:url(hero-still.webp) center/contain no-repeat}}#angles{{display:none!important}}</style></noscript></head><body>
<header class="bar"><div class="in"><a class="me" href="#top">Abdullah Al Alamin</a><nav aria-label="Main">{links}</nav><a class="btn" href="#book">{e(h['cta'])}</a><details id="menu"><summary>Menu</summary><div>{links}<a href="#book">{e(h['cta'])}</a></div></details></div></header>
<main id="top">
<section class="hero"><div class="in"><div class="say"><h1>{WD(h['h1'])}</h1><p class="lead">{e(h['sub'])}</p><div class="go"><a class="btn" href="{WAH}">{e(h['wa'])}</a><a class="tl" href="#sheet">{e(h['cta2'])}</a></div></div>
<div class="art"><div class="fr"><picture><source srcset="hero-still.webp" media="(prefers-reduced-motion: reduce)"><img id="poster" src="hero-poster.webp" alt="" fetchpriority="high"></picture><canvas id="sculpture" role="img" aria-label="{e(h['alt'])}"></canvas></div><label class="turn"><span>{e(h['hint'])}</span><input type="range" id="angle" min="-100" max="100" step="5" value="0"></label></div></div></section>

<section class="sec" id="idea"><div class="in"><h2>{WD(a['h2'])}</h2><p class="lead">{e(a['intro'])}</p>
<div class="sign"><div class="pick" id="angles" role="radiogroup" aria-label="Choose an angle">{''.join(f'<label><input type="radio" name="angle" value="{n}"{" checked" if n==0 else ""}><span>{e(x["tab"])}</span></label>' for n,x in enumerate(a['items']))}</div>
<div class="board"><div class="face" aria-hidden="true"><b class="st0">{e(A0["sign"])}</b></div><div class="legs"></div><p class="sr" id="signtxt" aria-live="polite">{e(A0['sign'])}</p></div>
<dl class="read"><div><dt>Who stops to read</dt><dd id="who">{e(A0['who'])}</dd></div><div><dt>What they compare you with</dt><dd id="vs">{e(A0['versus'])}</dd></div><div><dt>What the sales talk becomes</dt><dd id="talk">{e(A0['talk'])}</dd></div></dl></div>
<p class="close">{e(a['close'])}</p></div></section>

<section class="sec" id="work"><div class="in"><h2>{WD(w['h2'])}</h2><p class="soft nt">{e(w['note'])}</p>
{''.join(case(n,x) for n,x in enumerate(w['items']))}</div></section>

<section class="sec" id="services"><div class="in"><h2>{WD(o['h2'])}</h2><p class="lead">{e(o['intro'])}</p>
<div class="main"><div class="wide"><h3>{e(o['main']['name'])}</h3><p>{e(o['main']['promise'])}</p></div><div><h4>What you get</h4>{LI(o['main']['get'])}</div><div><h4 class="dk">What I need from you</h4><details class="fold" open><summary>What I need from you</summary>{LI(o['main']['need'])}</details></div><div class="wide"><p>{e(o['main']['end'])}</p><p style="font-size:17px">{e(o['price'])}</p><div class="go"><a class="btn" href="#book" data-need="{e(o['main']['name'])}">{e(h['cta'])}</a></div></div></div>
<div class="oth">{''.join(f'<div><h3>{e(x["name"])}</h3><p>{e(x["for"])}</p><details class="fold" open><summary>How it works</summary><p class="soft">{e(x["what"])}</p></details><a class="tl" href="#book" data-need="{e(x["name"])}">Ask about this</a></div>' for x in o['others'])}</div>
<div class="not"><h3>{e(o['notfor']['h3'])}</h3>{LI(o['notfor']['items'],'tick no')}</div></div></section>

<section class="dark" id="sheet"><div class="in"><h2>{WD(s['h2'])}</h2><p class="lead">{e(s['intro'])}</p>
<div class="tool"><form id="sheetform" autocomplete="off">{''.join(f'<label for="s-{x["id"]}">{e(x["q"])}<small>{e(x["hint"])}</small><input type="text" id="s-{x["id"]}" maxlength="90"{'' if x["id"]=="company" else ' autocapitalize="off"'}></label>' for x in s['fields'])}</form>
<div class="pap"><h3>{e(s['result']['title'])}</h3><p class="st" id="line"></p><div class="done" hidden><div class="tests">{''.join(f'<label><input type="checkbox" id="t{n}">{e(x)}</label>' for n,x in enumerate(s['result']['test']))}</div><div class="acts"><a class="btn" id="sendsheet" href="https://wa.me/8801680304788">{e(s['send'])}</a><button class="btn two" id="copysheet" type="button">{e(s['copy'])}</button></div><p class="ok" id="copied" role="status" hidden></p><p class="soft">{e(s['sendnote'])}</p></div><p class="soft" id="wait">{e(s['wait'])}</p></div></div></div></section>

<section class="sec" id="ideas"><div class="in"><h2>{WD(i['h2'])}</h2><p class="lead">{e(f['line'])}</p><div class="film"><img src="film.webp" width="1280" height="720" alt="" loading="lazy" decoding="async"><button id="play" type="button"><span>Play with sound</span></button></div><div class="bel">{''.join(f'<details open><summary><h3>{e(x["h3"])}</h3></summary><p>{e(x["p"])}</p></details>' for x in i['beliefs'])}</div><div class="lk">{''.join(f'<a href="{e(x["url"])}"><b>{e(x["title"])}</b><span class="soft">{e(x["where"])}</span></a>' for x in i['links'])}</div></div></section>
<script>if(innerWidth<=860)document.querySelectorAll('.fold,.bel details').forEach(d=>d.open=false)</script>
<section class="sec" id="about"><div class="in"><h2>{WD(ab['h2'])}</h2><div class="ab">{PH('<img src="mono.webp" width="760" height="760" alt="Black and white portrait of Abdullah in a checked blazer" loading="lazy" decoding="async">')}<div style="display:grid;gap:36px"><div class="ps">{P(ab['p'])}</div><div><h3 style="padding-bottom:14px">{e(ab['career_h3'])}</h3>{''.join(f'<div class="job"><b>{e(x["role"])}</b><span class="soft">{e(x["org"])}</span><time class="soft">{e(x["when"])}</time></div>' for x in ab['career'])}</div><div><h3 style="padding-bottom:14px">{e(ab['study_h3'])}</h3>{''.join(f'<div class="job st1"><b>{e(x[0])}</b><span class="soft">{e(x[1])}</span></div>' for x in ab['study'])}</div><div><h3 style="padding-bottom:8px">Languages</h3><p class="soft">{e(ab['facts'][0]['v'])}</p></div></div></div></div></section>

<section class="sec" id="faq"><div class="in"><h2>{WD(q['h2'])}</h2><div class="qa">{''.join(f'<details><summary>{e(x["q"])}</summary><p>{e(x["a"])}</p></details>' for x in q['items'])}</div></div></section>

<section class="book" id="book"><div class="in"><div><h2>{WD(b['h2'])}</h2><p class="lead">{e(b['intro'])}</p></div>
<div class="ct"><p>{e(b['other'])}</p><a href="mailto:abdullah.alamin13@gmail.com">abdullah.alamin13@gmail.com</a><a href="tel:+8801680304788">+880 1680-304788</a></div>
<form id="bookform"><fieldset><legend>What do you need?</legend><div class="pick">{''.join(f'<label><input type="radio" name="need" value="{e(x)}"><span>{e(x)}</span></label>' for x in b['needs'])}</div></fieldset><fieldset><legend>When suits you?</legend><div class="pick">{''.join(f'<label><input type="radio" name="when" value="{x}"><span>{x}</span></label>' for x in('Weekday','Weekend','You suggest a time'))}</div></fieldset><p><label class="f" for="nm">Your name and company</label><input type="text" id="nm" autocomplete="name"></p><p><label class="f" for="msg">What is stuck?</label><textarea id="msg" maxlength="600"></textarea></p><a class="btn" id="send" href="https://wa.me/8801680304788">{e(b['send'])}</a><p class="soft">{e(b['after'])}</p></form></div></section>
</main><footer><div class="in"><b>Abdullah Al Alamin</b><a href="https://www.linkedin.com/in/abdullah13">LinkedIn</a><a href="https://www.facebook.com/abdullah.alamin58">Facebook</a><a href="https://www.instagram.com/abdullah_al_alamin">Instagram</a></div></footer>
<div class="dock"><a class="btn" href="{WAH}">{e(h['wa'])}</a></div>
<script type="application/json" id="data">{data}</script><script src="page.js" defer></script><script src="hero.js" defer></script></body></html>'''
def main():
    shutil.rmtree(D, ignore_errors=True)
    shutil.copytree(R + 'public', D)
    open(D + 'index.html', 'w', encoding='utf-8').write(out)
    shutil.copy(R + 'src/page.js', D)
    # the portrait is cut into the blocks listed in src/blocks.json
    rows = [','.join(map(str, b)) for b in json.load(open(R + 'src/blocks.json'))]
    body = ',\n'.join(','.join(rows[i:i + 6]) for i in range(0, len(rows), 6))
    js = open(R + 'src/hero.js', encoding='utf-8').read()
    open(D + 'hero.js', 'w', encoding='utf-8').write(js.replace('__T__', '\n' + body).replace('__N__', str(len(rows))))
    open(D + '.nojekyll', 'w').close()
    print('Built dist/index.html,', len(out), 'characters')


if __name__ == '__main__':
    main()
