# Abdullah Al Alamin, portfolio site

A fast static site for Abdullah's brand consulting work. A 3D portrait made of 92 floating blocks lines up into his face, then the page explains one idea: buyers judge you from the angle you give them.

No framework and no runtime libraries.

## Change something

| To change | Edit |
|---|---|
| Words, jobs, education, services | `src/copy.json` |
| Colours, spacing, type | `src/style.css` |
| Page behaviour and animation | `src/page.js` |
| The 3D portrait | `src/hero.js` and `src/blocks.json` |
| Page structure, email and phone number | `build.py` |
| Photos, film, font | `public/` |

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
3. It opens the site at six screen sizes and tests the menu, the billboard, the brand sheet and the WhatsApp links.
4. Vercel builds the same code. A push to `main` becomes the live site. Any other branch or pull request gets its own private preview link.

Vercel also runs the file and wording check itself, so a broken build never replaces the live site. Screenshots of each GitHub run are kept for 14 days under the run's artifacts.

## First time setup

1. In Vercel, import this repository. `vercel.json` already holds the build settings.
2. In the Vercel project settings, open Deployment Checks and add the GitHub check **Build and check**. From then on, a release waits until the browser tests pass.

If a release looks wrong, open Deployments in Vercel and roll back to the one before it.

## Rights

Photos, film, name and text belong to Abdullah Al Alamin. The Mona Sans font is under the SIL Open Font License, see `licenses/`.
