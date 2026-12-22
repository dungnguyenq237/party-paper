# Content guide

## Voice

Write to a host who has twenty minutes. Short sentences, concrete advice, light humor. Say what goes wrong and how to avoid it. No filler introductions.

## Rules

- No invented reviews, ratings, statistics, experts or search volumes. Link a source when a claim depends on one.
- Trivia uses stable general knowledge with one defensible answer. Avoid records, prices and "current" anything. Answers have been reviewed while writing but not individually sourced, so check them before a contest with prizes.
- Prompts must suit the stated age. No comments on bodies, money, religion, pregnancy or relationships. Dares are safe, kind and easy to refuse.
- No song lyrics, brand characters or question banks from elsewhere. Music rounds describe tunes instead.
- Every template must be different in content, not just in title.

## Where things live

| Type | Place | Count |
| --- | --- | --- |
| Templates | `src/content/templates/<game>.mjs` | 120 |
| Game page copy | `src/content/games/*.md` | 19 |
| Guides | `src/content/guides/*.md` | 30 |
| Occasion and audience pages | `src/content/landings/*.md` | 20 |
| Party packs | `src/content/packs.mjs` | 12 |

Pages are Markdown with front matter: title, description, h1, intro, related cards and optional questions. The build adds breadcrumbs, structured data and links.

After editing run `npm run build:home && npm test`. Tests reject duplicate titles and descriptions, broken links, templates that do not generate and leftover placeholders. Then run `npm run art:previews` for new templates.

Articles are drafted with AI assistance; the About page says so.
