# Testing

```sh
npm test                                   # unit and content tests
npx playwright test                        # Chromium, Firefox and WebKit
npx playwright test print --project=chromium
E2E_BASE_URL=https://dungnguyenq237.github.io/party-paper/ npx playwright test features
```

| Suite | Covers |
| --- | --- |
| `tests/engines.test.js` | One sudoku solution, one maze route, crossword integrity, every template, a year of daily puzzles, planner limits |
| `tests/share.test.js` | Share links, hostile links, QR codes read back by an independent decoder, storage limits |
| `tests/site.test.js` | Metadata, structured data, every link and anchor, sitemap, image sizes, ad loader, file sizes |
| `tests/i18n.test.js` | 38 complete catalogs, coverage, placeholders |
| `tests/public-artifact.test.js`, `ads.test.js` | Publishing allowlist, Render compatibility, preview versus production, ad gating |
| `e2e/layout` | 22 page types at 14 widths, all languages, menu, axe in both themes |
| `e2e/workspace`, `play`, `features` | Editing, sharing, drafts, all online games, daily, favorites, planner, search, redirects, network |
| `e2e/print` | Every game in every look and paper size and every template, clipping, art covering text, PDF page counts, packs |

Notes

- Ad requests are stubbed in every browser test. Uncaught page errors fail the test.
- PDF, layout-shift and axe checks run in Chromium only.
- One unit test creates a symbolic link, which Windows blocks without developer mode. It passes in CI.
- Axe finds only part of accessibility problems. No screen reader session has been done, so WCAG 2.2 AA is the target, not a certified claim.
- `node art/shot.mjs <folder> <width> <light|dark> <lang> <pages…>` takes review screenshots from a server on port 8790.
