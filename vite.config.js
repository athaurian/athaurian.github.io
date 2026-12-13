// @ts-check
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import { formatTitle, pages, routes } from "./src/pages.js";

const origin = "https://athaurian.github.io";
const buildDate = new Date().toISOString().slice(0, 10);

// The palette is stored in one file. Inline it into the shell so the first paint is themed.
/** @returns {import('vite').Plugin} */
function inlinePalette() {
  const palettePath = fileURLToPath(new URL("./src/palette.css", import.meta.url));

  return {
    name: "inline-palette",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        const palette = readFileSync(palettePath, "utf8").trim();
        return html.replace("/* __PALETTE__ */", () => palette);
      },
    },
  };
}

// Analytics belongs in the deployed build, not the dev server.
/** @returns {import('vite').Plugin} */
function cloudflareBeacon() {
  return {
    name: "cloudflare-beacon",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html) {
        const beacon = `<script
      type="module"
      src="https://static.cloudflareinsights.com/beacon.min.js"
      data-cf-beacon='{"token": "b116ca412ab94b839ef5a3f8b47d8d00"}'
    ></script>`;
        return html.replace("</body>", `  ${beacon}\n  </body>`);
      },
    },
  };
}

// Vite's define skips .svelte files, so replace the token before Svelte compiles.
/** @returns {import('vite').Plugin} */
function buildDateDefine() {
  return {
    name: "build-date-define",
    enforce: "pre",
    transform(code, id) {
      if (!id.endsWith(".svelte")) return;
      return code.replaceAll("__BUILD_DATE__", JSON.stringify(buildDate));
    },
  };
}

/** @param {string} value */
function escapeHtml(value) {
  /** @type {Record<string, string>} */
  const entities = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
  };

  return String(value).replace(/[&<>"]/g, (character) => entities[character]);
}

/** @param {string} inner */
function noscriptBlock(inner) {
  return `<noscript>
      <div style="max-width: 66ch; margin: 2rem auto; padding: 0 1rem; color: var(--color-text-secondary)">
        ${inner}
      </div>
    </noscript>`;
}

/**
 * @typedef {object} PageMeta
 * @property {string} title
 * @property {string} description
 * @property {string} path
 * @property {boolean} [canonical]
 * @property {boolean} [noindex]
 * @property {string} [noscript]
 */

/**
 * @param {string} html
 * @param {PageMeta} meta
 * @returns {string}
 */
function withPageMeta(
  html,
  { title, description, path, canonical = true, noindex = false, noscript },
) {
  const fullTitle = escapeHtml(formatTitle(title));
  const safeDescription = escapeHtml(description);
  const safeUrl = escapeHtml(`${origin}/${path}`);

  let output = html
    .replace(/<title>[^<]*<\/title>/, () => `<title>${fullTitle}</title>`)
    .replace(
      /(<meta name="description" content=")[^"]*(")/,
      (_, start, end) => `${start}${safeDescription}${end}`,
    )
    .replace(
      /(<meta property="og:title" content=")[^"]*(")/,
      (_, start, end) => `${start}${fullTitle}${end}`,
    )
    .replace(
      /(<meta property="og:description" content=")[^"]*(")/,
      (_, start, end) => `${start}${safeDescription}${end}`,
    )
    .replace(
      /(<meta property="og:url" content=")[^"]*(")/,
      (_, start, end) => `${start}${safeUrl}${end}`,
    )
    .replace(
      /(<meta name="twitter:title" content=")[^"]*(")/,
      (_, start, end) => `${start}${fullTitle}${end}`,
    )
    .replace(
      /(<meta name="twitter:description" content=")[^"]*(")/,
      (_, start, end) => `${start}${safeDescription}${end}`,
    );

  if (canonical) {
    output = output.replace(
      /(<link rel="canonical" href=")[^"]*(")/,
      (_, start, end) => `${start}${safeUrl}${end}`,
    );
  } else {
    output = output.replace(/\s*<link\b[^>]*\brel="canonical"[^>]*>/i, "");
  }

  if (noindex) {
    output = output.replace("<title>", '<meta name="robots" content="noindex" />\n    <title>');
  }

  if (noscript) {
    output = output.replace(/<noscript>[\s\S]*?<\/noscript>/, () => noscript);
  }

  return output;
}

/** @param {string[]} paths */
function sitemap(paths) {
  const urls = paths.map((path) => `  <url><loc>${origin}/${path}</loc></url>`).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

// Vite drops unknown attributes from the generated entry script, so restore the
// render block after bundling. This stops the view-transition snapshot from
// being captured before Svelte mounts the avatar.
/** @returns {import('vite').Plugin} */
function renderBlockingApp() {
  return {
    name: "render-blocking-app",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        const entry = Object.values(ctx.bundle ?? {}).find(
          (item) => item.type === "chunk" && item.isEntry,
        );
        if (!entry) return html;

        const escaped = entry.fileName.replaceAll(".", "\\.");
        const pattern = new RegExp(`(<script\\b[^>]*src="/${escaped}"[^>]*>)`);
        return html.replace(pattern, (tag) =>
          tag.replace("<script ", '<script blocking="render" '),
        );
      },
    },
  };
}

// GitHub Pages serves static files, so emit a copy of the shell for each route.
/** @returns {import('vite').Plugin} */
function staticPages() {
  return {
    name: "static-pages",
    apply: "build",
    enforce: "post",
    generateBundle(_options, bundle) {
      const index = bundle["index.html"];
      if (!index || index.type !== "asset") return;

      const html = String(index.source);
      /** @type {Record<string, string>} */
      const noscriptByRoute = {
        about: `<p><strong style="color: var(--color-text-primary)">About</strong>: CS undergrad at Universitas Indonesia, making things for my own use.</p>
        <p><a href="/" style="color: inherit">Home</a> · <a href="https://github.com/athaurian" style="color: inherit">GitHub</a></p>`,
        projects: `<p><strong style="color: var(--color-text-primary)">Projects</strong>: <a href="https://athaurian.github.io/dotfiles/" style="color: inherit">dotfiles</a>, <a href="https://github.com/athaurian/forge" style="color: inherit">forge</a>, <a href="https://athaurian.github.io/calpdf/" style="color: inherit">calpdf</a>.</p>
        <p><a href="/" style="color: inherit">Home</a> · <a href="/about/" style="color: inherit">About</a></p>`,
        writing: `<p><strong style="color: var(--color-text-primary)">Writing</strong>: <a href="/" style="color: inherit">Home</a>.</p>`,
      };
      const entries = routes.map((route) => ({
        path: route.path.slice(1),
        title: route.title,
        description: route.description,
        noscript: noscriptBlock(noscriptByRoute[route.name]),
      }));

      for (const page of entries) {
        this.emitFile({
          type: "asset",
          fileName: `${page.path}index.html`,
          source: withPageMeta(html, page),
        });
      }

      // Serve the same shell at unknown paths through 404.html.
      const notFound = withPageMeta(html, {
        path: "404.html",
        title: pages.missing.title,
        description: pages.missing.description,
        canonical: false,
        noindex: true,
        noscript: noscriptBlock(
          `<p><strong style="color: var(--color-text-primary)">404</strong>: nothing here. <a href="/" style="color: inherit">Go home</a>.</p>`,
        ),
      });

      this.emitFile({ type: "asset", fileName: "404.html", source: notFound });

      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: sitemap(["", ...entries.map(({ path }) => path)]),
      });
    },
  };
}

export default defineConfig({
  plugins: [
    inlinePalette(),
    buildDateDefine(),
    svelte(),
    renderBlockingApp(),
    staticPages(),
    cloudflareBeacon(),
  ],
});
