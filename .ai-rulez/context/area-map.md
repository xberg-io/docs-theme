---
type: Concept
title: Area Map
x-ai-rulez:
  kind: context
  id: area-map
  metadata:
    priority: high
---

## Area Map

`@xberg-io/docs-theme`: `xbergStarlightConfig()` (`index.mjs`), `src/styles/brand.css`, `src/components/SiteTitle.astro`, and the sponsorship pair `src/components/Sponsors.astro` + `src/data/sponsors.json`. `example/` is a workspace site for trying changes.

- `package.json` `exports` are the public interface every docs site imports.
- Sponsor copy, tiers and the sponsor registry live only in `src/data/sponsors.json`; the docs sites render it through `Sponsors.astro`. Editing it is the one place sponsorship placements change.
- Consumers pin `^0.4.1` (or `^0.5.0` once bumped), which on 0.x takes patches only: a minor bump reaches no site until `docs-site/package.json` is bumped in every consumer (`grep -l @xberg-io/docs-theme */docs-site/package.json` at the polyrepo root).
- Publishing: a published GitHub release runs `publish.yaml` (`workflow_dispatch` defaults to dry-run). It skips without error when the `package.json` version is already on npm, so bump the version before releasing.
- Brand files load from `cdn.jsdelivr.net/gh/xberg-io/assets@v1`, the floating major an assets release moves; never pin a full version.
- Brand, product catalog and the docs-site layout this theme serves: the `xberg-brand-and-docs` skill. Its path gates match nothing here, so load it by name.
