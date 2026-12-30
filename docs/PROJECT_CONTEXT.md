# PacketTracing project context

PacketTracing is a Korean-first interactive learning catalog that explains technical concepts through traceable workflows, algorithm snapshots and selectable component maps. The core SPA uses React, TypeScript, Vite and wouter. Typed articles and lazy visualizations live in the visualizer workspace; Vite's build prerenders the public article and category routes for discoverability.

## Learning flow

1. Find a topic by Korean/English search, category, local favorites or recently viewed items.
2. Read the short overview and key takeaways before entering the visualization.
3. Explore the visualization at a comfortable pace; continuous animation must have pause controls. Long workflow traces use manual navigation, a speed selector and shareable scenario/frame links. Architecture maps do not autoplay; selection shows a nearby summary and links to the detailed inspector.
4. Continue into the detailed article, steps where relevant, cases, references, related topics and comments.

The plain-text introduction catalog is in `src/data/content/learning-introductions.ts`. It supplies both card previews and the overview. Topic details, examples and takeaways live in `src/data/content/{category}/*.ts`; the visualization registry connects the slug to its component. `Detail.tsx` owns the common section order. `ContentCatalog` and `lib/catalog.ts` own discovery; filters and query are URL-backed, favorites and history are stored locally. `WorkflowFocusedViz`, `ReadableDiagram` and `ArchitectureSelection` are shared building blocks.

## Conventions

- An article's visual example must match its text, including values, labels, step mapping and units. Do not imply that a simulation is a measured benchmark.
- Use concise Korean text, precise technical terms, readable code/math and sourced claims. Keep quizzes/FAQ out of the shared article.
- Design for both narrow and wide displays, dark and light, keyboard and reduced motion. Prefer responsive layouts; preserve a readable minimum diagram width when the topology requires it.
- Follow the appropriate repo visualization skill before implementing a new topic. All skills share the above order and quality gates; `AGENTS.md` is the authoritative convention.
- Validate content registrations and links, prerender structure, build/typecheck, and browser interactions, then proofread the rendered copy.
- Visual PRs require paired AS-IS / TO-BE browser captures in the PR description, taken from the base and verified head with matching viewports, themes and comparable conditions. See the visual-evidence rules in `AGENTS.md`.

See [AGENTS.md](../AGENTS.md) for implementation and validation commands.
