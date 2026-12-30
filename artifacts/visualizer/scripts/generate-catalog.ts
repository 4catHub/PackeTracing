import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { contentData } from "../src/data/content";
import { CONTENT_CATEGORIES } from "../src/data/content/categories";

const dataDir = path.resolve(import.meta.dirname, "../src/data");
const rows = await Promise.all(contentData.map(async (item) => {
  // All registered articles use their slug as the filename except this legacy name.
  const basename = item.slug === "binary-search-lower-upper-bound" ? "binary-search-bounds" : item.slug;
  const source = `./content/${CONTENT_CATEGORIES[item.category].path}/${basename}.ts`;
  const module = await import(pathToFileURL(path.resolve(dataDir, source)).href);
  if (!Object.values(module).includes(item)) {
    throw new Error(`Catalog article source does not export the registered item: ${source}`);
  }
  const { category, slug, title, subtitle, tags } = item;
  return { category, slug, title, subtitle, tags, source };
}));
const output = JSON.stringify(rows, null, 2) + "\n";
const destination = path.join(dataDir, "catalog.generated.json");
const previous = await fs.readFile(destination, "utf8").catch(() => "");
if (previous !== output) await fs.writeFile(destination, output, "utf8");
console.log(`[Catalog] ${rows.length} lightweight entries; article text excluded`);
