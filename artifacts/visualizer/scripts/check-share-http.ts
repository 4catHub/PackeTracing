import fs from "node:fs/promises";
import path from "node:path";
import { preview } from "vite";
import { allPublicPaths, getSeo } from "../src/lib/seo";

const root = path.resolve(import.meta.dirname, "..");
const dir = path.join(root, "dist/public");
process.env.PORT ??= "5000";
process.env.BASE_PATH ??= "/";
const server = await preview({
  configFile: path.join(root, "vite.config.ts"),
  root,
  preview: { host: "127.0.0.1", port: 0, strictPort: true },
});
try {
  const address = server.httpServer.address();
  if (!address || typeof address === "string") throw new Error("No HTTP preview address");
  const origin = `http://127.0.0.1:${address.port}`;
  const routes = allPublicPaths();
  for (const route of routes) {
    // Real HTTP requests with no browser/JS: extensionless URLs must return
    // their own prerendered HTML, not the SPA homepage.
    const response = await fetch(origin + route, {
      headers: { Accept: "text/html", "User-Agent": "OAI-SearchBot" },
    });
    const expected = await fs.readFile(path.join(dir, route.slice(1), "index.html"), "utf8");
    if (!response.ok || !response.headers.get("content-type")?.includes("text/html") ||
        await response.text() !== expected) {
      throw new Error(`Incorrect static HTTP response for ${route}`);
    }
    const image = await fetch(origin + getSeo(route).image.path, { method: "HEAD" });
    if (!image.ok || !image.headers.get("content-type")?.includes("image/png")) {
      throw new Error(`Share image not publicly served for ${route}`);
    }
  }
  const firstDetail = routes.find((route) => getSeo(route).ogType === "article")!;
  const query = await fetch(origin + firstDetail + "?scene=2", { headers: { Accept: "text/html" } });
  if (!query.ok || await query.text() !== await fs.readFile(path.join(dir, firstDetail.slice(1), "index.html"), "utf8")) {
    throw new Error("Query parameters must not change the prerendered share metadata");
  }
  const missing = await fetch(origin + "/missing-prerender-check", { headers: { Accept: "text/html" } });
  if (missing.status !== 404 || !(await missing.text()).includes('content="noindex, follow"')) {
    throw new Error("Missing page must return styled noindex HTTP 404, not the homepage");
  }
  const missingImage = await fetch(origin + "/og/not-a-real-snapshot.png");
  if (missingImage.status !== 404) throw new Error("Missing snapshot must return HTTP 404");
  console.log(`[HTTP validation] ${routes.length} canonical URLs and images, query URLs and real 404 responses checked`);
} finally {
  await new Promise<void>((resolve, reject) => server.httpServer.close(error => error ? reject(error) : resolve()));
}
