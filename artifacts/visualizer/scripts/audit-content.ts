import { readdirSync, readFileSync } from "node:fs";
import { getLearningIntroduction } from "../src/data/content/learning-introductions";
import { workflowTopic } from "../src/data/content/workflow-topics";
import { searchCatalog } from "../src/lib/catalog";
import { contentData } from "../src/data/content";
import { contentCatalog } from "../src/data/catalog";
import { CONTENT_CATEGORIES, categoryForPath } from "../src/data/content/categories";
import { VISUALIZER_REGISTRY } from "../src/visualizations/registry";
import { getContentReferences } from "../src/data/content/references";

const keys = new Set<string>();
const errors: string[] = [];
let relatedCount = 0;
// Raw control characters accidentally pasted into JSX can render as stray glyphs.
const visualizationDir = new URL("../src/visualizations/", import.meta.url);
for (const file of readdirSync(visualizationDir)) {
  if (!file.endsWith(".tsx")) continue;
  const source = readFileSync(new URL(file, visualizationDir), "utf8");
  if (/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(source)) {
    errors.push(`Unexpected control character in visualization: ${file}`);
  }
}
const catalogFields = ({ category, slug, title, subtitle, tags }: (typeof contentCatalog)[number] | (typeof contentData)[number]) => ({ category, slug, title, subtitle, tags });
if (JSON.stringify(contentCatalog.map(catalogFields)) !== JSON.stringify(contentData.map(catalogFields))) {
  errors.push("Lightweight catalog is stale; run scripts/generate-catalog.ts");
}
for (const item of contentData) {
  const key = `${item.category}:${item.slug}`;
  if (keys.has(key)) errors.push(`Duplicate content: ${key}`);
  keys.add(key);
  if (!item.title.trim() || !item.subtitle.trim() || !item.description.trim() || !item.examples.length) {
    errors.push(`Missing required explanatory content: ${key}`);
  }
  if (!item.keyTakeaways?.length) {
    errors.push(`Missing key takeaways: ${key}`);
  }
  if (item.category === "workflow" && !workflowTopic(item.slug)) errors.push(`Missing workflow discovery topic: ${key}`);
  const intro = getLearningIntroduction(item.slug);
  if (intro.length < 30 || intro.length > 260 || /\*\*|\x60|\n|^#/.test(intro)) errors.push(`Missing or invalid plain introduction: ${key}`);
  const visibleCopy = [item.title, item.subtitle, intro, item.description, ...item.keyTakeaways, ...(item.steps ?? []), ...item.examples, ...(item.related ?? []).map(related => related.relation)].join("\n");
  const typo = visibleCopy.match(/매커니즘|컨텐츠|캐쉬|최대값|최소값|데이타|되었읍니다|[�]/u);
  if (typo) errors.push(`Review spelling or encoding: ${key} -> ${typo[0]}`);
  const references = getContentReferences(item);
  if (item.category === "failure" && (!item.steps?.length || !references.length)) {
    errors.push(`Failure needs stages and references: ${key}`);
  }
  if (item.category === "architecture") {
    if (item.steps?.length) {
      errors.push(`Architecture must not use sequential steps: ${key}`);
    }
    if (!item.adoptionCases?.length) {
      errors.push("Architecture needs sourced adoption cases: " + key);
    }
    if (!references.length) {
      errors.push("Architecture needs public documentation references: " + key);
    }
    for (const [index, adoption] of (item.adoptionCases ?? []).entries()) {
      if (![adoption.region, adoption.organization, adoption.useCase, adoption.sourceTitle].every((field) => field.trim()) ||
          !/^https:\/\/[^\s]+$/.test(adoption.sourceUrl) || !/^\d{4}-\d{2}-\d{2}$/.test(adoption.verifiedAt)) {
        errors.push("Invalid architecture adoption case: " + key + " #" + (index + 1));
      }
    }
  }
  for (const reference of references) {
    if (!reference.title.trim() || !/^https:\/\/[^\s]+$/.test(reference.url)) {
      errors.push(`Invalid reference: ${key}`);
    }
  }
  const path = CONTENT_CATEGORIES[item.category].path;
  if (!VISUALIZER_REGISTRY[path]?.[item.slug]) errors.push(`No visualization: ${key}`);
}
for (const item of contentData) {
  for (const rel of item.related ?? []) {
    relatedCount++;
    if (!keys.has(`${rel.category}:${rel.slug}`)) {
      errors.push(`Broken related link: ${item.slug} -> ${rel.category}:${rel.slug}`);
    }
  }
}
for (const [path, components] of Object.entries(VISUALIZER_REGISTRY)) {
  for (const slug of Object.keys(components)) {
    const category = categoryForPath(path);
    if (!keys.has(`${category}:${slug}`)) errors.push(`Unlinked visualization: ${path}/${slug}`);
  }
}
for (const [query, slug] of [["웹소켓", "realtime-protocols"], ["도커", "docker-before-after"], ["가상 스레드", "virtual-threads"], ["인덱스", "db-indexing"], ["버블정렬", "bubble-sort"]]) {
  if (!searchCatalog(contentCatalog, query).some(item => item.slug === slug)) errors.push(`Search regression: ${query} -> ${slug}`);
}
if (errors.length) throw new Error(errors.join("\\n"));
console.log(`[Content audit] ${contentData.length} content items, ${relatedCount} related links, all registered`);
