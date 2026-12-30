import { contentCatalog, findCatalogItem } from "../data/catalog";
import type { Category } from "../data/content/content-types";
import { CATEGORIES, CONTENT_CATEGORIES, categoryForPath, contentPath } from "../data/content/categories";

import { getLearningIntroduction } from "../data/content/learning-introductions";
import { getContentReferences } from "../data/content/references";

export const SITE_ORIGIN = "https://packetracing.4d4cat.com";
export const SITE_NAME = "PackeTracing";
export const SHARE_WIDTH = 1200;
export const SHARE_HEIGHT = 630;
const DEFAULT_IMAGE = "/logo.png";
const SITE_ID = `${SITE_ORIGIN}/#website`;

export type SeoInfo = {
  title: string;
  description: string;
  robots: string;
  canonical?: string;
  ogType: "website" | "article";
  shareTitle: string;
  image: { path: string; width: number; height: number; alt: string };
  category?: string;
};

const homeDescription = "네트워크·분산 시스템·보안·소프트웨어 장애·알고리즘의 실행 흐름과 SaaS·프레임워크 아키텍처의 기능 구조를 시각화 및 기술 해설로 학습합니다.";

const categoryDescriptions: Record<Category, string> = {
  workflow: "네트워크, API, 데이터베이스, 분산 시스템의 실제 처리 흐름과 단계별 기술 설명을 살펴봅니다.",
  attack: "PHP 등 보안 취약점의 원인, 공격 과정과 조치 방법을 단계별로 학습합니다.",
  failure: CONTENT_CATEGORIES.failure.description,
  algorithm: "정렬, 탐색, 자료구조, 그래프 알고리즘의 실행 순서, 복잡도와 적용 사례를 시각화로 학습합니다.",
  architecture: "기존 SaaS, 프레임워크와 플랫폼의 기능 구조 및 국내외 활용 사례를 시각적으로 탐색합니다.",
};

export function allPublicPaths(): string[] {
  return [
    "/", ...CATEGORIES.map((category) => `/category/${CONTENT_CATEGORIES[category].path}`),
    ...contentCatalog.map((item) => contentPath(item.category, item.slug)),
    "/about", "/contact", "/privacy",
  ];
}

function detailFor(path: string) {
  return findCatalogItem(path);
}

export function shareImagePath(path: string): string {
  return `/og${path}.png`;
}

function defaultImage() {
  return { path: DEFAULT_IMAGE, width: 1254, height: 1254, alt: `${SITE_NAME} 로고` };
}

function descriptionFor(item: (typeof contentCatalog)[number]): string {
  return getLearningIntroduction(item.slug) || item.subtitle;
}

export function getSeo(pathname: string): SeoInfo {
  const path = pathname.replace(/\/+$/, "") || "/";
  const base = { robots: "index, follow, max-image-preview:large", image: defaultImage() };
  if (path === "/") return {
    ...base, title: `${SITE_NAME} - 시스템 흐름·알고리즘·아키텍처 시각화`, shareTitle: `${SITE_NAME} - 시스템 흐름·알고리즘·아키텍처 시각화`,
    description: homeDescription, canonical: `${SITE_ORIGIN}/`, ogType: "website",
  };
  const listCategory = path.startsWith("/category/") ? categoryForPath(path.slice("/category/".length)) : undefined;
  if (listCategory) return {
    ...base,
    title: `${CONTENT_CATEGORIES[listCategory].label} 학습 | ${SITE_NAME}`, shareTitle: `${CONTENT_CATEGORIES[listCategory].label} 학습`,
    description: categoryDescriptions[listCategory],
    canonical: `${SITE_ORIGIN}${path}`, ogType: "website",
  };
  const item = detailFor(path);
  if (item) {
    return {
      ...base, title: `${item.title} ${item.category === "architecture" ? "기능 구조" : "동작 원리"} | ${SITE_NAME}`,
      description: descriptionFor(item), canonical: `${SITE_ORIGIN}${path}`, ogType: "article",
      shareTitle: item.title, category: CONTENT_CATEGORIES[item.category].label,
      image: { path: shareImagePath(path), width: SHARE_WIDTH, height: SHARE_HEIGHT, alt: `${item.title} 시각화 스냅샷` },
    };
  }
  const staticPages: Record<string, { title: string; description: string }> = {
    "/about": { title: `서비스 소개 | ${SITE_NAME}`, description: "PackeTracing의 제작 목적, 시각화 학습 방식과 콘텐츠 관리 원칙을 안내합니다." },
    "/contact": { title: `문의 및 오류 제보 | ${SITE_NAME}`, description: "PackeTracing 사용 중 발견한 오류와 기술 설명의 개선 의견을 전달하는 방법을 안내합니다." },
    "/privacy": { title: `개인정보처리방침 | ${SITE_NAME}`, description: "PackeTracing의 브라우저 저장, Google Analytics 및 광고 관련 개인정보 처리 안내입니다." },
  };
  if (staticPages[path]) return { ...base, ...staticPages[path], shareTitle: staticPages[path].title.split(" | ")[0], canonical: `${SITE_ORIGIN}${path}`, ogType: "website" };
  return { title: `페이지를 찾을 수 없습니다 | ${SITE_NAME}`, description: "요청한 학습 콘텐츠를 찾을 수 없습니다.", robots: "noindex, follow", ogType: "website", shareTitle: "페이지를 찾을 수 없습니다", image: defaultImage() };
}

export function getStructuredData(pathname: string): unknown[] {
  const path = pathname.replace(/\/+$/, "") || "/";
  const seo = getSeo(path);
  if (!seo.canonical) return [];
  const context = "https://schema.org";
  if (path === "/") return [{
    "@context": context, "@type": "WebSite", "@id": SITE_ID, name: SITE_NAME,
    url: `${SITE_ORIGIN}/`, description: seo.description, inLanguage: "ko",
  }];
  const item = detailFor(path);
  const crumbs = [{ "@type": "ListItem", position: 1, name: "홈", item: `${SITE_ORIGIN}/` }];
  if (item) {
    const { path: categoryPath, label } = CONTENT_CATEGORIES[item.category];
    crumbs.push({ "@type": "ListItem", position: 2, name: label, item: `${SITE_ORIGIN}/category/${categoryPath}` });
  }
  crumbs.push({ "@type": "ListItem", position: crumbs.length + 1,
    name: seo.shareTitle, item: seo.canonical });
  const breadcrumb = { "@context": context, "@type": "BreadcrumbList", itemListElement: crumbs };
  if (item) return [breadcrumb, {
    "@context": context, "@type": ["Article", "TechArticle"], "@id": `${seo.canonical}#article`,
    headline: item.title, description: seo.description, url: seo.canonical,
    mainEntityOfPage: { "@type": "WebPage", "@id": seo.canonical },
    isPartOf: { "@id": SITE_ID },
    inLanguage: "ko", articleSection: seo.category, keywords: item.tags.join(", "),
    image: { "@type": "ImageObject", url: `${SITE_ORIGIN}${seo.image.path}`, width: seo.image.width, height: seo.image.height },
    publisher: { "@type": "Organization", name: SITE_NAME, url: `${SITE_ORIGIN}/`, logo: `${SITE_ORIGIN}${DEFAULT_IMAGE}` },
    citation: getContentReferences(item).map(({ url }) => url),
  }];
  const category = path.startsWith("/category/") ? categoryForPath(path.slice("/category/".length)) : undefined;
  const page = {
    "@context": context, "@type": category ? "CollectionPage" : "WebPage",
    "@id": seo.canonical, url: seo.canonical, name: seo.shareTitle, description: seo.description,
    inLanguage: "ko", isPartOf: { "@id": SITE_ID },
  };
  return [breadcrumb, category ? {
    ...page,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: contentCatalog.filter((entry) => entry.category === category).map((entry, index) => ({
        "@type": "ListItem", position: index + 1, name: entry.title,
        url: `${SITE_ORIGIN}${contentPath(entry.category, entry.slug)}`,
      })),
    },
  } : page];
}

// Keep prerendered HTML and SPA navigation exactly in sync.
export function getMetaTags(seo: SeoInfo): ["name" | "property", string, string | undefined][] {
  const image = `${SITE_ORIGIN}${seo.image.path}`;
  return [
    ["name", "description", seo.description],
    ["name", "robots", seo.robots],
    ["property", "og:title", seo.shareTitle],
    ["property", "og:description", seo.description],
    ["property", "og:type", seo.ogType],
    ["property", "og:url", seo.canonical],
    ["property", "og:site_name", SITE_NAME],
    ["property", "og:locale", "ko_KR"],
    ["property", "og:image", image],
    ["property", "og:image:secure_url", image],
    ["property", "og:image:type", "image/png"],
    ["property", "og:image:width", String(seo.image.width)],
    ["property", "og:image:height", String(seo.image.height)],
    ["property", "og:image:alt", seo.image.alt],
    ["property", "article:section", seo.category],
    ["name", "twitter:card", seo.ogType === "article" ? "summary_large_image" : "summary"],
    ["name", "twitter:title", seo.shareTitle],
    ["name", "twitter:description", seo.description],
    ["name", "twitter:image", image],
    ["name", "twitter:image:alt", seo.image.alt],
  ];
}

function setMeta(key: "name" | "property", tagName: string, content?: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${key}="${tagName}"]`);
  if (!content) { element?.remove(); return; }
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(key, tagName);
    document.head.appendChild(element);
  }
  element.content = content;
}

export function applySeoToDocument(path: string): void {
  const seo = getSeo(path);
  document.title = seo.title;
  document.documentElement.lang = "ko";
  for (const [key, name, content] of getMetaTags(seo)) setMeta(key, name, content);
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!seo.canonical) canonical?.remove();
  else {
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = seo.canonical;
  }
  document.head.querySelectorAll('script[data-packetracing-jsonld]').forEach((element) => element.remove());
  const data = getStructuredData(path);
  if (data.length) {
    const element = document.createElement("script");
    element.type = "application/ld+json";
    element.dataset.packetracingJsonld = "true";
    element.textContent = JSON.stringify(data).replace(/</g, "\\u003c");
    document.head.appendChild(element);
  }
}
