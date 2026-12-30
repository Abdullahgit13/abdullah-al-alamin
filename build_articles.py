"""Builds the Articles pages: dist/articles/index.html and one page per article. Words: src/articles.json. Called by build.py."""
import html, json, os, re, urllib.parse

R = os.path.dirname(os.path.abspath(__file__)) + '/'
e = lambda s: html.escape(str(s), quote=True).replace('&#x27;', "'")
# one colour family per subject: panel, words on it, the small lit block
TONE = {'Sports': 'mar', 'Life': 'sky', 'Family': 'but', 'Friends and teachers': 'pis', 'Corporate life': 'bot', 'Business and the world': 'leaf', 'AI and the future': 'bot', 'Brand and growth': 'mar', 'Learning': 'sky', 'Travel': 'leaf', 'Amar Tong': 'mar'}
MONTH = 'January February March April May June July August September October November December'.split()
words = lambda a: sum(len(next(iter(b.values())).split()) if not isinstance(next(iter(b.values())), list) else sum(len(x.split()) for x in b['l']) for b in a['body'])
mins = lambda a: max(2, round(words(a) / 210))
when = lambda a: f"{MONTH[int(a['date'][5:7]) - 1]} {a['date'][:4]}" if a.get('date') else ''
slug = lambda s: re.sub(r'[^a-z]+', '-', s.lower()).strip('-')


def steps_edge(seed, n=26):
    """The stair of blocks between photo and panel, the same block idea as the 3D world."""
    import random
    r = random.Random(seed)
    hs = [r.choice((0, 0, 1, 1, 2, 3)) for _ in range(n)]
    cells = ''.join(f'<path d="M{i} {4 - h}h1.02v{h + .1}h-1.02z"/>' for i, h in enumerate(hs) if h)
    k = r.randrange(3, n - 3)
    return f'<svg class="edge2" viewBox="0 0 {n} 4" preserveAspectRatio="none" aria-hidden="true"><g fill="currentColor">{cells}</g><path class="lit" d="M{k} {max(0, 3 - hs[k])}h1.02v1.02h-1.02z"/></svg>'


def art(a, up, eager=False):
    """The picture of a cover. An article without a photo gets a drawn one."""
    if a['img']:
        return f'<img src="{up}a-{a["id"]}.webp" width="960" height="720" alt="{e(a["alt"])}" {"fetchpriority=high" if eager else "loading=lazy"} decoding="async">'
    import random
    r = random.Random(7)
    dark = ''.join(f'<path fill="{r.choice(("#0f4636", "#124e3c", "#0d4032", "#165742"))}" d="M{x} {y}h7.6v7.6h-7.6z"/>' for y in range(0, 72, 8) for x in range(0, 96, 8) if (x, y) != (56, 32))
    return f'<svg viewBox="0 0 96 72" role="img" aria-label="Rows of dark blocks with one block lit" preserveAspectRatio="xMidYMid slice"><path fill="#0a3327" d="M0 0h96v72H0z"/>{dark}<path fill="#f2b134" opacity=".16" d="M48 24h23.6v23.6H48z"/><path fill="#f2b134" d="M56 32h7.6v7.6h-7.6z"/></svg>'


def card(a, up, h='h3', cls='', eager=False):
    return f'''<article class="cd t-{TONE.get(a['cat'], 'bot')} {cls}" data-c="{slug(a['cat'])}"><a href="{up}articles/{a['id']}.html"><span class="ci">{art(a, up, eager)}{steps_edge(a['id'])}</span><span class="ct"><span class="cg">{e(a['cat'])}</span><{h}>{e(a['title'])}</{h}><span class="cs">{e(a['tag'])}</span></span></a></article>'''


def body(a):
    o = ''
    for n, b in enumerate(a['body']):
        k, v = next(iter(b.items()))
        o += {'h': lambda: f'<h2>{e(v)}</h2>', 'p': lambda: f'<p{" class=first" if n == 0 else ""}>{e(v)}</p>', 'q': lambda: f'<blockquote>{e(v)}</blockquote>', 'l': lambda: '<ul class="tick">' + ''.join(f'<li>{e(x)}</li>' for x in v) + '</ul>'}[k]()
    if a.get('sources'):
        o += '<p class="srcs"><b>Sources</b> ' + ' '.join(f'<a href="{e(s["url"])}">{e(s["name"])}</a>' for s in a['sources']) + '</p>'
    return o


def share(a, url):
    q = urllib.parse.quote
    x = a['share']['x']
    L = [('Facebook', f'https://www.facebook.com/sharer/sharer.php?u={q(url, "")}'), ('LinkedIn', f'https://www.linkedin.com/sharing/share-offsite/?url={q(url, "")}'),
         ('X', f'https://x.com/intent/post?url={q(url, "")}&text={q(x)}'), ('WhatsApp', f'https://wa.me/?text={q(a["title"] + " " + url, "")}')]
    return f'''<div class="shr" data-url="{e(url)}" data-t="{e(a['title'])}"><b>Share this</b><button type="button" class="nat" hidden>Share</button>{''.join(f'<a href="{e(u)}" target="_blank" rel="noopener">{t}</a>' for t, u in L)}<button type="button" class="cp">Copy link</button></div>'''


def build(ctx):
    A = json.load(open(R + 'src/articles.json', encoding='utf-8'))
    D, SITE, css = ctx['D'], ctx['SITE'], ctx['css'] + re.sub(r'\n+', '\n', open(R + 'src/articles.css', encoding='utf-8').read())
    css = css.replace('url(mona.woff2)', 'url(../mona.woff2)')
    os.makedirs(D + 'articles', exist_ok=True)

    def page(path, title, desc, image, main, kind='website', extra='', cls=''):
        url = f'{SITE}/articles/{path}'
        return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{e(title)} | Abdullah Al Alamin</title><meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}"><meta property="og:type" content="{kind}"><meta property="og:url" content="{url}"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:image" content="{SITE}/{image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:site" content="@alamin_alamin13">
<meta name="theme-color" content="#ffffff"><link rel="icon" href="{ctx['icon']}"><link rel="preload" href="../mona.woff2" as="font" type="font/woff2" crossorigin>{extra}
<style>{css}</style></head><body class="ar {cls}">{ctx['bar']('../')}<main>{main}</main>{ctx['foot']('../')}<script src="../articles.js" defer></script></body></html>'''

    cats = list(dict.fromkeys(a['cat'] for a in A))
    lead = A[:5]
    index = f'''<section class="ah"><div class="in"><h1>Articles</h1><p class="lead">What I learn at work, on the field, on the road and at home. Written the way I talk.</p></div>
<div class="cf" id="cf" aria-roledescription="carousel" aria-label="Featured articles">{''.join(card(a, '../', 'h2', 'f', n < 1) for n, a in enumerate(lead))}</div></section>
<section class="al"><div class="in"><div class="fz" role="group" aria-label="Choose a subject"><button type="button" data-c="" aria-pressed="true">All {len(A)}</button>{''.join(f'<button type="button" data-c="{slug(k)}" aria-pressed="false">{e(k)}</button>' for k in cats)}</div>
<div class="gd" id="gd">{''.join(card(a, '../', 'h2') for a in A)}</div><p class="mr"><button type="button" class="btn" id="mr" hidden>Show more articles</button></p></div></section>'''
    open(D + 'articles/index.html', 'w', encoding='utf-8').write(page('', 'Articles', 'Notes from Abdullah Al Alamin on business, brand, AI, sports, family and life, written from Dhaka in plain words.', 'share-articles.jpg', index, cls='ix'))
    for n, a in enumerate(A):
        url = f"{SITE}/articles/{a['id']}.html"
        more = [b for b in A if b is not a and b['cat'] == a['cat']][:1]
        more += [b for b in A[n + 1:] + A[:n] if b not in more and b is not a][:3 - len(more)]
        meta = ', '.join(x for x in (when(a), f'{mins(a)} minute read') if x)
        cta = lambda a: '' if a['cat'] == 'Family' else f"""<a class="btn" href="{ctx['wa'](f'Hello Abdullah, I read your article "{a["title"]}". ')}">Talk to me about this</a>"""
        ld = json.dumps({'@context': 'https://schema.org', '@type': 'Article', 'headline': a['title'], 'description': a['desc'], 'image': f"{SITE}/share-{a['id']}.jpg", 'author': {'@type': 'Person', 'name': 'Abdullah Al Alamin', 'url': SITE + '/'}, 'mainEntityOfPage': url, **({'datePublished': a['date']} if a.get('date') else {})}).replace('</', '<\\/')
        main = f'''<article class="rd t-{TONE.get(a['cat'], 'bot')}"><header><div class="rh"><a class="cg" href="./#{slug(a['cat'])}">{e(a['cat'])}</a><h1>{e(a['title'])}</h1><p class="lead">{e(a['tag'])}</p><p class="by"><img src="../mono.webp" width="76" height="76" alt="" decoding="async"><span><b>Abdullah Al Alamin</b><span>{e(meta)}</span></span></p></div><div class="rp"><span class="ci">{art(a, '../', True)}{steps_edge(a['id'])}</span></div></header>
<div class="tx">{share(a, url)}{body(a)}<div class="sg">{ctx['SIGN']}</div>{share(a, url)}<p class="go">{cta(a)}<a class="tl" href="./">All articles</a></p></div></article>
<section class="mo"><div class="in"><h2>Read next</h2><div class="gd">{''.join(card(b, '../') for b in more)}</div></div></section>'''
        open(D + f"articles/{a['id']}.html", 'w', encoding='utf-8').write(page(a['id'] + '.html', a['title'], a['desc'], f"share-{a['id']}.jpg", main, 'article', f'<script type="application/ld+json">{ld}</script>'))
    return A
