# Implementation report

State of `preview/ui-seo` on 2026-12-22. Production (`main`, Render) was not touched.

## Delivered

| Area | Result |
| --- | --- |
| Games | 19 (8 existing, 11 new), each with maker, printable sheets, instructions and templates |
| Online play | 18 games. Music guessing is print and host only |
| Templates | 120: 10 for each earlier game, 3 or 4 for each new one |
| Packs | 12 |
| Occasion and audience pages | 20 |
| Guides | 30, about 250 to 675 words |
| Pages | 217 |
| Characters | 19 in 6 variants, 73 scenes, 87 sharing images, 120 template previews |
| Languages | 38 interface catalogs, 432 strings each |
| Tools | Library filters, daily puzzle, favorites, recents, planner, share links, local QR codes |
| Print | 7 designs, A4 and Letter, save ink, coloring, answers on separate pages |

## Performance

Lighthouse 12, local production build served with gzip, ad traffic blocked, one run per page. Live ads will lower these numbers.

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| Home, mobile | 99 | 100 | 100 | 100 | 1.8 s | 0 |
| Home, desktop | 100 | 100 | 100 | 100 | 0.4 s | 0 |
| Bingo maker, mobile | 99 | 100 | 100 | 100 | 1.9 s | 0 |
| Bingo maker, desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.001 |
| Library, mobile | 99 | 100 | 100 | 100 | 2.0 s | 0 |
| Guide, mobile | 100 | 100 | 100 | 100 | 1.7 s | 0 |
| Christmas pack, mobile | 99 | 100 | 100 | 100 | 2.0 s | 0 |

## Decisions

- **Art is drawn in code.** No image generation service was available without a separate login. SVG keeps the set consistent, small and printable.
- **No framework.** Static HTML and native modules met every requirement and keep the Render build unchanged.
- **Languages on one URL.** Separate indexed pages per language would publish machine translations at scale, so they were not made.
- **Music rounds use descriptions**, not recordings or lyrics.
- **Reference skills were read, not installed.** No third-party scripts were run.
- **Archived files.** The old browser runner, its results, a viewport test page and earlier design notes described the previous app. They moved unchanged to `docs/archive/`.

## Known limits

- Translations are by AI and need native review. Long-form content is English only.
- Trivia was reviewed while writing, not individually sourced.
- Word search, scramble and crossword accept A to Z only.
- Automated accessibility checks pass, but no screen reader session was done.
- Consent messages, child-directed settings and Auto ads exclusions must be set in the AdSense account. See [ADS.md](ADS.md).
- No search data was available to rank topics by demand.
