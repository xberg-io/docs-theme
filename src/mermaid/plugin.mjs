const NAME = "@xberg-io/docs-theme/mermaid";
const CLIENT = "@xberg-io/docs-theme/mermaid-client";

/** @param {string} text */
function escapeHtml(text) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

/**
 * Sätteri mdast plugin: turn a ```mermaid fence into `<pre class="mermaid">` holding the
 * diagram source as text. It runs at the mdast stage, before Expressive Code's hast plugin,
 * which only claims `pre > code`, so the diagram never becomes a code frame.
 *
 * The source is emitted as raw HTML (Markdown) or a JSX string expression (MDX) because
 * a text child is reflowed like paragraph text, which strips the line indentation that
 * diagrams such as `mindmap` depend on.
 *
 * @param {{ sourceFormat: "markdown" | "mdx" }} context
 */
function mermaidFences({ sourceFormat }) {
  return {
    name: NAME,
    /** @param {{ lang?: string | null, value: string }} node */
    code(node) {
      if (node.lang !== "mermaid") return;
      if (sourceFormat === "mdx") {
        return {
          type: "mdxJsxFlowElement",
          name: "pre",
          attributes: [
            { type: "mdxJsxAttribute", name: "class", value: "mermaid" },
            { type: "mdxJsxAttribute", name: "data-pagefind-ignore", value: null },
          ],
          children: [{ type: "mdxFlowExpression", value: JSON.stringify(node.value) }],
        };
      }
      return { type: "html", value: `<pre class="mermaid" data-pagefind-ignore>${escapeHtml(node.value)}</pre>` };
    },
  };
}

/** @returns {import("astro").AstroIntegration} */
function mermaidIntegration() {
  return {
    name: NAME,
    hooks: {
      "astro:config:setup": ({ config, injectScript, logger }) => {
        const processor = /** @type {{ name?: string, options?: { mdastPlugins?: unknown[] } }} */ (
          config.markdown?.processor
        );
        if (processor?.name !== "satteri" || !Array.isArray(processor.options?.mdastPlugins)) {
          logger.warn(
            `Mermaid diagrams need the Sätteri markdown processor; got "${processor?.name}". ` +
              "Mermaid fences will render as code blocks.",
          );
          return;
        }
        processor.options.mdastPlugins.push(mermaidFences);
        injectScript("page", `import "${CLIENT}";`);
      },
    },
  };
}

/**
 * Starlight plugin that renders ```mermaid fences as diagrams in the browser. The page
 * script is a few hundred bytes; it imports Mermaid only on pages that contain a diagram.
 */
export function xbergMermaid() {
  return {
    name: NAME,
    hooks: {
      /** @param {{ addIntegration: (integration: import("astro").AstroIntegration) => void }} context */
      "config:setup"({ addIntegration }) {
        addIntegration(mermaidIntegration());
      },
    },
  };
}
