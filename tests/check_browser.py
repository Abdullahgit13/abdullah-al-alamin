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

    def visit(w, h, **k):
        c = b.new_context(viewport={'width': w, 'height': h}, is_mobile=w < 861, has_touch=w < 861, **k)
        g = c.new_page()
        g.errors = []
        g.on('pageerror', lambda e: g.errors.append(str(e)))
        g.on('response', lambda r: r.status >= 400 and not r.url.endswith('favicon.ico') and g.errors.append(f'{r.status} {r.url}'))
        g.goto(URL)
        g.wait_for_timeout(1500)
        return g

    for w, h in ((320, 568), (360, 640), (390, 844), (768, 1024), (1280, 800), (1920, 1080)):
        g = visit(w, h)
        height = g.evaluate('document.documentElement.scrollHeight')
        for y in range(0, height, h // 2):
            g.evaluate("y=>scrollTo({top:y,behavior:'instant'})", y)
            g.wait_for_timeout(60)
        g.wait_for_timeout(1800)
        over = g.evaluate('document.documentElement.scrollWidth-innerWidth')
        check(f'{w}px: no sideways scroll', over <= 0, f'{over}px too wide')
        hidden = g.evaluate("[...document.querySelectorAll('h2 .wd,.main,.pap,.job,.close')].filter(e=>getComputedStyle(e).opacity<1).length")
        check(f'{w}px: everything has appeared after scrolling', hidden == 0, f'{hidden} still hidden')
        check(f'{w}px: no errors', not g.errors, g.errors)
        g.evaluate("scrollTo({top:0,behavior:'instant'})")
        g.wait_for_timeout(300)
        g.screenshot(path=f'{OUT}/{w}.png')
        g.context.close()

    g = visit(390, 844)
    check('main button opens WhatsApp with a message', 'book a call' in message(g, '.hero .btn'))
    check('sheet cannot be sent while empty', not g.is_visible('#sendsheet'))
    for i, v in dict(company='Test Co', what='shoes', who='runners', instead='sandals', only='Only we repair them free', proof='our repair log').items():
        g.fill(f'#s-{i}', v)
    check('sheet writes the sentence', 'Only we repair them free. The proof: our repair log.' in message(g, '#sendsheet'), message(g, '#sendsheet'))
    g.locator('[data-need="Monthly advisor"]').click()
    g.fill('#nm', 'Karim')
    check('booking message has the name and service', all(x in message(g, '#send') for x in ('Karim', 'Monthly advisor')))
    g.reload()
    g.wait_for_timeout(500)
    check('answers survive a reload', 'Karim' in message(g, '#send') and g.input_value('#s-company') == 'Test Co')
    g.locator('#angles label').nth(2).tap()
    g.wait_for_timeout(1500)
    check('billboard changes when tapped', 'children' in g.inner_text('.slat >> nth=0'), g.inner_text('.slat >> nth=0'))
    g.locator('#menu summary').tap()
    check('menu opens', g.is_visible('#menu a'))
    g.context.close()

    g = visit(390, 844, reduced_motion='reduce')
    check('reduced motion: nothing left hidden', g.evaluate("[...document.querySelectorAll('.wd,.main,.job')].every(e=>getComputedStyle(e).opacity==1)&&!document.querySelector('.cv')"))
    g.context.close()

    g = visit(390, 844, java_script_enabled=False)
    check('without JavaScript: words are readable', g.locator('h2').nth(1).is_visible() and g.locator('.job').first.is_visible())
    g.context.close()
    b.close()

print(f'{len(bad)} failed' if bad else 'Browser checks OK')
sys.exit(bool(bad))
