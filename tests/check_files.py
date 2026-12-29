"""Checks the built files: nothing missing, nothing too heavy, no wording that must not be published."""
import os, re, sys

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dist')
read = lambda f: open(os.path.join(D, f), encoding='utf-8').read()
html, js = read('index.html'), read('page.js') + read('world.js')
arts = sorted('articles/' + f for f in os.listdir(os.path.join(D, 'articles')))
bad = []

# every local file the page asks for exists
used = set(re.findall(r'(?:src|href|srcset)="([\w.-]+\.\w+)"', html)) | set(re.findall(r'url\(([\w.-]+)\)', html))
used |= set(re.findall(r"'([\w-]+\.(?:mp4|webp))'", js)) | {'share.jpg'}
for f in sorted(used):
    if not os.path.isfile(os.path.join(D, f)):
        bad.append(f'missing file: {f}')

# every page: links and pictures lead somewhere, share picture exists, no forbidden wording
def words(h):
    return re.sub(r'<[^>]+>', ' ', re.sub(r'<(script|style|svg).*?</\1>', ' ', h, flags=re.S))


for f in ['index.html'] + arts:
    h = read(f)
    ids = set(re.findall(r'\bid="([\w-]+)"', h))
    for a in sorted(set(re.findall(r'href="#([\w-]+)"', h)) - ids):
        bad.append(f'{f}: link to a section that does not exist: #{a}')
    for u in set(re.findall(r'(?:src|href|srcset)="([\w./-]+)(?:#[\w-]*)?"', h)):
        if u.startswith(('http', '//')) or not u.strip('./'):
            continue
        q = os.path.normpath(os.path.join(D, os.path.dirname(f), u))
        if not (os.path.isfile(q) or os.path.isfile(os.path.join(q, 'index.html'))):
            bad.append(f'{f}: missing {u}')
    og = re.search(r'og:image" content="[^"]*/([\w-]+\.jpg)"', h)
    if not og or not os.path.isfile(os.path.join(D, og[1])):
        bad.append(f'{f}: no share picture')
    for word in ('\u2014', 'former CMO', 'followers', 'office@', 'lorem', '!'):
        if word.lower() in words(h).lower():
            bad.append(f'{f}: wording not allowed: {word!r}')
if len(arts) < 21:
    bad.append(f'only {len(arts)} article pages')

# weight limits in KB, so the site stays quick on a phone
KB = lambda f: os.path.getsize(os.path.join(D, f)) / 1024
first = sum(KB(f) for f in ('index.html', 'page.js', 'world.js', 'mona.woff2', 'face.webp'))
for name, size, limit in (('first screen', first, 275), ('scripts', KB('page.js') + KB('world.js'), 74),
                          ('film', KB('film.mp4'), 3500), ('film for phones', KB('film-tall.mp4'), 3000)):
    print(f'{name}: {size:.0f} KB of {limit} KB')
    if size > limit:
        bad.append(f'{name} is too heavy: {size:.0f} KB, limit {limit} KB')
for f in sorted(os.listdir(D)):
    if f.endswith('.webp') and KB(f) > 145:
        bad.append(f'picture too heavy: {f} is {KB(f):.0f} KB, limit 145 KB')

print('\n'.join('FAIL ' + b for b in bad) or 'Files OK')
sys.exit(bool(bad))
