# SEO

- 217 static pages. Each has a unique title and description, one H1, a canonical URL on the production host, Open Graph and Twitter tags with a 1200 × 630 image, and breadcrumbs where they make sense.
- Structured data: WebSite, WebPage or CollectionPage, BreadcrumbList, WebApplication for makers, Article for guides, HowTo and FAQPage where the same text is visible on the page. No ratings.
- `sitemap.xml` lists exactly the indexable pages. Favorites and 404 are `noindex`.
- Preview builds (`SITE_ENV=preview`) are `noindex, nofollow` on every page and have no sitemap. Canonicals still point to production.
- Old URLs still work. `/?game=…` and shared `/#c=…` links on the homepage forward to `create.html`.
- Languages switch on the same URL with `?lang=`. They are not separate indexed pages, so there is no `hreflang`, and metadata stays English like the canonical page.

`tests/site.test.js` enforces all of this.

No Search Console data, keyword volumes or rankings were available, so page topics come from product fit, not measured demand. Review Search Console a few weeks after a production release. FAQ and HowTo markup is valid but Google rarely shows rich results for it.
