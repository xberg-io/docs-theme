const SELECTOR = "pre.mermaid";
const FONT = '"Geist", ui-sans-serif, system-ui, sans-serif';

// Hex equivalents of the brand.css tokens: Mermaid's colour maths cannot parse oklch().
const THEMES = {
  light: {
    darkMode: false,
    background: "#fafaf9",
    primaryColor: "#ffffff",
    primaryTextColor: "#1e163a",
    primaryBorderColor: "#1e163a",
    secondaryColor: "#d4f3ea",
    tertiaryColor: "#f3f2ee",
    lineColor: "#554e67",
    textColor: "#1e163a",
    noteBkgColor: "#f3f2ee",
    noteTextColor: "#1e163a",
    noteBorderColor: "#7b5cff",
    ...pieScale(["#d9d0ff", "#c2f5ea", "#f3e6c4", "#ffd0d8", "#dbe4f0", "#e6dcc8"]),
  },
  dark: {
    darkMode: true,
    background: "#07021e",
    primaryColor: "#10092f",
    primaryTextColor: "#f2f4f7",
    primaryBorderColor: "#00e0c2",
    secondaryColor: "#173730",
    tertiaryColor: "#302d3f",
    lineColor: "#b7b6c0",
    textColor: "#f2f4f7",
    noteBkgColor: "#302d3f",
    noteTextColor: "#f2f4f7",
    noteBorderColor: "#a7a7ca",
    // Mermaid derives section colours (mindmap, timeline, kanban) by inverting
    // these in dark mode, which leaves black edges and dark labels on the dark page.
    ...sectionScale(
      ["#2b1f66", "#0d4d45", "#3d2c80", "#14594f", "#4a2f6b", "#1f4a63"],
      ["#8f7bff", "#00e0c2", "#a99bff", "#5ce8d3", "#c49bff", "#6cc6ff"],
    ),
    ...pieScale(["#3d2c80", "#0d4d45", "#5a4514", "#5b2a3f", "#26355e", "#3a4a1f"]),
    git0: "#7b5cff",
    gitBranchLabel0: "#ffffff",
  },
};

/**
 * @param {string[]} fills
 * @param {string[]} strokes
 */
function sectionScale(fills, strokes) {
  /** @type {Record<string, string>} */
  const scale = {};
  for (let i = 0; i < 12; i++) {
    scale[`cScale${i}`] = fills[i % fills.length];
    scale[`cScaleInv${i}`] = strokes[i % strokes.length];
    scale[`cScaleLabel${i}`] = "#f2f4f7";
  }
  return scale;
}

/**
 * Pie slices default to the primary fill, which matches the page surface in both modes.
 *
 * @param {string[]} fills
 */
function pieScale(fills) {
  /** @type {Record<string, string>} */
  const scale = {};
  for (let i = 0; i < 12; i++) scale[`pie${i + 1}`] = fills[i % fills.length];
  return scale;
}

/** @type {WeakMap<Element, string>} */
const sources = new WeakMap();
/** @type {Promise<typeof import("mermaid").default> | undefined} */
let loading;
let renderCount = 0;
/** @type {string | undefined} */
let renderedTheme;
/** Serialises renders so a theme switch mid-render cannot interleave two passes. */
let queue = Promise.resolve();

function scheduleRender() {
  queue = queue.then(renderAll).catch((error) => {
    loading = undefined;
    renderedTheme = undefined;
    console.error("[docs-theme] Mermaid failed to load:", error);
  });
}

function currentTheme() {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

async function renderAll() {
  const diagrams = document.querySelectorAll(SELECTOR);
  const theme = currentTheme();
  if (diagrams.length === 0 || theme === renderedTheme) return;
  renderedTheme = theme;
  loading ??= import("mermaid").then((module) => module.default);
  const mermaid = await loading;
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    suppressErrorRendering: true,
    theme: "base",
    fontFamily: FONT,
    themeVariables: { ...THEMES[theme], fontFamily: FONT },
  });
  for (const diagram of diagrams) {
    if (!sources.has(diagram)) sources.set(diagram, diagram.textContent ?? "");
    const source = /** @type {string} */ (sources.get(diagram));
    try {
      const { svg } = await mermaid.render(`xb-mermaid-${renderCount++}`, source);
      diagram.innerHTML = svg;
      diagram.dataset.rendered = "true";
    } catch (error) {
      diagram.textContent = source;
      diagram.dataset.rendered = "error";
      console.error("[docs-theme] Mermaid could not render a diagram:", error);
    }
  }
}

if (document.querySelector(SELECTOR)) {
  scheduleRender();
  new MutationObserver(scheduleRender).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
}
