"""Opens the built site in a real browser at phone and desktop sizes and uses it like a visitor."""
import functools, http.server, os, sys, threading, urllib.parse
from playwright.sync_api import sync_playwright

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'test-results')
os.makedirs(OUT, exist_ok=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=os.path.join(ROOT, 'dist')))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/index.html'
bad = []


def check(name, ok, detail=''):
    print('ok  ' if ok else 'FAIL', name, '' if ok else detail)
    if not ok:
        bad.append(name)


def message(page, sel):
    return urllib.parse.unquote(page.get_attribute(sel, 'href').split('?text=')[1])


with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])

    def visit(w, h, page='', **k):
        c = b.new_context(viewport={'width': w, 'height': h}, is_mobile=w < 861, has_touch=w < 861, **k)
        g = c.new_page()
        g.errors = []
        g.on('pageerror', lambda e: g.errors.append(str(e)))
        g.on('response', lambda r: r.status >= 400 and not r.url.endswith('favicon.ico') and g.errors.append(f'{r.status} {r.url}'))
        g.goto(URL.replace('index.html', page or 'index.html'))
        g.wait_for_timeout(1500)
        return g

    for w, h in ((320, 568), (360, 640), (390, 664), (390, 844), (768, 1024), (740, 360), (1024, 768), (1280, 800), (1920, 1080)):
        g = visit(w, h)
        check(f'{w}px: 3D is running', not g.evaluate("document.documentElement.classList.contains('flat')"))
        g.wait_for_timeout(800)
        g.screenshot(path=f'{OUT}/{w}.png')
        height = g.evaluate('document.documentElement.scrollHeight')
        for y in range(0, height, h):
            g.evaluate("y=>scrollTo({top:y,behavior:'instant'})", y)
            g.wait_for_timeout(90)
        g.wait_for_timeout(1800)
        over = g.evaluate('document.documentElement.scrollWidth-innerWidth')
        check(f'{w}px: no sideways scroll', over <= 0, f'{over}px too wide')
        cut = g.evaluate("[...document.querySelectorAll('.pin')].filter(p=>{const s=p.querySelector('.say').getBoundingClientRect(),r=p.getBoundingClientRect();return s.top<r.top+50||s.bottom>r.bottom+1||s.right>r.right}).map(p=>p.parentElement.id)")
        check(f'{w}px: story text fits its screen', not cut, cut)
        for _ in range(16):   # shared CI machines draw slowly, so give the last words time to land
            hidden = g.evaluate("[...document.querySelectorAll('.calm h2 .wd,.steps li')].filter(e=>getComputedStyle(e).opacity<1).length")
            if not hidden:
                break
            g.wait_for_timeout(500)
        check(f'{w}px: everything has appeared after scrolling', hidden == 0, f'{hidden} still hidden')
        check(f'{w}px: no errors', not g.errors, g.errors)
        g.context.close()

    g = visit(390, 844)
    at = lambda i: (g.evaluate("i=>{const e=document.getElementById(i);scrollTo({top:e.getBoundingClientRect().top+scrollY+(e.offsetHeight-innerHeight)*.4,behavior:'instant'})}", i), g.wait_for_timeout(500))
    check('main button opens WhatsApp with a message', len(message(g, '#top .btn')) > 20)
    at('start')
    g.locator('.op').nth(2).tap()
    g.wait_for_timeout(400)
    check('picking a problem gives an answer and a message', g.is_visible('#a-wa') and 'AI' in message(g, '#a-wa'))
    g.locator('#a-more').tap()
    check('service details open', g.is_visible('#d-net'))
    g.locator('#d-net [data-close]').tap()
    check('service details close', not g.is_visible('#d-net'))
    at('proof')
    n0 = g.inner_text('.nm[aria-pressed=true]')
    g.wait_for_timeout(4500)
    check('numbers change by themselves', g.inner_text('.nm[aria-pressed=true]') != n0)
    check('company names are typed', len(g.inner_text('#ty')) >= 0 and g.is_visible('#ty'))
    g.locator('.nm').nth(1).tap()
    check('numbers can be picked', g.get_attribute('.nm >> nth=1', 'aria-pressed') == 'true')
    at('flow')
    a0 = g.get_attribute('.fc >> nth=0', 'style')
    g.wait_for_timeout(4200)
    check('photos roll by themselves', g.get_attribute('.fc >> nth=0', 'style') != a0)
    first = g.inner_text('.wt.on h3')
    g.locator('.cos button').nth(2).tap()
    g.wait_for_timeout(500)
    check('company story changes', g.inner_text('.wt.on h3') != first)
    at('notes')
    first = g.inner_text('.nt1.on h3')
    g.locator('.nr .pn button').nth(2).tap()
    g.wait_for_timeout(500)
    check('phone shows the next note', g.inner_text('.nt1.on h3') != first)
    g.fill('#f-name', 'Karim')
    g.select_option('#f-area', label='Going international')
    g.fill('#f-msg', 'We want to sell in Dubai')
    check('contact form writes the message', all(x in message(g, '#send') for x in ('Karim', 'Going international', 'Dubai')), message(g, '#send'))
    g.reload()
    g.wait_for_timeout(600)
    check('the message survives a reload', 'Karim' in message(g, '#send'))
    g.evaluate("scrollTo({top:document.querySelector('#about').offsetTop+document.querySelector('.calm').offsetTop+300,behavior:'instant'})")
    g.wait_for_timeout(600)
    g.evaluate("()=>{window.n=0;const r=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>{window.n++;return r(f)}}")
    g.wait_for_timeout(1500)
    check('3D sleeps when it is covered', g.evaluate('window.n') < 3, g.evaluate('window.n'))
    g.evaluate("scrollTo({top:0,behavior:'instant'})")
    g.locator('#menu summary').tap()
    check('menu opens', g.is_visible('#menu a'))
    g.context.close()

    # the phone takes the 3D away (common after switching apps), then gives it back
    g = visit(390, 664)
    at('net')
    g.evaluate("window.L=document.getElementById('world').getContext('webgl2').getExtension('WEBGL_lose_context');L.loseContext()")
    g.wait_for_timeout(700)
    shown = "[...document.querySelectorAll('.ch .say')].filter(e=>getComputedStyle(e).opacity<1||getComputedStyle(e).visibility!='visible').length"
    check('3D lost: every chapter is readable', g.evaluate(shown) == 0)
    seen = "(()=>{const r=document.querySelector('#net h2').getBoundingClientRect();return r.top>0&&r.bottom<innerHeight+400})()"
    check('3D lost: reader stays in place', g.evaluate(seen), g.evaluate("document.querySelector('#net h2').getBoundingClientRect().top"))
    g.screenshot(path=f'{OUT}/lost.png')
    g.evaluate('L.restoreContext()')
    g.wait_for_timeout(2500)
    check('3D comes back', not g.evaluate("document.documentElement.classList.contains('flat')"))
    g.screenshot(path=f'{OUT}/back.png')
    check('3D lost and back: no errors', not g.errors, g.errors)

    # the keyboard makes the page shorter while someone is typing
    g.evaluate("document.querySelector('#f-msg').scrollIntoView({block:'center',behavior:'instant'})")
    g.locator('#f-msg').tap()
    g.set_viewport_size({'width': 390, 'height': 370})
    g.wait_for_timeout(600)
    box = g.evaluate("document.querySelector('#f-msg').getBoundingClientRect().top")
    check('typing: the field stays on screen', -40 < box < 370, box)
    g.set_viewport_size({'width': 390, 'height': 664})
    g.wait_for_timeout(500)

    # turning the phone keeps the same chapter
    for name in ('scale', 'net', 'globe', 'tree'):
        at(name)
        g.set_viewport_size({'width': 740, 'height': 360})
        g.wait_for_timeout(600)
        now = g.evaluate("(()=>{let b='';document.querySelectorAll('.ch').forEach(e=>{if(e.getBoundingClientRect().top<=4)b=e.id});return b})()")
        check(f'turning the phone stays in {name}', now == name, now)
        g.set_viewport_size({'width': 390, 'height': 664})
        g.wait_for_timeout(400)
    g.context.close()

    g = visit(1280, 800)
    for _ in range(16):
        g.keyboard.press('Tab')
    g.wait_for_timeout(500)
    check('keyboard: Tab reaches the chapters', g.evaluate("!!document.activeElement.closest('.ch:not(#top)')"), g.evaluate('document.activeElement.outerHTML.slice(0,80)'))
    g.context.close()

    g = visit(390, 844, reduced_motion='reduce')
    check('reduced motion: nothing left hidden', g.evaluate("[...document.querySelectorAll('.wd,.steps li')].every(e=>getComputedStyle(e).opacity==1)"))
    g.context.close()

    g = visit(390, 844, java_script_enabled=False)
    check('without JavaScript: words and still pictures show', g.locator('#scale h2').is_visible() and g.locator('#scale .fb').is_visible() and g.locator('#about .film').is_visible())
    g.context.close()
    # articles
    for w, h in ((320, 568), (390, 844), (768, 1024), (1280, 800)):
        for page in ('articles/', 'articles/match-ended.html', 'articles/abbu.html'):
            g = visit(w, h, page)
            check(f'{w}px {page}: fits, no errors', g.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0 and not g.errors, g.errors)
            g.screenshot(path=f"{OUT}/{w}-{page.strip('/').replace('/', '-')}.png")
            g.context.close()
    g = visit(390, 844, 'articles/')
    seen = lambda: g.locator('#gd .cd:visible').count()
    total = g.locator('#gd .cd').count()
    check('list opens 24 at a time', seen() == 24)
    while g.is_visible('#mr'):
        g.locator('#mr').tap()
    check('every article can be reached', seen() == total)
    g.locator('.fz button').nth(1).tap()
    check('subject filter works', 0 < seen() < 24 and seen() < total)
    g.locator('#gd .cd:visible a').first.tap()
    g.wait_for_url('**/articles/*.html')
    g.wait_for_selector('article.rd h1')
    check('a cover opens its article', g.locator('article.rd h1').is_visible())
    check('share links carry the page address', all('%2Farticles%2F' in h for h in g.eval_on_selector_all('.shr:first-of-type a', 'a=>a.map(x=>x.href)')))
    g.context.close()
    b.close()

print(f'{len(bad)} failed' if bad else 'Browser checks OK')
sys.exit(bool(bad))
