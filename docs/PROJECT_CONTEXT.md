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
- Visual PRs select AS-IS / TO-BE comparison formats by change type: layout wireframes, workflow/topology actor and edge diagrams, architecture dependency maps, algorithm/data-placement state sequences, motion/interaction frame sequences, style attribute tables, or measured performance tables/flow diagrams. Compare actual base/head conditions; do not replace visualization-specific changes with a generic page-layout wireframe. Routine screenshot capture, upload and storage are not required; actual browser validation remains required with comparable conditions, and limitations must be reported. See the screen-comparison rules in `AGENTS.md`.

See [AGENTS.md](../AGENTS.md) for implementation and validation commands.

## Sharing, SEO and answer-engine visibility

`src/lib/seo.ts` is the single source for page titles, overview descriptions, canonical URLs, Open Graph/X tags and JSON-LD. The build prerenders both `dist/public/<route>/index.html` and `dist/public/<route>.html` with the same clean-URL canonical so crawlers do not need JavaScript to read article content or metadata. The `generate-share-images.ts` post-prerender step uses headless Chromium to load every detail route, wait for its actual lazy visualization and capture a representative region into `dist/public/og/<category>/<slug>.png` (1200×630). Non-detail routes use the site logo. Generated snapshots are deployment artifacts, not checked-in copies. If an especially long visualization needs a different capture region, mark an appropriate element with `data-og-focus`. If the initial state is empty, mark an existing scene-selection control with `data-og-frame` so the capture activates a meaningful real state.

Deployment must publish the **entire** `dist/public` directory (including `og/`, sitemap and robots.txt) with correct HTTP statuses and content types. The browser is selected in `scripts/share-browser.ts`: Replit and Linux x64 CI use the pinned Chromium npm package (currently Chromium 143, matching Playwright), extracting bundled NSS/NSPR and other native libraries, fonts and SwiftShader into a fresh temporary runtime. Replit provides GNU tar through `.replit` and selects `SHARE_BROWSER=packaged`; the current runtime requires glibc >= 2.34. No browser download or old Nix Chromium is required. `CHROMIUM_PATH` or `SHARE_BROWSER=system` can explicitly select a compatible modern browser. After pulling the fix, reload the Replit environment and dependencies and run `pnpm --filter @workspace/visualizer check:share-browser` from Shell before republishing. Prebuild checks the Chromium major, modern JavaScript execution, locator and PNG rendering; the full build generates each article snapshot. The Replit-style CI build also tests three real captures in a minimal Linux container. Test version, selection and native-library failure diagnostics with `pnpm --filter @workspace/visualizer test:share-browser`. The build fails if no compatible browser, detail snapshot or canonical metadata is available. Link-preview caches are managed by each sharing platform and may require recrawling after deployment.

Search eligibility relies on accessible, indexable HTML and helpful, sourced, visible content rather than speculative AI-specific tags. Search crawlers remain allowed by the existing robots policy. Article dates and authors are not invented where the underlying content model has no verified fields. Maintain citations and reader-first summaries; no standalone FAQ, keyword-stuffed text, or fabricated schema is needed. See [Google's AI search optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) and [OpenAI crawler guidance](https://developers.openai.com/api/docs/bots). Neither indexing nor AI citation is guaranteed.

## Initial loading and code splitting

The ordered `contentData` registry remains authoritative. Build/dev startup generates a compact catalog containing only list/search metadata and article module paths. Home, categories and SEO use that catalog rather than including every detailed article body in the initial JavaScript. The detail renderer and the selected article are dynamically loaded on navigation; direct requests and SSR preload the selected article before rendering/hydration to retain the full static HTML. KaTeX is separated from the detail renderer, and visualization components load when their region approaches the viewport. The production bundle gate checks all JavaScript chunks against 500 kB and the initial static import graph against 450 kB; no Vite warning limit override is used.
