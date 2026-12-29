# blog

Day-by-day project blog for Learn Core Skills — one `<date>-<slug>.md` post per day, published as
its own independently deployable unit (029-independent-deployment).

## Development

```bash
npm install
npm run lint
npm run typecheck
npm run coverage   # scripts/buildIndex.ts's index-generation logic, 90%+ lines/functions/statements
npm run build      # runs scripts/buildIndex.ts -> dist/index.json + dist/<post-id>.md
```

## This repo's independent publish step

Per [research.md Decision 6](../specs/specs/029-independent-deployment/research.md) and
[FR-015](../specs/specs/029-independent-deployment/spec.md), this repo publishes itself to
`learncoreskills/distrib`'s `blog/` path **independently of the framework** (`app`) and of the
mathematics subject (`subject-math`) — publishing a new post never requires a framework rebuild or
redeploy, and vice versa. Concretely (see `.github/workflows/ci-cd.yml`):

1. **`quality` job** — `npm install`, `npm run lint`, `npm run typecheck`, `npm run coverage`.
2. **`deploy` job** (main branch only, after `quality` passes) — runs `npm run build`
   (`scripts/buildIndex.ts`, which walks this repo's own `*.md` posts and emits `dist/index.json`
   plus a copy of each post's markdown), then pushes `dist/` to `learncoreskills/distrib`'s `blog/`
   path via `peaceiris/actions-gh-pages`, using its own `BLOG_DISTRIB_DEPLOY_TOKEN` secret (distinct
   from `app`'s `DISTRIB_DEPLOY_TOKEN` and `subject-math`'s own token, so no repo's CI can publish
   over another's path).

The already-deployed framework fetches this at runtime: `/blog/index.json` for the listing (sorted
newest-first client-side), then a given post's own markdown file on demand for the detail view — no
build-time inlining, no framework redeploy. Publishing a `blog`-only update again requires nothing
from `app`'s own pipeline.

To carry this out by hand (e.g. the CI runner is unavailable): run `npm run build` locally, then
copy `dist/`'s contents into `learncoreskills/distrib`'s `blog/` path and push that repo — that's
the entirety of what the `deploy` job automates.

## License

- **Software** (source code and scripts): [GNU AGPL-3.0](LICENSE).
- **Educational content and documentation** (lessons, activities, texts, articles, specs):
  [CC BY-SA 4.0](LICENSE-CONTENT).
- **Artwork and branding** (characters, illustrations, images, icons, the LearnCoreSkills name and logo):
  all rights reserved. Not covered by the licenses above.

Contact: mail@learncoreskills.com
