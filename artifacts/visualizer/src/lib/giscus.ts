import type { GiscusProps } from "@giscus/react";

// The canonical repository is deliberately fixed; a contributor's fork must
// never become the production comment store.
const REPOSITORY = {
  repo: "4catHub/PackeTracing",
  repoId: "R_kgDOTJLkrg",
} as const;

type GiscusConfig = {
  repository: Pick<GiscusProps, "repo" | "repoId" | "category" | "categoryId">;
  effectiveDate: string;
};

function read(env: Record<string, unknown>, key: string): string {
  const value = env[key];
  return typeof value === "string" ? value.trim() : "";
}

export function resolveGiscusEffectiveDate(env: Record<string, unknown>): string | null {
  const effectiveDate = read(env, "VITE_GISCUS_EFFECTIVE_DATE");
  if (!effectiveDate) return null;
  const parsedDate = new Date(effectiveDate);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(effectiveDate) || Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== effectiveDate) {
    throw new Error("VITE_GISCUS_EFFECTIVE_DATE must be a valid date (YYYY-MM-DD)");
  }
  return effectiveDate;
}

export function resolveGiscusConfig(env: Record<string, unknown>): GiscusConfig | null {
  const enabled = read(env, "VITE_GISCUS_ENABLED");
  if (!enabled || enabled === "false") return null;
  if (enabled !== "true") throw new Error("VITE_GISCUS_ENABLED must be true or false");

  const category = read(env, "VITE_GISCUS_CATEGORY");
  const categoryId = read(env, "VITE_GISCUS_CATEGORY_ID");
  const effectiveDate = resolveGiscusEffectiveDate(env);
  if (!category || !/^DIC_[\w-]+$/.test(categoryId)) {
    throw new Error("Enabled giscus requires VITE_GISCUS_CATEGORY and VITE_GISCUS_CATEGORY_ID from giscus.app");
  }
  if (!effectiveDate) {
    throw new Error("Enabled giscus requires VITE_GISCUS_EFFECTIVE_DATE in YYYY-MM-DD format");
  }

  return { repository: { ...REPOSITORY, category, categoryId }, effectiveDate };
}

export const GISCUS_CONFIG = resolveGiscusConfig(import.meta.env ?? {});
export const GISCUS_EFFECTIVE_DATE = resolveGiscusEffectiveDate(import.meta.env ?? {});
