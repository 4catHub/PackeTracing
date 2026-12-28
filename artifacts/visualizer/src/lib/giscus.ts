import type { GiscusProps } from "@giscus/react";

// 댓글이 저장되는 운영 저장소 설정입니다. 저장소를 옮기면 네 값을 함께 바꿔야 합니다.
export const GISCUS_REPOSITORY = {
  repo: "4catHub/PackeTracing",
  repoId: "R_kgDOTJLkrg",
  category: "Comments",
  categoryId: "DIC_kwDOTJLkrs4DOkBP",
} satisfies Pick<GiscusProps, "repo" | "repoId" | "category" | "categoryId">;
