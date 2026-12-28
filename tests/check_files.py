"""Checks the built files: nothing missing, nothing too heavy, no wording that must not be published."""
import os, re, sys

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dist')
read = lambda f: open(os.path.join(D, f), encoding='utf-8').read()
html, js = read('index.html'), read('page.js') + read('world.js')
bad = []

# every local file the page asks for exists
used = set(re.findall(r'(?:src|href|srcset)="([\w.-]+\.\w+)"', html)) | set(re.findall(r'url\(([\w.-]+)\)', html))
used |= set(re.findall(r"'([\w-]+\.(?:mp4|webp))'", js)) | {'share.jpg'}
for f in sorted(used):
    if not os.path.isfile(os.path.join(D, f)):
        bad.append(f'missing file: {f}')

# in-page links point at something
ids = set(re.findall(r'\bid="([\w-]+)"', html))
for a in sorted(set(re.findall(r'href="#([\w-]+)"', html)) - ids):
    bad.append(f'link to a section that does not exist: #{a}')

# wording that must stay off the site
text = re.sub(r'<(script|style).*?</\1>', ' ', html, flags=re.S)
for word in ('\u2014', 'former CMO', 'Chief Marketing Officer', 'followers', '300%', 'office@', 'lorem ipsum', '!'):
    if word.lower() in re.sub(r'<[^>]+>', ' ', text).lower():
        bad.append(f'wording not allowed: {word!r}')

# weight limits in KB, so the site stays quick on a phone
KB = lambda f: os.path.getsize(os.path.join(D, f)) / 1024
first = sum(KB(f) for f in ('index.html', 'page.js', 'world.js', 'mona.woff2', 'face.webp'))
for name, size, limit in (('first screen', first, 260), ('scripts', KB('page.js') + KB('world.js'), 66),
                          ('silent preview', KB('preview.mp4'), 400), ('film', KB('film.mp4'), 3500)):
    print(f'{name}: {size:.0f} KB of {limit} KB')
    if size > limit:
        bad.append(f'{name} is too heavy: {size:.0f} KB, limit {limit} KB')
for f in sorted(os.listdir(D)):
    if f.endswith('.webp') and KB(f) > 90:
        bad.append(f'picture too heavy: {f} is {KB(f):.0f} KB, limit 90 KB')

print('\n'.join('FAIL ' + b for b in bad) or 'Files OK')
sys.exit(bool(bad))
