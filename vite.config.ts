import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { mdsvex } from "mdsvex";
import { defineConfig, type Plugin } from "vite";
import { isHiddenFixture } from "./src/lib/fixtures.ts";
import { katexOptions } from "./src/lib/markdown.ts";
import { formatTitle, pages, routes } from "./src/lib/pages.ts";

const origin = "https://athaurian.github.io";
const buildDate = new Date().toISOString().slice(0, 10);

// The palette is stored in one file. Inline it into the shell so the first paint is themed.
function inlinePalette(): Plugin {
  const palettePath = fileURLToPath(new URL("./src/styles/palette.css", import.meta.url));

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
function cloudflareBeacon(): Plugin {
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
function buildDateDefine(): Plugin {
  return {
    name: "build-date-define",
    enforce: "pre",
    transform(code, id) {
      if (!id.endsWith(".svelte")) return;
      return code.replaceAll("__BUILD_DATE__", JSON.stringify(buildDate));
    },
  };
}

function escapeHtml(value: string) {
  const entities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
  };

  return String(value).replace(/[&<>"]/g, (character) => entities[character]);
}

const noscriptSeparator =
  '<span aria-hidden="true" style="display: inline-block; width: 1px; height: 0.9em; margin: 0 0.5em; background: currentColor; opacity: 0.35; vertical-align: -0.08em"></span>';

function noscriptBlock(inner: string) {
  return `<noscript>
      <div style="max-width: 66ch; margin: 2rem auto; padding: 0 1rem; color: var(--color-text-secondary)">
        ${inner}
      </div>
    </noscript>`;
}

interface PageMeta {
  title: string;
  description: string;
  path: string;
  canonical?: boolean;
  noindex?: boolean;
  noscript?: string;
}

function withPageMeta(
  html: string,
  { title, description, path, canonical = true, noindex = false, noscript }: PageMeta,
): string {
  const fullTitle = escapeHtml(formatTitle(title));
  // Meta tags cannot show math, so keep the TeX source without its delimiters.
  const safeDescription = escapeHtml(description.replace(/\$([^$]+)\$/g, "$1"));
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

function sitemap(paths: string[]) {
  const urls = paths.map((path) => `  <url><loc>${origin}/${path}</loc></url>`).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

// Vite drops unknown attributes from the entry script: restore blocking=render
// so the view-transition snapshot waits for Svelte to mount the avatar.
function renderBlockingApp(): Plugin {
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

interface WritingEntry {
  slug: string;
  title: string;
  description: string;
}

// The build emits a shell per post, so it reads the frontmatter without the mdsvex pipeline.
function readWritingPosts(): WritingEntry[] {
  const directory = fileURLToPath(new URL("./src/content/writing", import.meta.url));
  if (!existsSync(directory)) return [];

  return readdirSync(directory)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const source = readFileSync(join(directory, file), "utf8");
      const start = source.indexOf("---");
      const end = source.indexOf("\n---", start + 3);
      const frontmatter = start === 0 && end !== -1 ? source.slice(3, end) : "";
      const lines = frontmatter.split("\n");
      const field = (key: string) => {
        const line = lines.find((entry) => entry.startsWith(`${key}:`));
        return line
          ?.slice(key.length + 1)
          .trim()
          .replace(/^["']|["']$/g, "");
      };
      const slug = file.slice(0, -".md".length);
      return {
        slug,
        title: field("title") ?? slug,
        description: field("description") ?? "",
        draft: field("draft") === "true",
      };
    })
    .filter((post) => !post.draft && !isHiddenFixture(post.slug))
    .map((post) => ({ slug: post.slug, title: post.title, description: post.description }))
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

// GitHub Pages serves static files, so emit a copy of the shell for each route.
function staticPages(): Plugin {
  return {
    name: "static-pages",
    apply: "build",
    enforce: "post",
    generateBundle(_options, bundle) {
      const index = bundle["index.html"];
      if (index?.type !== "asset") return;

      const html = String(index.source);
      const noscriptByRoute: Record<string, string> = {
        about: `<p><strong style="color: var(--color-text-primary)">About</strong>: CS undergrad at Universitas Indonesia, making things for my own use.</p>
        <p><a href="/" style="color: inherit">Home</a>${noscriptSeparator}<a href="https://github.com/athaurian" style="color: inherit">GitHub</a></p>`,
        projects: `<p><strong style="color: var(--color-text-primary)">Projects</strong>: <a href="https://athaurian.github.io/dotfiles/" style="color: inherit">dotfiles</a>, <a href="https://github.com/athaurian/forge" style="color: inherit">forge</a>, <a href="https://athaurian.github.io/calpdf/" style="color: inherit">calpdf</a>.</p>
        <p><a href="/" style="color: inherit">Home</a>${noscriptSeparator}<a href="/about/" style="color: inherit">About</a></p>`,
        writing: `<p><strong style="color: var(--color-text-primary)">Writing</strong>: <a href="/" style="color: inherit">Home</a>.</p>`,
      };
      const entries = routes.map((route) => ({
        path: route.path.slice(1),
        title: route.title,
        description: route.description,
        noscript: noscriptBlock(noscriptByRoute[route.name]),
      }));

      for (const post of readWritingPosts()) {
        entries.push({
          path: `writing/${post.slug}/`,
          title: post.title,
          description: post.description,
          noscript: noscriptBlock(
            '<p><strong style="color: var(--color-text-primary)">' +
              escapeHtml(post.title) +
              "</strong>: " +
              escapeHtml(post.description) +
              '</p>\n        <p><a href="/writing/" style="color: inherit">Writing</a>' +
              noscriptSeparator +
              '<a href="/" style="color: inherit">Home</a></p>',
          ),
        });
      }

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
    mdsvex({
      extensions: [".md"],
      heading_ids: true,
      math: { renderer: "katex", options: katexOptions },
      highlight: {},
    }),
    svelte({ extensions: [".svelte", ".md"] }),
    renderBlockingApp(),
    staticPages(),
    cloudflareBeacon(),
  ],
});
