import fs from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { contentCatalog } from "../src/data/catalog";

type Chunk = { file: string; imports?: string[]; dynamicImports?: string[] };
const output = path.resolve(import.meta.dirname, "../dist/public");
const manifest = JSON.parse(fs.readFileSync(path.join(output, ".vite/manifest.json"), "utf8")) as Record<string, Chunk>;
const initial = new Set<string>();
function visit(key: string) {
  if (initial.has(key)) return;
  const chunk = manifest[key];
  if (!chunk) throw new Error(`Missing bundle manifest entry: ${key}`);
  initial.add(key);
  for (const dependency of chunk.imports ?? []) visit(dependency);
}
visit("index.html");

const loaded = new Set([...initial].map(key => manifest[key].file).filter(file => file.endsWith(".js")));
let initialBytes = 0;
let initialGzipBytes = 0;
for (const file of loaded) {
  const contents = fs.readFileSync(path.join(output, file));
  initialBytes += contents.length;
  initialGzipBytes += gzipSync(contents).length;
}
// Leave some headroom for additional summaries; detailed article text and its
// renderer must not migrate back into the catalog's initial download.
if (initialBytes > 450_000) throw new Error(`Initial JS budget exceeded: ${initialBytes} bytes (450000 max)`);
for (const item of contentCatalog) {
  const key = "src/data/" + item.source.slice(2);
  if (!manifest[key] || initial.has(key)) {
    throw new Error(`Article must have a lazy manifest entry: ${key}`);
  }
}
for (const key of initial) {
  if (/(?:^|\/|_)(?:Detail|katex)[.\-]/i.test(key)) throw new Error(`Heavy detail dependency in initial load: ${key}`);
}
const chunks = fs.readdirSync(path.join(output, "assets"))
  .filter(file => file.endsWith(".js"))
  .map(file => ({ file, bytes: fs.statSync(path.join(output, "assets", file)).size }))
  .sort((a, b) => b.bytes - a.bytes);
if (!chunks.length) throw new Error("No JavaScript chunks produced");
const largest = chunks[0];
if (largest.bytes > 500_000) throw new Error(`Chunk exceeds Vite's 500 kB budget: ${largest.file} (${largest.bytes} bytes)`);
console.log(`[Bundle] Initial JS: ${initialBytes} bytes (${initialGzipBytes} gzip); largest: ${largest.file} (${largest.bytes} bytes); ${contentCatalog.length} lazy articles; ${chunks.length} chunks within budget`);
