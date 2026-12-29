# Abdullah Al Alamin, portfolio site

Portfolio and consulting site. One set of 3D blocks sits behind the page and rebuilds itself as you scroll: his portrait, a number, a city, a neural network, a globe, a tree, a heap and his signature. There is also an articles section with 20 pieces, one page each. Drag turns it, a tap breaks it.

No framework and no runtime libraries. The plan behind the design is in `docs/PLAN.md`.

## Change something

| To change | Edit |
|---|---|
| Words, services, jobs, education, notes | `src/content.json` |
| Articles: text, title, date, share text | `src/articles.json` |
| Look of the articles | `src/articles.css`, `src/card.css` |
| Colours, spacing, type | `src/style.css` |
| Page behaviour | `src/page.js` |
| The 3D blocks and their shapes | `src/world.js` |
| Page structure, email, phone number, site address | `build.py` |
| Photos, creatives, film, font | `public/` |

A new article needs an entry in `src/articles.json`, a cover `public/a-<id>.webp` and a share picture made with `python tools/share.py`.

Never edit `dist/`. It is rebuilt every time.

## Run it

```sh
python build.py
python -m http.server 8000 --directory dist
```

Open http://localhost:8000. Building needs only Python 3.

## Check it

```sh
pip install -r requirements-dev.txt
playwright install chromium
python tests/check_files.py
python tests/check_browser.py
```

## What happens on every push

1. GitHub builds the site.
2. It checks for missing files, broken section links, heavy photos and wording that must stay off the site.
3. It opens the site at nine screen sizes, checks the 3D runs, and tests the menu, the problem picker, the moving photos, the company stories, the phone, the articles, the share links and the WhatsApp messages.
4. Once this repository is linked in the Vercel project settings (Git), Vercel builds the same code. A push to `main` becomes the live site. Any other branch or pull request gets its own private preview link.

Vercel also runs the file and wording check itself, so a broken build never replaces the live site. Screenshots of each GitHub run are kept for 14 days under the run's artifacts.

## First time setup

1. In Vercel, import this repository. `vercel.json` already holds the build settings.
2. In the Vercel project settings, open Deployment Checks and add the GitHub check **Build and check**. From then on, a release waits until the browser tests pass.

If a release looks wrong, open Deployments in Vercel and roll back to the one before it.

## Rights

Photos, film, name and text belong to Abdullah Al Alamin. The Mona Sans font is under the SIL Open Font License, see `licenses/`.
