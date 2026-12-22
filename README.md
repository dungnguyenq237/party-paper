# Party Paper

Printable party games made in the browser. Pick one of 19 games, change the words, then print, save a PDF, share a link or play on one screen. Free, no account, 38 languages.

- Production: https://party-paper.onrender.com/ (branch `main`)
- Preview: https://dungnguyenq237.github.io/party-paper/ (branch `preview/ui-seo`, not indexed)

## Quick start

Node 20 or newer.

```sh
npm ci
npm test              # unit tests, then the generated pages
npm run serve         # builds dist/ and serves it on http://localhost:8000
npx playwright install && npm run test:e2e
```

## How it is put together

There is no framework and no runtime dependency. Browsers get native ES modules, one stylesheet and static HTML.

| Path | What it holds |
| --- | --- |
| `assets/games.js` | The game registry. Pages, library, planner and sheets all read it. |
| `core.js`, `assets/game-engine.js`, `assets/js/engines.js` | Puzzle generation. Pure functions, seeded. |
| `assets/js/sheets.js`, `assets/sheet.css` | Turns a game into printable sheets. Preview and paper share this code. |
| `app.js` | The workspace. `assets/js/` has one module per other feature. |
| `src/content/` | Templates, guides, occasion pages, packs. |
| `src/build/` | Builds every HTML page, the sitemap, robots.txt and the search index. |
| `art/` | Draws the characters, scenes and previews. |
| `scripts/public-artifact.mjs` | The exact list of files that may be published. |

`index.html` is generated but committed, because the production host copies it. After changing content, layout or templates run `npm run build:home` and commit the result. `npm run check:public` fails when it is stale.

## More

[Design system](DESIGN_SYSTEM.md) · [Characters](CHARACTER_GUIDE.md) · [Content](CONTENT_GUIDE.md) · [SEO](SEO.md) · [Languages](I18N.md) · [Tests](TESTING.md) · [Deployment](DEPLOYMENT.md) · [Ads](ADS.md) · [Product](PRODUCT.md) · [Changes](CHANGELOG.md) · [Implementation report](IMPLEMENTATION_REPORT.md)

Font: Rubik Bold subset, SIL OFL. See `assets/OFL.txt`.
