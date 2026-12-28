"""Checks the built files: nothing missing, nothing too heavy, no wording that must not be published."""
import os, re, sys

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dist')
html = open(os.path.join(D, 'index.html'), encoding='utf-8').read()
js = open(os.path.join(D, 'page.js'), encoding='utf-8').read() + open(os.path.join(D, 'hero.js'), encoding='utf-8').read()
bad = []

# every local file the page asks for exists
used = set(re.findall(r'(?:src|href|srcset)="([\w.-]+\.\w+)"', html)) | set(re.findall(r'url\(([\w.-]+)\)', html))
used |= set(re.findall(r"'([\w-]+\.(?:mp4|webp))'", js))
for f in sorted(used):
    if not os.path.isfile(os.path.join(D, f)):
        bad.append(f'missing file: {f}')

# in-page links point at something
ids = set(re.findall(r'\bid="([\w-]+)"', html))
for a in sorted(set(re.findall(r'href="#([\w-]+)"', html)) - ids):
    bad.append(f'link to a section that does not exist: #{a}')

# wording that must stay off the site
for word in ('\u2014', 'former CMO', 'former Chief Marketing', 'followers', '300%', 'lorem ipsum'):
    if word.lower() in html.lower():
        bad.append(f'wording not allowed: {word!r}')

# weight limits in KB, so the site stays quick on a phone
KB = lambda f: os.path.getsize(os.path.join(D, f)) / 1024
first = sum(KB(f) for f in ('index.html', 'page.js', 'hero.js', 'mona.woff2', 'hero-poster.webp', 'face.webp'))
for name, size, limit in (('first screen', first, 230), ('scripts', KB('page.js') + KB('hero.js'), 45),
                          ('silent preview', KB('preview.mp4'), 400), ('film', KB('film.mp4'), 3500)):
    print(f'{name}: {size:.0f} KB of {limit} KB')
    if size > limit:
        bad.append(f'{name} is too heavy: {size:.0f} KB, limit {limit} KB')
for f in sorted(os.listdir(D)):
    if f.endswith('.webp') and KB(f) > 90:
        bad.append(f'photo too heavy: {f} is {KB(f):.0f} KB, limit 90 KB')

print('\n'.join('FAIL ' + b for b in bad) or 'Files OK')
sys.exit(bool(bad))
