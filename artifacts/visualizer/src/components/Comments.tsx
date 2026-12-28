import Giscus from "@giscus/react";
import { useDocumentTheme } from "@/hooks/use-document-theme";
import { GISCUS_CONFIG } from "@/lib/giscus";

export default function Comments({ term }: { term: string }) {
  const theme = useDocumentTheme();
  if (!GISCUS_CONFIG) return null;

  return (
    <section className="pt-8 border-t border-border space-y-4 min-w-0" data-testid="comments-section" data-giscus-term={term} aria-labelledby="comments-title">
      <div className="space-y-1">
        <h2 id="comments-title" className="text-lg font-bold text-foreground">댓글</h2>
        <p className="text-sm text-muted-foreground">GitHub 계정으로 댓글을 남길 수 있으며, 작성한 내용은 GitHub Discussions에 공개됩니다. 개인정보나 민감한 내용은 게시하지 마세요.</p>
        <a className="inline-block text-xs text-primary underline underline-offset-2" href={`https://github.com/${GISCUS_CONFIG.repository.repo}/discussions`} target="_blank" rel="noopener noreferrer">
          댓글창이 표시되지 않으면 GitHub Discussions에서 확인하기
        </a>
      </div>
      {/* Recreate the widget for each article so the discussion and login return URL stay in sync. */}
      <Giscus
        key={term}
        {...GISCUS_CONFIG.repository}
        mapping="specific"
        term={term}
        strict="1"
        reactionsEnabled="1"
        emitMetadata="0"
        inputPosition="top"
        theme={theme === "dark" ? "transparent_dark" : "light"}
        lang="ko"
        loading="lazy"
      />
    </section>
  );
}
