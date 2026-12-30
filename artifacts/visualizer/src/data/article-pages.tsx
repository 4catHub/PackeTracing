import { lazy, type ComponentType, type LazyExoticComponent } from "react";
import { findCatalogItem, type CatalogItem } from "./catalog";
import type { ContentItem } from "./content/content-types";

const sources = import.meta.glob<Record<string, unknown>>("./content/{workflows,algorithms,attacks,failures,architectures}/*.ts");
type PageModule = { default: ComponentType };
const pending = new Map<string, Promise<PageModule>>();
const resolved = new Map<string, ComponentType>();
const lazyPages = new Map<string, LazyExoticComponent<ComponentType>>();

function loadArticlePage(entry: CatalogItem): Promise<PageModule> {
  const source = entry.source;
  const existing = pending.get(source);
  if (existing) return existing;
  const load = sources[source];
  if (!load) throw new Error(`No registered article module: ${source}`);
  const promise = Promise.all([import("../pages/Detail"), load()]).then(([{ default: Detail }, module]) => {
    const item = Object.values(module).find((value): value is ContentItem => {
      if (!value || typeof value !== "object") return false;
      const candidate = value as Partial<ContentItem>;
      return candidate.slug === entry.slug && candidate.category === entry.category &&
        typeof candidate.description === "string" && Array.isArray(candidate.examples);
    });
    if (!item) throw new Error(`Article export missing: ${source}`);
    const Page = () => <Detail item={item} />;
    resolved.set(source, Page);
    return { default: Page };
  });
  pending.set(source, promise);
  return promise;
}

// SSR and direct browser visits preload the exact article BEFORE render or
// hydration, so the complete prerendered text is never replaced by a spinner.
export async function preloadArticlePage(path: string): Promise<void> {
  const entry = findCatalogItem(path);
  if (entry) await loadArticlePage(entry);
}

// SPA navigation suspends only the detail route; the catalog stays lightweight.
export function articlePageFor(path: string): ComponentType | LazyExoticComponent<ComponentType> | undefined {
  const entry = findCatalogItem(path);
  if (!entry) return;
  const cached = lazyPages.get(entry.source);
  if (cached) return cached;
  const ready = resolved.get(entry.source);
  if (ready) return ready;
  const page = lazy(() => loadArticlePage(entry));
  lazyPages.set(entry.source, page);
  return page;
}
