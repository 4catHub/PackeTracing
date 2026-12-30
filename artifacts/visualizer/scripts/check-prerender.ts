import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { allPublicPaths, getSeo, getMetaTags, getStructuredData, SITE_ORIGIN } from "../src/lib/seo";
import { CONTENT_CATEGORIES } from "../src/data/content/categories";

const dir = path.resolve(import.meta.dirname, "../dist/public");
const routes = allPublicPaths();
let count = 0;
const snapshotHashes = new Set<string>();

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function assertMeta(html: string, route: string) {
  const seo = getSeo(route);
  const head = html.split("</head>")[0];
  for (const [key, name, value] of getMetaTags(seo)) {
    const marker = `<meta ${key}="${name}"`;
    const count = head.split(marker + " ").length - 1;
    if (value === undefined ? count !== 0 : count !== 1 || !head.includes(`${marker} content="${escapeHtml(value)}"`)) {
      throw new Error(`Missing, duplicate or incorrect metadata ${name}: ${route}`);
    }
  }
  const json = head.match(/<script type="application\/ld\+json" data-packetracing-jsonld="true">([^<]+)<\/script>/)?.[1];
  if (JSON.stringify(json ? JSON.parse(json) : []) !== JSON.stringify(getStructuredData(route))) {
    throw new Error(`Invalid structured data: ${route}`);
  }
  const image = fs.readFileSync(path.join(dir, seo.image.path.slice(1)));
  if (image.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a" ||
      image.readUInt32BE(16) !== seo.image.width || image.readUInt32BE(20) !== seo.image.height) {
    throw new Error(`Missing or invalid OG image dimensions: ${route}`);
  }
  if (seo.ogType === "article") {
    const hash = createHash("sha256").update(image).digest("hex");
    if (snapshotHashes.has(hash)) throw new Error(`Duplicate visualization snapshot: ${route}`);
    snapshotHashes.add(hash);
    const intro = html.match(/<section[^>]*data-testid="intro-section"[^>]*>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/)?.[1];
    if (intro !== escapeHtml(seo.description).replace(/'/g, "&#x27;")) {
      throw new Error(`Share description does not match visible overview: ${route}`);
    }
    if (!html.includes('id="detail-title"') || !/<article\b[^>]*\bclass="detail-content\b[^"]*"[^>]*\baria-labelledby="detail-title"/.test(html)) {
      throw new Error(`Missing semantic article: ${route}`);
    }
  }
}
for (const route of routes) {
  const seo = getSeo(route);
  const pathname = route === "/" ? "index.html" : `${route.slice(1)}/index.html`;
  const html = fs.readFileSync(path.join(dir, pathname), "utf8");
  assertMeta(html, route);
  if (route !== "/" && fs.readFileSync(path.join(dir, route.slice(1) + ".html"), "utf8") !== html) {
    throw new Error(`Clean-URL HTML alias mismatch: ${route}`);
  }
  if (!html.includes('lang="ko"') || !html.includes('data-ssg="true"') || !html.includes("<h1")) {
    throw new Error(`SSG markup missing: ${route}`);
  }
  if (!html.includes(`<link rel="canonical" href="${seo.canonical}"`)) {
    throw new Error(`Canonical mismatch: ${route}`);
  }
  if (!html.includes('name="description"') || !html.includes('name="robots"')) {
    throw new Error(`Meta missing: ${route}`);
  }
  if (seo.ogType === "article") {
    if (!html.includes('data-testid="description-section"') || !html.includes('data-testid="visualization-panel"') || !html.includes('data-testid="reference-section"')) {
      throw new Error(`Detail body missing: ${route}`);
    }
    const sections = ["intro-section", "takeaways-section", "visualization-panel", "description-section", "reference-section"].map(id => html.indexOf(`data-testid="${id}"`));
    if (sections.some((position, i) => position < 0 || (i > 0 && position <= sections[i-1]))) throw new Error(`Reader-first section order mismatch: ${route}`);
    if (html.split('data-testid="comments-section"').length !== 2) {
      throw new Error(`Detail page must render exactly one comments section: ${route}`);
    }
    const removedHeading = /<h[1-6]\b[^>]*>(?:학습 확인|학습 목표|자주 하는 오해|자주 묻는 질문|FAQ|문제 풀이)<\/h[1-6]>/i;
    if (html.includes('data-testid="learning-check"') || removedHeading.test(html)) {
      throw new Error(`Unexpected quiz or FAQ section: ${route}`);
    }
    if (route.startsWith(`/${CONTENT_CATEGORIES.architecture.path}/`) && !html.includes('data-testid="adoption-section"')) {
      throw new Error(`Architecture adoption cases missing: ${route}`);
    }
  } else if (html.includes('data-testid="comments-section"')) {
    throw new Error(`Comments section must only appear on detail pages: ${route}`);
  }
  count++;
}
const ads = fs.readFileSync(path.join(dir, "ads.txt"), "utf8").trim();
if (ads !== "google.com, pub-7964524110042064, DIRECT, f08c47fec0942fa0") {
  throw new Error("ads.txt must match the AdSense publisher configured in index.html");
}
const sitemap = fs.readFileSync(path.join(dir, "sitemap.xml"), "utf8");
const sitemapUrls = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => url);
const expectedUrls = new Set(routes.map((route) => `${SITE_ORIGIN}${route}`));
for (const url of sitemapUrls) {
  if (!expectedUrls.delete(url)) throw new Error(`Unexpected or duplicate sitemap URL: ${url}`);
}
if (expectedUrls.size > 0) {
  throw new Error(`Missing sitemap URLs: ${Array.from(expectedUrls).join(", ")}`);
}
const robots = fs.readFileSync(path.join(dir, "robots.txt"), "utf8");
const sitemapDirectives = robots.split(/\r?\n/).map((line) => line.trim()).filter((line) => /^Sitemap:/i.test(line));
const [sitemapDirective] = sitemapDirectives;
if (sitemapDirectives.length !== 1 || sitemapDirective !== `Sitemap: ${SITE_ORIGIN}/sitemap.xml`) {
  throw new Error(`robots.txt must point to ${SITE_ORIGIN}/sitemap.xml`);
}
const notFound = fs.readFileSync(path.join(dir, "404.html"), "utf8");
assertMeta(notFound, "/404.html");
if (!notFound.includes('content="noindex, follow"')) {
  throw new Error("404 must be noindex");
}
const headerClasses = notFound.match(/<header\b[^>]*\sclass="([^"]*)"/)?.[1].split(/\s+/) ?? [];
if (!headerClasses.includes("sticky") || !headerClasses.includes("top-0")) {
  throw new Error("404 must render the shared sticky header");
}
if (!notFound.includes('id="not-found-heading"') || !notFound.includes(">404</span>")) {
  throw new Error("404 must render the error heading and status code");
}
const hasStylesheet = Array.from(notFound.matchAll(/<link\b[^>]*>/g)).some(([link]) =>
  /\srel="stylesheet"/.test(link) && /\shref="[^"]+\.css"/.test(link),
);
if (!hasStylesheet) {
  throw new Error("404 must link to the built stylesheet");
}
if (notFound.includes('data-testid="comments-section"')) {
  throw new Error("404 must omit the comments section");
}
if (notFound.includes("adsbygoogle") || notFound.includes("googletagmanager")) {
  throw new Error("404 must omit AdSense and Analytics");
}
console.log(`[SSG validation] ${count} routes checked, ${snapshotHashes.size} unique visualization snapshots`);
