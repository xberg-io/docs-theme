/**
 * @typedef {import("./index.d.ts").XbergStarlightOptions} XbergStarlightOptions
 */

import { xbergMermaid } from "./src/mermaid/plugin.mjs";

const CDN = "https://cdn.jsdelivr.net/gh/xberg-io/assets@v1";

const DEFAULT_GA_ID = "G-8G4NQW55PF";
const DEFAULT_ADS_ID = "AW-17853694443";
const FAVICON = `${CDN}/docs/app-icon.svg`;
const DEFAULT_OG_IMAGE = `${CDN}/social/open-graph-card.png`;
const DISCORD_URL = "https://discord.gg/xt9WY3GnKR";
const LINKEDIN_URL = "https://www.linkedin.com/company/xberg-io";
const SPONSORS_URL = "https://github.com/sponsors/xberg-io";

/** @param {string | undefined} gaId @param {string | undefined} adsId */
function analyticsHead(gaId, adsId) {
  if (!gaId) return [];
  const ids = [gaId, adsId].filter(Boolean);
  const config = ids.map((id) => `gtag('config','${id}');`).join("");
  return [
    { tag: "script", attrs: { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${gaId}` } },
    {
      tag: "script",
      content: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());${config}`,
    },
  ];
}

function faviconHead() {
  return [
    { tag: "link", attrs: { rel: "icon", href: `${CDN}/favicon/favicon.ico`, sizes: "any" } },
    { tag: "link", attrs: { rel: "icon", type: "image/svg+xml", href: FAVICON } },
    {
      tag: "link",
      attrs: { rel: "icon", type: "image/png", sizes: "32x32", href: `${CDN}/favicon/favicon-32x32.png` },
    },
    { tag: "link", attrs: { rel: "apple-touch-icon", href: `${CDN}/favicon/apple-touch-icon-180x180.png` } },
  ];
}

/** @param {string} ogImage */
function socialHead(ogImage) {
  return [
    { tag: "meta", attrs: { property: "og:image", content: ogImage } },
    { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
    { tag: "meta", attrs: { name: "twitter:image", content: ogImage } },
  ];
}

/**
 * Build a Starlight config carrying the shared xberg.io brand: cream/deep-purple
 * surfaces, Geist typography, CDN logos/favicons, canonical analytics, the
 * GitHub Sponsors link in the social icons, and OG defaults.
 * Wrap the result with `starlight()` in your `astro.config`:
 * * ```js
 * import starlight from "@astrojs/starlight";
 * import starlightLlmsTxt from "starlight-llms-txt";
 * import { xbergStarlightConfig } from "@xberg-io/docs-theme";
 *
 * export default defineConfig({
 *   site: "https://docs.crawlberg.xberg.io",
 *   integrations: [starlight(xbergStarlightConfig({
 *     title: "crawlberg",
 *     githubUrl: "https://github.com/xberg-io/crawlberg",
 *     sidebar: [...],
 *     plugins: [starlightLlmsTxt()],
 *   }))],
 * });
 * ```
 *
 * The consumer imports `starlight` (and any Starlight plugins) directly, so Astro
 * bundles them during config load. This helper only shapes the config object; it
 * imports only the theme's own plain-JS modules, so no TypeScript-entry package is
 * pulled through node_modules.
 *
 * @param {XbergStarlightOptions} options
 */
export function xbergStarlightConfig(options) {
  const {
    title,
    description,
    githubUrl,
    editBaseUrl,
    /** Empty string removes the sponsor icon; any other string replaces the org listing. */
    sponsorUrl = SPONSORS_URL,
    ogImage = DEFAULT_OG_IMAGE,
    googleAnalyticsId = DEFAULT_GA_ID,
    googleAdsId = DEFAULT_ADS_ID,
    sidebar,
    social,
    plugins = [],
    mermaid = true,
    head = [],
    customCss = [],
    components = {},
    starlight: starlightOverrides = {},
  } = options;

  const defaultSocial = [
    ...(githubUrl ? [{ icon: "github", label: "GitHub", href: githubUrl }] : []),
    ...(sponsorUrl ? [{ icon: "heart", label: "Sponsor", href: sponsorUrl }] : []),
    { icon: "discord", label: "Discord", href: DISCORD_URL },
    { icon: "linkedin", label: "LinkedIn", href: LINKEDIN_URL },
  ];
  const resolvedSocial = social ?? defaultSocial;
  const resolvedPlugins = [...(mermaid ? [xbergMermaid()] : []), ...plugins];

  return {
    ...starlightOverrides,
    title,
    favicon: starlightOverrides.favicon ?? FAVICON,
    ...(description ? { description } : {}),
    social: resolvedSocial,
    ...(editBaseUrl ? { editLink: { baseUrl: editBaseUrl } } : {}),
    customCss: ["@xberg-io/docs-theme/styles/brand.css", ...customCss],
    components: { SiteTitle: "@xberg-io/docs-theme/components/SiteTitle.astro", ...components },
    head: [...faviconHead(), ...socialHead(ogImage), ...analyticsHead(googleAnalyticsId, googleAdsId), ...head],
    ...(resolvedPlugins.length > 0 ? { plugins: resolvedPlugins } : {}),
    ...(sidebar ? { sidebar } : {}),
  };
}

export default xbergStarlightConfig;
