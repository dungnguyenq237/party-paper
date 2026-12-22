# Deployment

| | Preview | Production |
| --- | --- | --- |
| Host | GitHub Pages | Render |
| Branch | `preview/ui-seo` | `main` |
| Trigger | GitHub Actions, after all tests | Render's own settings |
| Build | `SITE_ENV=preview npm run build:static` | `npm test`, then copies four root files and `assets/` |
| Indexing | blocked | allowed |

`.github/workflows/checks.yml` runs unit tests, the Render-compatible build and the browser suite on every push. On `preview/ui-seo` it then deploys to Pages and tests the live site. It has no production step.

`dist/` contains exactly the files listed by `scripts/public-artifact.mjs`. Anything unexpected in `assets/` fails the build. `SITE_BASE` overrides the preview path `/party-paper/`.

## Releasing to production

Needs the owner's approval. Merge `preview/ui-seo` into `main` with a pull request; the existing Render command works unchanged. Afterwards check `/robots.txt`, `/sitemap.xml`, `/ads.txt`, one print job and the ad settings.

## Rolling back

Preview: revert the commit on `preview/ui-seo`. Pages used to publish the branch root directly; to return to that, set the Pages source to "Deploy from a branch".
