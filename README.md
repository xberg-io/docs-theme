# @xberg-io/docs-theme

Shared [Astro Starlight](https://starlight.astro.build) theme for xberg.io documentation sites.
One versioned package carries the xberg.io documentation system — warm cream/deep-purple
surfaces, teal accents, Geist typography, square rule-bound components, CDN assets, analytics,
Open Graph defaults, and `llms.txt` generation — so every repo stays consistent without copying
the presentation layer around.

## Install

```sh
pnpm add @xberg-io/docs-theme @astrojs/starlight astro starlight-llms-txt
```

`astro` and `@astrojs/starlight` are peer dependencies. The theme's one runtime dependency is
[`mermaid`](https://mermaid.js.org), and it has no build step — it ships `.astro`/CSS source plus a
plain config helper.

## Usage

```js
// docs-site/astro.config.mjs
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import starlightLlmsTxt from "starlight-llms-txt";
import { xbergStarlightConfig } from "@xberg-io/docs-theme";

export default defineConfig({
  site: "https://docs.crawlberg.xberg.io",
  integrations: [
    starlight(
      xbergStarlightConfig({
        title: "crawlberg",
        description: "Web crawling and scraping with HTML→Markdown and headless-Chrome fallback.",
        githubUrl: "https://github.com/xberg-io/crawlberg",
        editBaseUrl: "https://github.com/xberg-io/crawlberg/edit/main/docs-site/",
        plugins: [starlightLlmsTxt({ promote: ["index*", "get-started/**"] })],
        sidebar: [
          { label: "Home", link: "/" },
          { label: "Get Started", items: [{ autogenerate: { directory: "get-started" } }] },
          { label: "Guides", items: [{ autogenerate: { directory: "guides" } }] },
          { label: "Concepts", items: [{ autogenerate: { directory: "concepts" } }] },
          { label: "Reference", items: [{ autogenerate: { directory: "reference" } }] },
        ],
      }),
    ),
  ],
});
```

`xbergStarlightConfig()` returns a Starlight config object; you wrap it with `starlight()`. It bakes
in the brand stylesheet, the CDN logo (`SiteTitle` override), and the favicon/OG/GA/Ads head tags.

> **Why not a single `xbergStarlight()` wrapper?** Astro loads `astro.config` as an external
> node_modules module, and Node's type-stripping loader rejects the `.ts` entry points that both
> `@astrojs/starlight` and `starlight-llms-txt` ship. Importing `starlight` (and plugins) in _your_
> config lets Astro bundle them; the theme stays import-free and just shapes the config object.

## Options

| Option                              | Default                              | Notes                                                  |
| ----------------------------------- | ------------------------------------ | ------------------------------------------------------ |
| `title` (required)                  | —                                    | Tab title + product name beside the nav icon.          |
| `description`                       | —                                    | Meta / social description.                             |
| `githubUrl`                         | —                                    | Drives the default GitHub social link.                 |
| `sponsorUrl`                        | xberg-io sponsors listing            | Heart icon in the social links; `""` hides it.         |
| `editBaseUrl`                       | —                                    | `editLink.baseUrl`.                                    |
| `ogImage`                           | shared OG card on jsDelivr           | OG/Twitter image URL.                                  |
| `googleAnalyticsId`                 | `G-8G4NQW55PF`                       | Canonical shared GA4 property.                         |
| `googleAdsId`                       | `AW-17853694443`                     | Canonical shared Ads account.                          |
| `sidebar`                           | —                                    | Starlight sidebar.                                     |
| `social`                            | GitHub + shared Discord and LinkedIn | Starlight social links.                                |
| `plugins`                           | `[]`                                 | Starlight plugin instances, e.g. `starlightLlmsTxt()`. |
| `mermaid`                           | `true`                               | Render ` ```mermaid ` fences as diagrams.              |
| `head` / `customCss` / `components` | —                                    | Appended/merged after the theme's own.                 |
| `starlight`                         | —                                    | Escape hatch for extra Starlight config.               |

Brand assets are pulled from [`xberg-io/assets`](https://github.com/xberg-io/assets) via jsDelivr
(`@v1`); nothing is bundled, so a brand refresh reaches every site once an assets release moves `v1`.

## Mermaid diagrams

A ` ```mermaid ` fence renders as a diagram with no per-site setup. At build time a Sätteri mdast
plugin turns the fence into `<pre class="mermaid">` before Expressive Code sees it. In the browser, a
small page script imports Mermaid only on pages that contain a diagram. It renders with brand colours
and re-renders when the reader switches between light and dark mode. No headless browser runs at
build time. Without JavaScript the diagram source shows as a plain block. Pass `mermaid: false` to
keep the fences as code blocks.

## Sponsorship

Every site gets a **Sponsor** heart in its social links, pointing at the shared
[GitHub Sponsors listing](https://github.com/sponsors/xberg-io). Override the target with
`sponsorUrl`, or pass `social` to replace those links entirely.

The [tier list and sponsor registry](src/data/sponsors.json) are single-source here, so one edit
reaches every docs site. The `org` tier shows on every site; each library tier carries a `project`
(the library slug) and shows only on that library's site. Each sponsor entry is:

```json
{
  "name": "Acme",
  "url": "https://acme.example",
  "tier": "org",
  "logo": "https://cdn.jsdelivr.net/gh/xberg-io/assets@v1/sponsors/acme.svg",
  "description": "One line."
}
```

`tier` is a tier id. `logo` and `description` are optional; without a logo the component renders
the name as a wordmark.

[`src/components/Sponsors.astro`](src/components/Sponsors.astro) renders it in two shapes:

```mdx
---
title: Sponsor Xberg
---

import Sponsors from "@xberg-io/docs-theme/components/Sponsors.astro";

<Sponsors variant="page" product="Xberg" />       <!-- tiers, sponsors, call to action -->
<Sponsors variant="homepage" product="Xberg" />   <!-- compact strip for a landing page -->
```

`variant="page"` belongs on a `/sponsor` page (add it to the sidebar yourself); `variant="homepage"`
is the compact strip for a landing page and shows org sponsors, then the library's own sponsors. Both
show only the org tier and the tier whose `project` matches the `project` prop, which defaults to
`product` lowercased (pass it when the two differ). Both render a call to action, and both handle an
empty registry without leaving an empty section behind.

## Develop

```sh
mise run install
pnpm --dir example dev     # runs the example site against the local theme
mise run build
```

## Publish

Cut a GitHub Release (or run the Publish workflow); `.github/workflows/publish.yaml` publishes
with npm Trusted Publishing (OIDC) + provenance.

## License

MIT © Kreuzberg, Inc.
