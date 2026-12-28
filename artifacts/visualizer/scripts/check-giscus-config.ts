import assert from "node:assert/strict";
import { resolveGiscusConfig, resolveGiscusEffectiveDate } from "../src/lib/giscus";

const valid = {
  VITE_GISCUS_ENABLED: "true",
  VITE_GISCUS_CATEGORY: "Comments",
  VITE_GISCUS_CATEGORY_ID: "DIC_test_only",
  VITE_GISCUS_EFFECTIVE_DATE: "2026-12-28",
};

assert.equal(resolveGiscusConfig({}), null);
assert.equal(resolveGiscusConfig({ ...valid, VITE_GISCUS_ENABLED: "false" }), null);
assert.deepEqual(resolveGiscusConfig(valid), {
  repository: { repo: "4catHub/PackeTracing", repoId: "R_kgDOTJLkrg", category: "Comments", categoryId: "DIC_test_only" },
  effectiveDate: "2026-12-28",
});
for (const key of ["VITE_GISCUS_CATEGORY", "VITE_GISCUS_CATEGORY_ID", "VITE_GISCUS_EFFECTIVE_DATE"]) {
  assert.throws(() => resolveGiscusConfig({ ...valid, [key]: "" }), /giscus|GISCUS/i);
}
assert.throws(() => resolveGiscusConfig({ ...valid, VITE_GISCUS_CATEGORY_ID: "INVALID" }));
assert.throws(() => resolveGiscusConfig({ ...valid, VITE_GISCUS_EFFECTIVE_DATE: "2026-02-30" }));
assert.throws(() => resolveGiscusConfig({ ...valid, VITE_GISCUS_ENABLED: "yes" }));
assert.equal(resolveGiscusEffectiveDate({ ...valid, VITE_GISCUS_ENABLED: "false" }), "2026-12-28");
console.log("[giscus] Configuration validation passed");
