import generated from "./catalog.generated.json";
import type { ContentItem } from "./content/content-types";
import { contentPath } from "./content/categories";

export type CatalogItem = Pick<ContentItem, "category" | "slug" | "title" | "subtitle" | "tags"> & { source: string };

// Generated from the ordered contentData catalog at build/dev startup. Do not
// import the full article collection into the initial browser route.
export const contentCatalog = generated as CatalogItem[];
const byPath = new Map(contentCatalog.map((entry) => [contentPath(entry.category, entry.slug), entry]));

export function findCatalogItem(path: string): CatalogItem | undefined {
  return byPath.get(path.replace(/\/+$/, "") || "/");
}
