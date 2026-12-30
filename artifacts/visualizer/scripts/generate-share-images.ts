import fs from "node:fs/promises";
import path from "node:path";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import type { Page } from "playwright-core";
import { launchShareBrowser } from "./share-browser";
import { allPublicPaths, getSeo, SHARE_WIDTH, SHARE_HEIGHT, SITE_NAME } from "../src/lib/seo";

const dir = path.resolve(import.meta.dirname, "../dist/public");
const fontDir = path.dirname(fileURLToPath(import.meta.resolve("@fontsource/noto-sans-kr/400.css")));
const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml",
  ".jpg": "image/jpeg", ".webp": "image/webp", ".woff": "font/woff", ".woff2": "font/woff2",
  ".ttf": "font/ttf", ".otf": "font/otf", ".json": "application/json",
};

// Serve the exact built HTML and assets on loopback; no analytics, ads or
// remote font requests are needed to generate a deterministic share card.
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
    const font = pathname.startsWith("/__share-font/");
    const root = font ? fontDir : dir;
    const relative = font ? pathname.slice("/__share-font/".length) : pathname.slice(1);
    let filename = path.resolve(root, relative);
    if (filename !== root && !filename.startsWith(root + path.sep)) throw new Error("Invalid path");
    if ((await fs.stat(filename)).isDirectory()) filename = path.join(filename, "index.html");
    const body = await fs.readFile(filename);
    res.writeHead(200, { "Content-Type": mime[path.extname(filename)] ?? "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise<void>((resolve, reject) => {
  server.once("error", reject);
  server.listen(0, "127.0.0.1", () => resolve());
});
const address = server.address();
if (!address || typeof address === "string") throw new Error("Could not start preview server");
const origin = `http://127.0.0.1:${address.port}`;

const smoke = process.argv.includes("--smoke");

async function capture(page: Page, route: string) {
  const pageErrors: string[] = [];
  const failedAssets: string[] = [];
  const onPageError = (error: Error) => pageErrors.push(error.message.slice(0, 500));
  const onResponse = (response: import("playwright-core").Response) => {
    if (response.url().startsWith(origin + "/") && response.status() >= 400) failedAssets.push(`${response.status()} ${new URL(response.url()).pathname}`);
  };
  const onRequestFailed = (request: import("playwright-core").Request) => {
    if (request.url().startsWith(origin + "/")) failedAssets.push(`${request.failure()?.errorText ?? "failed"} ${new URL(request.url()).pathname}`);
  };
  page.on("pageerror", onPageError);
  page.on("response", onResponse);
  page.on("requestfailed", onRequestFailed);
  try {
    await captureVisualization(page, route, !smoke);
  } catch (cause) {
    const diagnostics = await page.evaluate(() => ({
      title: document.title, readyState: document.readyState,
      heading: document.querySelector("h1")?.textContent?.slice(0, 120),
      panel: !!document.querySelector('[data-testid="visualization-panel"]'),
      visualizationReady: !!document.querySelector('[data-testid="visualization-ready"]'),
    })).catch(() => ({ unavailable: true }));
    throw new Error(`Share image failed for ${route}; DOM=${JSON.stringify(diagnostics)}; page errors=${JSON.stringify(pageErrors.slice(0, 8))}; failed local assets=${JSON.stringify(failedAssets.slice(0, 8))}`, { cause });
  } finally {
    page.off("pageerror", onPageError);
    page.off("response", onResponse);
    page.off("requestfailed", onRequestFailed);
  }
}

async function captureVisualization(page: Page, route: string, writeImage: boolean) {
  const seo = getSeo(route);
  const response = await page.goto(origin + route, { waitUntil: "domcontentloaded" });
  if (!response?.ok()) throw new Error(`Cannot load ${route}`);
  await page.addStyleTag({ url: origin + "/__share-font/400.css" });
  await page.addStyleTag({ url: origin + "/__share-font/700.css" });
  await page.addStyleTag({ content: `
    body { font-family: 'Noto Sans KR', sans-serif !important; }
    #root > div > header { position: static !important; visibility: hidden !important; }
  ` });
  const panel = page.getByTestId("visualization-panel");
  await panel.waitFor({ state: "attached", timeout: 10000 });
  await panel.scrollIntoViewIfNeeded({ timeout: 10000 });
  await panel.getByTestId("visualization-ready").waitFor({ state: "visible", timeout: 20000 });
  const representativeFrame = panel.locator("[data-og-frame]");
  if (await representativeFrame.count()) await representativeFrame.click({ timeout: 10000 });
  // Wait for the real lazy component, its fonts, and its entry animation.
  await page.evaluate(async () => {
    await document.fonts.ready;
    await document.fonts.load("700 31px 'Noto Sans KR'", document.querySelector("h1")?.textContent ?? "");
  });
  await page.waitForTimeout(450);
  const box = await panel.boundingBox();
  if (!box || box.width < 100 || box.height < 100) throw new Error(`Empty visualization: ${route}`);
  // Prefer a complete map/scene over a panel containing controls, traces and
  // lengthy details. A content creator may mark a more suitable real region
  // with data-og-focus. Ignore icon-sized SVGs.
  const focus = await panel.evaluate((element) => {
    const selectors = [
      "[data-og-focus]", "figure[aria-labelledby]", "[data-testid$='-map']",
      "[data-testid$='-canvas']", "[data-testid$='-scene']", "[data-og-topology]", ".readable-diagram",
      "svg[role='img']", "canvas", "svg",
    ];
    for (const selector of selectors) {
      for (const candidate of element.querySelectorAll<HTMLElement | SVGElement>(selector)) {
        const bounds = candidate.getBoundingClientRect();
        if (bounds.width >= element.clientWidth * 0.55 && bounds.height >= 130 &&
            (selector === "[data-og-focus]" || bounds.top < element.getBoundingClientRect().top + 1200)) {
          candidate.setAttribute("data-share-capture-target", "true");
          return true;
        }
      }
    }
    return false;
  });
  const target = focus ? panel.locator("[data-share-capture-target]") : panel;
  const full = await target.screenshot({ animations: "disabled", timeout: 20000 });
  // Compose a fixed-size OG card from the actual visualization, never a
  // substituted diagram. For very tall panels focus on the first scene.
  const bytes = await page.evaluate(async ({ data, title, category, site, width, height, focus }) => {
    const img = new Image();
    img.src = "data:image/png;base64," + data;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#f3f5f8";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#18253b";
    ctx.font = "700 20px 'Noto Sans KR', sans-serif";
    ctx.fillText(site + "  ·  " + category, 30, 31);
    let fontSize = 31;
    do { ctx.font = `700 ${fontSize--}px 'Noto Sans KR', sans-serif`; }
    while (ctx.measureText(title).width > width - 60 && fontSize > 15);
    ctx.fillText(title, 30, 75, width - 60);
    const availableW = width - 40;
    const availableH = height - 110;
    const scale = Math.min(availableW / img.width, availableH / (focus ? img.height : Math.min(img.height, img.width * 0.70)));
    const cropHeight = Math.min(img.height, availableH / scale);
    const w = img.width * scale;
    const h = cropHeight * scale;
    ctx.fillStyle = "#fff";
    ctx.fillRect(20, 92, availableW, availableH);
    ctx.drawImage(img, 0, 0, img.width, cropHeight, (width - w) / 2, 92 + (availableH - h) / 2, w, h);
    return canvas.toDataURL("image/png").split(",")[1];
  }, { data: full.toString("base64"), title: seo.shareTitle, category: seo.category ?? "", site: SITE_NAME, width: SHARE_WIDTH, height: SHARE_HEIGHT, focus });
  const png = Buffer.from(bytes, "base64");
  if (png.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a" || png.readUInt32BE(16) !== SHARE_WIDTH || png.readUInt32BE(20) !== SHARE_HEIGHT) {
    throw new Error("Rendered OG image is not a valid PNG with the expected dimensions");
  }
  if (writeImage) {
    const filename = path.join(dir, seo.image.path.slice(1));
    await fs.mkdir(path.dirname(filename), { recursive: true });
    await fs.writeFile(filename, png);
  }
  console.log(`[OG${writeImage ? "" : " smoke"}] ${route}`);
}

const articleRoutes = allPublicPaths().filter((route) => getSeo(route).ogType === "article");
// The first three article routes also exercise the screenshot worker pool in
// CI's minimal Linux container. Smoke captures are not written to dist.
const routes = smoke ? articleRoutes.slice(0, 3) : articleRoutes;
let session: Awaited<ReturnType<typeof launchShareBrowser>> | undefined;
try {
  session = await launchShareBrowser();
  const context = await session.browser.newContext({
    viewport: { width: 1280, height: 1100 },
    deviceScaleFactor: 1,
    colorScheme: "light",
    reducedMotion: "reduce",
    locale: "ko-KR",
    serviceWorkers: "block",
  });
  await context.route("**/*", async (request) => {
    const url = request.request().url();
    if (url.startsWith(origin + "/") || url.startsWith("data:") || url.startsWith("blob:")) await request.continue();
    else await request.abort();
  });
  // One context, a small bounded pool of tabs, and fail the build on any
  // missing image rather than silently deploying the common logo.
  let index = 0;
  const results = await Promise.allSettled(Array.from({ length: 3 }, async () => {
    const page = await context.newPage();
    try {
      for (;;) {
        const route = routes[index++];
        if (!route) break;
        await capture(page, route);
      }
    } finally { await page.close(); }
  }));
  const errors = results.filter((result) => result.status === "rejected");
  if (errors.length) throw new AggregateError(errors.map((result) => result.reason), "Share image generation failed");
  console.log(`[OG] ${smoke ? "Checked (without writing)" : "Generated"} ${routes.length} ${SHARE_WIDTH}×${SHARE_HEIGHT} visualization snapshots`);
} finally {
  try { await session?.close(); } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}
