# PR #85 — AS-IS / TO-BE 화면 비교

AS-IS: PR base `bffb25a428a6bc34f36a3529110aa738a9f2bda4`. TO-BE: 이 PR의 구현 결과(캡처 검토 후 Docker 모바일 세로 배치 수정 포함).

각 리비전을 별도로 빌드하고 Chromium에서 실제 렌더링한 동일 경로의 캡처입니다. 화면 크기, 테마 및 비교 목적을 맞췄습니다. 외부 광고·댓글 등 네트워크 요청은 차단하고 모션 감소 환경에서 확인했습니다. 자동 재생만 지원하는 기존 버전은 가장 가까운 초기 장면을 캡처했습니다.

| 화면 및 조건 | AS-IS | TO-BE |
| --- | --- | --- |
| 홈 · `/` · 390×844 라이트 · 첫 화면 | [변경 전](01-home-asis.png) | [변경 후](01-home-tobe.png) |
| 검색 · `/` · 390×844 라이트 · 도커 검색 | [변경 전](02-search-asis.png) | [변경 후](02-search-tobe.png) |
| 상세 학습 순서 · `/workflows/virtual-threads` · 1440×900 다크 · 첫 화면 | [변경 전](03-detail-order-asis.png) | [변경 후](03-detail-order-tobe.png) |
| Docker 모바일 · `/workflows/docker-before-after` · 390×844 다크 · 배포 과정 | [변경 전](04-docker-diagram-asis.png) | [변경 후](04-docker-diagram-tobe.png) |
| MCP · `/workflows/mcp-tool-call` · 390×844 라이트 · 전체 구조 | [변경 전](05-mcp-controls-asis.png) | [변경 후](05-mcp-controls-tobe.png) |
| 버블 정렬 · `/algorithms/bubble-sort` · 1440×900 라이트 · 시작 전 (기존 긴 배열 → 본문 예제) | [변경 전](06-bubble-example-asis.png) | [변경 후](06-bubble-example-tobe.png) |
| 인스타그램 · `/architectures/instagram` · 390×844 라이트 · 앱·웹 선택 | [변경 전](07-architecture-asis.png) | [변경 후](07-architecture-tobe.png) |
| REST/gRPC · `/workflows/rest-vs-grpc` · 1440×900 다크 · 초기 장면 | [변경 전](08-rest-playback-asis.png) | [변경 후](08-rest-playback-tobe.png) |
| Docker 읽기 크기 · `/workflows/docker-before-after` · 390×844 다크 · 배포 도식 (기존 전체 축소 → 읽기 크기에서 우측 이동) | [변경 전](09-docker-reading-asis.png) | [변경 후](09-docker-reading-tobe.png) |

대표 화면의 시각적 차이 확인용이며 전체 경로/모든 애니메이션의 검증을 대체하지 않습니다. 이미지는 서비스 배포 에셋이 아닙니다.
