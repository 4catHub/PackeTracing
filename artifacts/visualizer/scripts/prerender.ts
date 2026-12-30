import fs from "node:fs";
import path from "node:path";
import { createServer } from "vite";
import { getMetaTags, type SeoInfo } from "../src/lib/seo";

const rootDir = path.resolve(import.meta.dirname, "..");
const outputDir = path.join(rootDir, "dist/public");
const template = fs.readFileSync(path.join(outputDir, "index.html"), "utf8");
if (!template.includes("<!--ssg-outlet-->") || !template.includes("<!--seo-outlet-->")) {
  throw new Error("Expected Vite output to contain SSG and SEO placeholders.");
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const vite = await createServer({
  configFile: path.join(rootDir, "vite.config.ts"),
  root: rootDir,
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
});

try {
  const { renderPage } = await vite.ssrLoadModule("/src/entry-server.tsx") as {
    renderPage: (path: string) => Promise<string>;
  };
  const { allPublicPaths, getSeo, getStructuredData } = await vite.ssrLoadModule("/src/lib/seo.ts") as {
    allPublicPaths: () => string[];
    getSeo: (path: string) => SeoInfo;
    getStructuredData: (path: string) => unknown[];
  };

  function makeHead(urlPath: string): string {
    const seo = getSeo(urlPath);
    const content = [
      `<title>${escapeHtml(seo.title)}</title>`,
      ...getMetaTags(seo).flatMap(([key, name, value]) => value === undefined ? [] : [
        `<meta ${key}="${name}" content="${escapeHtml(value)}" />`,
      ]),
    ];
    if (seo.canonical) {
      content.push(`<link rel="canonical" href="${escapeHtml(seo.canonical)}" />`);
    }
    const json = getStructuredData(urlPath);
    if (json.length) content.push(`<script type="application/ld+json" data-packetracing-jsonld="true">${JSON.stringify(json).replace(/</g, "\\u003c")}</script>`);
    return content.join("\n    ");
  }

  async function renderDocument(route: string, documentTemplate: string): Promise<string> {
    const rendered = await renderPage(route);
    if (!rendered.includes("<h1") || !rendered.includes("</h1>")) {
      throw new Error(`SSG rendered no page heading for ${route}`);
    }
    if (route.includes("/api-gateway") && !rendered.includes("Token Bucket")) {
      throw new Error("API Gateway explanatory content missing from initial HTML");
    }
    const html = documentTemplate
      .replace("<!--seo-outlet-->", () => makeHead(route))
      .replace('<div id="root"><!--ssg-outlet--></div>', () => `<div id="root" data-ssg="true">${rendered}</div>`);
    if (html.includes("<!--ssg-outlet-->")) throw new Error(`Failed to inject SSR HTML for ${route}`);
    return html;
  }

  const pages = allPublicPaths();
  if (new Set(pages).size !== pages.length) throw new Error("Duplicate content routes");
  for (const route of pages) {
    const destination = route === "/" ? path.join(outputDir, "index.html")
      : path.join(outputDir, route.slice(1), "index.html");
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    const html = await renderDocument(route, template);
    fs.writeFileSync(destination, html, "utf8");
    // Directory-index hosts and clean-URL (.html) hosts resolve routes differently.
    // Both representations have the same canonical URL and identical content.
    if (route !== "/") fs.writeFileSync(path.join(outputDir, route.slice(1) + ".html"), html, "utf8");
  }
  const errorTemplate = template.replace(/<!--tracking-start-->[\s\S]*?<!--tracking-end-->/, "");
  fs.writeFileSync(path.join(outputDir, "404.html"), await renderDocument("/404.html", errorTemplate), "utf8");
  console.log(`[SSG] Generated ${pages.length} pages plus 404.html`);
} finally {
  await vite.close();
}
