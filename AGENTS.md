# PacketTracing agent context

## Markdown writing

- 마크다운에서 굵게 표시한 구간의 닫는 `**` 바로 뒤에 단어, 조사 또는 다른 글자가 이어지면 공백 한 칸을 넣는다. 예: `**중요**한 내용` 대신 `**중요** 한 내용`으로 작성한다. 여는 `**`와 강조할 텍스트 사이에는 공백을 넣지 않는다. 이 프로젝트의 답변과 작성하는 마크다운 문서 모두에 적용한다.

## Product

PacketTracing is a Korean interactive learning site for five kinds of topics:

- `workflow`: system design, networking, protocols, infrastructure, and runtime flows
- `algorithm`: sorting, graph traversal, dynamic programming, data structures, and scheduling
- `attack`: vulnerability analysis, exploit flow, defenses and incident follow-up
- `failure`: software defects and outages explained through the expected condition, failure transition, symptoms, diagnosis, and prevention
- `architecture`: existing SaaS, frameworks, platforms and infrastructure examined through their publicly documented capabilities, component boundaries and real-world adoption (not a step-by-step workflow)

Each detail page combines a React visualization with structured explanatory content. Workflows, algorithms, attack scenarios, and failures illustrate change and causality. Architecture visualizations illustrate stable component boundaries and relationships.

For a fuller architectural explanation, read [docs/PROJECT_CONTEXT.md](docs/PROJECT_CONTEXT.md).

## Primary application

Most product work belongs in `artifacts/visualizer`, a React 19 + TypeScript + Vite 7 application using Tailwind CSS 4, wouter, Framer Motion, and occasional GSAP.

The visible content pipeline is:

```text
src/data/content/{workflows,attacks,failures,algorithms,architectures}/*.ts
  -> src/data/content.ts (contentData catalog)
  -> Home / Category / Detail routing
  -> src/visualizations/registry.ts (slug -> lazy component)
  -> src/visualizations/*Viz.tsx
```

The Express API, database, generated API clients, and mockup sandbox are workspace scaffolding. The visualizer currently reads its catalog locally and does not call the API. Do not involve those packages unless the requested feature needs them.

## Sources of truth

- Content schema: `artifacts/visualizer/src/data/content/content-types.ts`
- Categories, labels and paths: `artifacts/visualizer/src/data/content/categories.ts`
- Catalog and display order: `artifacts/visualizer/src/data/content.ts`
- Lazy visualization bindings: `artifacts/visualizer/src/visualizations/registry.ts`
- Routes and theme shell: `artifacts/visualizer/src/App.tsx`
- Shared detail composition: `artifacts/visualizer/src/pages/Detail.tsx`
- Markdown overview rendering: `artifacts/visualizer/src/components/overviews/UniversalOverview.tsx`
- Theme tokens and global CSS: `artifacts/visualizer/src/index.css`
- Sitemap generation: `artifacts/visualizer/scripts/generate-sitemap.ts`

Inspect these files instead of relying on an older visualization's conventions. Existing visualizations were built at different times and do not all represent the desired current pattern.

## Adding or changing a topic

Treat a topic as one integrated change:

1. Add or update its typed `ContentItem` in the correct content directory and its short plain-text introduction in `learning-introductions.ts`. `examples` is required; `steps`, `complexity`, and `related` are conditional.
2. Export and register it in `src/data/content.ts`. Array order controls catalog order.
3. Add or update the default-exported visualization component.
4. Bind its plural category path and slug in `VISUALIZER_REGISTRY` with `lazy(() => import(...))`.
5. Check that every `related` target exists and use the matching plural routes (`/workflows/:slug`, `/attacks/:slug`, `/failures/:slug`, `/algorithms/:slug`, `/architectures/:slug`).
6. For `failure`, reuse the shared detail page used by attacks. Start with expected behavior, then explain the failing transition, observed symptoms, diagnosis and prevention. Supply stages and references.
7. For `architecture`, read `.agents/skills/product-architecture/SKILL.md`. Omit the step player and `steps` in source data, and supply sourced `adoptionCases` for the shared Detail page.

Keep detail articles focused on the visualization, how it works, and practical examples. Leave out standalone quizzes, FAQs, learning objectives, and common-misconception sections.

Do not duplicate long explanatory callouts inside a visualization when the shared overview and steps sections already communicate them. Keep labels that are necessary to interpret the active state.

## Reader-first content convention

- Detail page order: title and subtitles, section shortcuts, short overview, key takeaways, interactive visualization, detailed explanation, core stages (where applicable), practical/adoption cases, references, related content and comments. The overview is a reader-facing introduction of 1–3 sentences describing the subject and what the visualization teaches. Do not move the entire long article above the diagram.
- Maintain the plain-text introductions for catalog cards and the detail overview together. No raw Markdown, truncated headings, or empty preview. Search Korean and English titles, aliases, tags, slugs and overview; show matching counts and preserve filter/search when returning to the catalog. Favorites and recent views are device-local.
- Make the visual state consistent with the article's actual example: identical inputs, names, units, outputs, and step mapping. Label illustrative metrics as such; distinguish guarantees from workload-, version- and environment-dependent observations. Render equations with the shared math-enabled renderer where applicable.
- Prefer responsive HTML and readable labels over shrink-to-fit artwork. For diagrams that need a shared coordinate space, use `ReadableDiagram` with a tested minimum width, independent horizontal panning and a fit/overview option. Do not cause page-wide horizontal overflow. Architecture nodes expose selection feedback and a nearby role summary, an accessible inspector link and return-to-node action via `ArchitectureSelection`.
- Use clear accessible names for buttons, sliders and toggles, semantic sections, visible focus, sufficient touch targets, light/dark contrast, reduced-motion support, and non-color state cues. Keep controls next to the material they affect.
- Proofread every changed topic and audit all catalog fields for omissions, broken Markdown, terminology, spacing, and visibly inconsistent examples. Keep Korean terminology consistent (콘텐츠, 캐시, 메커니즘, 실패 시); separate Markdown emphasis and following prose when needed for rendering. Validate the actual rendered result, not only TypeScript.

## Select the visualization before implementation

For every new detail page or substantial visualization replacement, identify the primary learning question before writing the content item or component. In the first progress update, name the selected visualization skill and give one sentence explaining why it fits. If the user already chose a format, honor it. If one model clearly dominates, select it and continue without blocking. Ask only when multiple models would materially change the requested scope and the choice cannot be inferred.

For Network category topics, default to the visualization design used by [MCP (`/workflows/mcp-tool-call`)](artifacts/visualizer/src/visualizations/McpToolCallViz.tsx) unless the user specifies a different design. Follow the existing [`topology-trace-visualizer`](.agents/skills/topology-trace-visualizer/SKILL.md) skill. Keep the system topology visible across steps, highlight the current interaction and its direction, and synchronize it with the execution trace. Adapt actors, icons, and paths to the topic.

For other categories, choose one primary skill using this order:

0. Use `.agents/skills/product-architecture` **first** for any new or updated `category: "architecture"` article. It requires a complete labeled relationship map, a curated core component explorer and an in-place inspector within the visualization following the overview and key takeaways, with sourced adoption cases. Do not treat a product-decomposition page as a chronological workflow.

1. Use `.agents/skills/algorithm-visualizer` when the learner follows mutations of an algorithm or data structure.
2. Use `.agents/skills/data-placement-visualizer` when the learner asks where data lives, how keys map to partitions, how copies differ, or how ownership changes during replication, sharding, rebalancing, or failover. `DB Replication과 Sharding` belongs here.
3. Use `.agents/skills/comparison-sequence-visualizer` when two protocols or strategies must be compared by message order, participant state, waiting, locks, compensation, failure, or outcome on an aligned timeline. `2PC vs Saga` belongs here.
4. Use `.agents/skills/topology-trace-visualizer` when one request, event, or state propagation travels across a stable set of actors and a synchronized execution trace adds explanatory value.
5. Use `.agents/skills/architecture-visualizer` for free-form components, boundaries, layers, deployment topology, or structural relationships without one dominant execution path.

Apply one primary composition rather than stacking complete visualization systems. Borrow a small secondary view only when it resolves a specific ambiguity. If a topic contains two independent learning objects that require different primary models, prefer separate linked pages.

## Visualization conventions

- Start from the concept's causal model: actors or values, transitions, branching, concurrency, invariants, and completion state.
- Use motion to explain a transition, not as decoration. Keep one dominant focus per beat.
- Use SVG when paths, edges, packets, or nodes must share one coordinate system. Use normal HTML for controls, code, tables, and HUDs. If HTML overlays SVG, derive positions responsively from the same coordinate model.
- Prefer deterministic step snapshots over scattered visual-state booleans. Clean up timers on pause, reset, unmount, and mode changes.
- Remount a Framer Motion element with an `activeStep`-derived key only when its entrance/path animation must restart; it is not a blanket requirement.
- Keep workflow visualization canvases, panels, and card backgrounds solid and achromatic in both light and dark themes; do not use gradient backgrounds. Nodes, edges, packets, records, and active states may use restrained semantic colors when they improve comprehension. Keep each color mapping consistent and pair it with labels, shape, line style, opacity, or motion so color is never the only cue.
- Avoid viewport movement during playback. New route navigation scrolls to the top; browser Back restores catalog filters and position.
- Architecture visualizations keep a stable, directly selectable relationship map above the explorer and inspector. Map nodes and explorer cards share selection state. Use concise hyphen bullets in the inspector and omit playback controls and looping motion. Follow the product-architecture skill.
- Workflow and algorithm visualizations may autoplay only when the reader reaches the visualization; do not begin playback above the fold while the introduction is being read. Continuous motion must have a working pause control. Long sequences need exact scene selection, previous/next, progress, and adjustable speed; shared workflow scenes support a URL with validated scenario and frame parameters. Honor reduced motion and preserve a meaningful still state.
- Reuse the existing typography and `max-w-5xl` detail-page shell unless the task explicitly changes the design system.

Follow the visualization-selection rules above instead of defaulting every workflow topic to the same renderer.

## Validation

Use pnpm; the root preinstall rejects npm and Yarn.

```bash
pnpm --filter @workspace/visualizer typecheck
PORT=5000 BASE_PATH=/ pnpm --filter @workspace/visualizer build
pnpm run typecheck
```

The visualizer build runs the sitemap generator first and rewrites `public/sitemap.xml` and `public/robots.txt`. Review those generated changes rather than overwriting unrelated user edits. For UI work, also inspect the affected route at desktop and narrow widths in both themes when browser tooling is available.

## Pull request visual evidence (AS-IS / TO-BE)

- Every PR that changes a user-visible screen (layout, styling, typography, responsive behavior, navigation, visualization, or visible interaction state) must include actual browser screenshots of the before and after states in its PR description before requesting review. A textual description alone is not sufficient.
- Capture AS-IS from the PR base revision and TO-BE from the verified PR head revision. Use the same route, viewport, theme, sample data, scroll target and interaction/frame when applicable. Label the route, viewport size, theme, visible state, and relevant difference. If the old version cannot represent the new interaction, show its closest comparable state and say why. Do not fabricate a before image for a new page; mark it as new.
- For shared components or broad changes, select representative routes covering each material visual change; include narrow and desktop captures and both themes when responsive/theming changes are relevant. For interactive changes, capture the user-facing state that demonstrates the improvement, not merely an initial screen. More screenshots or a short recording may supplement the evidence when motion cannot be conveyed by one frame.
- Confirm the images are readable, contain no private/sensitive information, and load in the actual PR. Prefer durable PR image attachments when available; otherwise commit reasonably sized screenshots under `docs/pr-evidence/<pr-number-or-slug>/` and embed immutable revision links in the PR description. Do not store screenshots in the deployed app's public assets.
- Refresh the TO-BE captures and description after any later visual modification before updating the PR. If screenshots cannot be captured, report the actual blocker in the PR and do not mark the visual evidence check as passed. Non-visual changes may mark the section N/A with a reason.
- Keep one change unit in one commit: amend the existing change commit when adding PR evidence, preserve unrelated work, and do not merge without explicit user approval. If updating an already-pushed branch, verify its current head and use a lease/expected-SHA guard.

## Repository hygiene

- Preserve unrelated changes in this frequently dirty worktree.
- Do not edit generated `dist/`, `tsconfig.tsbuildinfo`, or dependencies under `node_modules/`.
- `attached_assets/Visualization-Workflow-Architecture.md` is a forward-looking scene-system proposal, not a description of the current implementation. Adopt it only when the user asks for that refactor.
