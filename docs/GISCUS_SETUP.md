# 댓글 기능 운영 설정

댓글과 반응은 GitHub Discussions에 공개 저장된다. 별도 웹 서버, DB, GitHub 토큰은 필요하지 않다. 운영 설정이 준비되지 않은 빌드에서는 댓글 영역을 숨긴다.

## GitHub 설정

1. [4catHub/PackeTracing Settings](https://github.com/4catHub/PackeTracing/settings)에서 General → Features → Discussions를 켠다.
2. [giscus GitHub App](https://github.com/apps/giscus)을 설치한다. 조직의 저장소 중 **4catHub/PackeTracing** 만 선택하는 것을 권장한다.
3. [Discussions](https://github.com/4catHub/PackeTracing/discussions)에서 `Comments` 카테고리를 만들고 형식은 Announcements로 선택한다. 일반 방문자가 독립적인 토론을 만들지 않고 댓글을 쓰도록 하기 위한 설정이다.
4. [giscus 설정](https://giscus.app/ko)에서 저장소에 `4catHub/PackeTracing`을 입력하고, 위 카테고리를 선택한다. 생성된 코드의 `data-category`, `data-category-id`를 확인한다. 저장소 ID `R_kgDOTJLkrg`는 운영 저장소의 GitHub API node ID로 코드에 고정되어 있다.

## Replit 배포 환경변수

배포 환경의 **빌드 단계에 전달되는 환경변수** 로 다음 값을 등록한다. Vite는 접두사 `VITE_`가 붙은 값을 공개 클라이언트 번들에 포함한다. 아래 값들은 비밀 값이 아니며, PAT나 OAuth 토큰을 추가하지 않는다. 로컬 설정 예시는 `artifacts/visualizer/.env.example`에 있다.

| 변수 | 설정값 |
| --- | --- |
| `VITE_GISCUS_ENABLED` | `true` |
| `VITE_GISCUS_CATEGORY` | 생성한 카테고리 이름 (예: `Comments`) |
| `VITE_GISCUS_CATEGORY_ID` | giscus 설정에서 발급된 `DIC_...` 값 |
| `VITE_GISCUS_EFFECTIVE_DATE` | 개인정보처리방침 실제 적용일 (YYYY-MM-DD) |

값 설정 후 재빌드·재배포한다. 활성화 상태에서 필수 값 누락·잘못된 날짜 형식은 빌드 검증에서 실패한다. 기능을 일시 중단할 때는 `VITE_GISCUS_ENABLED=false`로 변경하고 재배포한다. 기존 Discussions 및 댓글은 삭제되지 않으므로 개인정보처리방침 시행일 환경변수도 유지한다.

## 페이지 연결 및 확인

- 댓글 ID는 `workflows/mcp-tool-call`처럼 카테고리 경로와 콘텐츠 slug를 조합한다. 제목 및 쿼리 문자열과 무관하며 slug를 변경하면 기존 Discussion의 이전 전략도 필요하다.
- 저장소의 `giscus.json`은 기본 브랜치에서 운영 도메인만 허용한다. 로컬·프리뷰 도메인에서는 실제 giscus 연결이 제한될 수 있다. 임의 도메인을 운영 댓글에 연결하지 않는다.
- 배포 후 상세 게시물 두 개에서 각각 로그인, 댓글, 답글, 반응을 확인한다. 댓글들이 다른 게시물에서 섞이지 않는지 확인하고, 라이트/다크 모드와 모바일에서 표시되는지 확인한다. 홈·카테고리·정책 페이지·404에는 노출되지 않아야 한다.

참고: [giscus 공식 설정](https://giscus.app/ko), [도메인 제한 설정](https://github.com/giscus/giscus/blob/main/ADVANCED-USAGE.md).
