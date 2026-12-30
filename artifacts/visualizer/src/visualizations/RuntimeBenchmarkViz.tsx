import { useSceneChoice } from "@/lib/scene-state";
import {
  ArrowRight,
  Binary,
  Blocks,
  Braces,
  Calculator,
  CheckCircle2,
  CircuitBoard,
  Container,
  Database,
  FileCheck2,
  FileSpreadsheet,
  GitBranch,
  Layers,
  Network,
  Radio,
  Repeat2,
  Server,
  SquareTerminal,
  Workflow,
} from "lucide-react";
import { createContext, useContext, useState, type CSSProperties } from "react";
import { DiJava } from "react-icons/di";
import {
  SiC,
  SiCplusplus,
  SiGo,
  SiJavascript,
  SiKotlin,
  SiPhp,
  SiPython,
  SiRust,
  SiTypescript,
} from "react-icons/si";
import WorkflowFocusedViz, {
  type WorkflowTopologyCanvasProps,
} from "./WorkflowFocusedViz";
import {
  benchmarkSpec,
  languageIds,
  languages,
  measurements,
  scales,
  scenarios,
  type BenchmarkMetric,
  type LanguageId,
  type Scale,
} from "./runtime-benchmark-data";
import styles from "./RuntimeBenchmarkViz.module.css";

const identity = {
  python: { Logo: SiPython, Shape: Layers },
  c: { Logo: SiC, Shape: CircuitBoard },
  cpp: { Logo: SiCplusplus, Shape: Blocks },
  java: { Logo: DiJava, Shape: Container },
  rust: { Logo: SiRust, Shape: GitBranch },
  javascript: { Logo: SiJavascript, Shape: Repeat2 },
  typescript: { Logo: SiTypescript, Shape: Braces },
  php: { Logo: SiPhp, Shape: Radio },
  go: { Logo: SiGo, Shape: Workflow },
  kotlin: { Logo: SiKotlin, Shape: Binary },
};

const actorIcons = {
  terminal: SquareTerminal,
  runtime: Server,
  calculator: Calculator,
  file: FileSpreadsheet,
  group: Layers,
  report: FileCheck2,
  network: Network,
  stock: Database,
  response: Braces,
  queue: Database,
  worker: Repeat2,
  outcome: CheckCircle2,
};

const specs = {
  S: benchmarkSpec("S"),
  M: benchmarkSpec("M"),
  L: benchmarkSpec("L"),
  XL: benchmarkSpec("XL"),
};
const BenchmarkSelection = createContext<{
  scale: Scale;
  language: LanguageId;
}>({ scale: "L", language: "python" });

function accentFor(language: LanguageId): CSSProperties {
  return { "--benchmark-accent": languages[language].accent } as CSSProperties;
}

function BenchmarkCanvas({
  stepIndex,
  playing,
  selectFrame,
}: WorkflowTopologyCanvasProps) {
  const { scale, language } = useContext(BenchmarkSelection);
  const scenario = scenarios[scale];
  const beat = stepIndex === null ? null : scenario.beats[stepIndex];
  const { Shape, Logo } = identity[language];
  const example = languages[language].examples[scale];

  return (
    <div
      className="border-t border-border bg-background px-3 pb-4 sm:px-5"
      style={accentFor(language)}
    >
      <div className="flex flex-wrap items-start justify-between gap-2 py-3">
        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label="처리 단계 선택"
        >
          {["전체", ...scenario.beats.map((item) => item.title)].map(
            (label, index) => {
              const selected =
                index === (stepIndex === null ? 0 : stepIndex + 1);
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => selectFrame(index === 0 ? null : index - 1)}
                  aria-current={selected ? "step" : undefined}
                  className={`min-h-8 rounded-md border px-2.5 text-xs focus-visible:outline-2 focus-visible:outline-offset-2 ${selected ? "border-foreground/65 bg-muted font-semibold text-foreground" : "border-border text-muted-foreground hover:bg-card hover:text-foreground"}`}
                >
                  {label}
                </button>
              );
            },
          )}
        </div>
        <span className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-border bg-card px-2 text-xs font-semibold">
          <Logo size={14} className={styles.logo} aria-hidden="true" />
          {languages[language].label}
        </span>
      </div>
      <ol
        aria-label={`${scenario.label} 구성 요소`}
        className={styles.topology}
      >
        {scenario.actors.map((actor, index) => {
          const active =
            beat !== null && (index === beat.from || index === beat.to);
          const edgeActive =
            beat !== null && Math.min(beat.from, beat.to) === index;
          const reverse = edgeActive && beat.from > beat.to;
          const Icon =
            actor.kind === "runtime" && example
              ? Shape
              : actorIcons[actor.kind];
          return (
            <li key={actor.id} className={styles.station}>
              <div
                className={styles.actor}
                data-active={active || undefined}
                data-kind={actor.kind}
              >
                <span className={styles.actorSymbol}>
                  <Icon size={20} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-foreground sm:text-sm">
                    {actor.label}
                  </div>
                  <div className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                    {actor.kind === "runtime" && example && scale === "L"
                      ? example.api
                      : actor.detail}
                  </div>
                </div>
              </div>
              {index < scenario.actors.length - 1 && (
                <span
                  aria-hidden="true"
                  className={styles.edge}
                  data-active={edgeActive || undefined}
                  data-reverse={reverse || undefined}
                >
                  <ArrowRight size={15} />
                  {edgeActive && playing && (
                    <span key={stepIndex} className={styles.packet} />
                  )}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <div
        className="mt-4 rounded-lg border border-border bg-card px-3 py-2.5"
        aria-live={playing ? "off" : "polite"}
      >
        <div className="text-xs font-semibold text-foreground">
          {beat
            ? `${scenario.actors[beat.from].label} → ${scenario.actors[beat.to].label} · ${beat.payload}`
            : scenario.boundary}
        </div>
      </div>
    </div>
  );
}

function BenchmarkTrace({
  spec,
  stepIndex,
  selectFrame,
}: WorkflowTopologyCanvasProps) {
  const { scale, language } = useContext(BenchmarkSelection);
  const scenario = scenarios[scale];
  return (
    <section
      aria-label="실행 순서"
      className="rounded-xl border border-border bg-card p-3"
      style={accentFor(language)}
    >
      <h3 className="mb-2 text-xs font-bold">실행 순서</h3>
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {spec.steps.map((step, index) => {
          const beat = scenario.beats[index];
          return (
            <li key={step.title}>
              <button
                type="button"
                onClick={() => selectFrame(index)}
                aria-current={stepIndex === index ? "step" : undefined}
                className={`${styles.traceItem} flex min-h-12 w-full items-start gap-2 rounded-md border bg-background p-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2`}
              >
                <span
                  aria-hidden="true"
                  className="font-mono text-[11px] font-bold text-muted-foreground"
                >
                  {index + 1}
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold">
                    {step.title}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-muted-foreground">
                    {scenario.actors[beat.to].label}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

const metrics = {
  runtime: { title: "실행 시간", unit: "ms", slot: 1, digits: 3 },
  implementation: { title: "구현 시간", unit: "초", slot: 0, digits: 1 },
} as const;

function Comparison({
  scale,
  language,
  setLanguage,
}: {
  scale: Scale;
  language: LanguageId;
  setLanguage: (value: LanguageId) => void;
}) {
  const [metric, setMetric] = useState<BenchmarkMetric>("runtime");
  const { title, unit, slot, digits } = metrics[metric];
  const records = measurements[scale];
  const maximum = Math.max(
    ...languageIds.map((id) => records[id]?.[slot] ?? 0),
  );
  const info = languages[language];
  const example = info.examples[scale];
  const record = records[language];
  const { Logo, Shape } = identity[language];
  const measuredCount = languageIds.filter((id) => records[id] !== null).length;
  const format = (value: number) => value.toFixed(digits);

  return (
    <section
      className="rounded-xl border border-border bg-card"
      aria-label="언어별 실측 비교"
      data-og-focus
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-3 sm:px-4">
        <h3 className="text-sm font-bold">
          언어별 실측 비교{" "}
          <span className="text-xs font-normal text-muted-foreground">
            · {measuredCount}개 측정
          </span>
        </h3>
        <div
          role="group"
          aria-label="측정 지표"
          className="flex items-center gap-1 rounded-lg border border-border bg-background p-1"
        >
          {(["runtime", "implementation"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={metric === option}
              onClick={() => setMetric(option)}
              className={`min-h-8 rounded px-2.5 text-xs focus-visible:outline-2 ${metric === option ? "bg-muted font-bold text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {metrics[option].title}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-3 p-3 sm:p-4 md:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <div className="mb-2 flex justify-between gap-2 text-[11px] text-muted-foreground">
            <span>
              {title} ({unit})
            </span>
            <span>선형 눈금 · 0–{format(maximum)}</span>
          </div>
          <ul aria-label={`언어별 ${title}`} className="space-y-1">
            {languageIds.map((id) => {
              const item = records[id];
              const current = languages[id];
              const Icon = identity[id].Logo;
              return (
                <li key={id}>
                  <button
                    type="button"
                    aria-pressed={id === language}
                    onClick={() => setLanguage(id)}
                    aria-label={`${current.label} ${item ? `${format(item[slot])} ${unit}` : "미측정"}`}
                    style={accentFor(id)}
                    className={`grid min-h-9 w-full grid-cols-[minmax(92px,auto)_1fr_61px] items-center gap-2 rounded-md border px-2 text-left focus-visible:outline-2 focus-visible:outline-offset-1 ${id === language ? "border-foreground/50 bg-muted/50" : "border-transparent hover:bg-muted/35"}`}
                  >
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                      <Icon
                        size={15}
                        className={styles.logo}
                        aria-hidden="true"
                      />
                      {current.label}
                    </span>
                    <span className={styles.track} aria-hidden="true">
                      {item && (
                        <span
                          className={styles.fill}
                          style={{ width: `${(100 * item[slot]) / maximum}%` }}
                        />
                      )}
                    </span>
                    <span className="text-right font-mono text-[11px] tabular-nums text-foreground">
                      {item ? format(item[slot]) : "미측정"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div
          aria-label="선택한 언어의 구현 예시"
          aria-live="polite"
          style={accentFor(language)}
          className="self-start rounded-lg border border-border bg-background"
        >
          <div className="flex items-center gap-2.5 border-b border-border px-3 py-3">
            <span className={styles.identity}>
              <Logo size={22} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold">{info.label}</p>
              <p className="text-[11px] text-muted-foreground">
                {info.version}
              </p>
            </div>
          </div>
          <div className="space-y-3 p-3">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Shape size={17} aria-hidden="true" />
              {info.model}
            </div>
            {record && example ? (
              <>
                <dl className="grid grid-cols-2 gap-2 rounded-md border border-border bg-card p-2">
                  <div>
                    <dt className="text-[10px] text-muted-foreground">
                      실행 중앙값
                    </dt>
                    <dd className="mt-1 font-mono text-xs tabular-nums">
                      {record[1].toFixed(3)} ms
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] text-muted-foreground">
                      구현 기록
                    </dt>
                    <dd className="mt-1 font-mono text-xs tabular-nums">
                      {record[0].toFixed(1)}초
                    </dd>
                  </div>
                </dl>
                <p className="text-[11px] text-muted-foreground">
                  실행 {record[2]}회 · 구현 1회
                </p>
                <code className="block break-words rounded-md bg-muted px-2 py-1.5 font-mono text-xs">
                  {example.api}
                </code>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {example.text}
                </p>
              </>
            ) : (
              <p className="text-xs leading-relaxed text-muted-foreground">
                HTTP 과제 미측정. ISO 표준 라이브러리 범위에 소켓 API가 없다.
              </p>
            )}
          </div>
        </div>
      </div>
      <p className="border-t border-border px-3 py-2.5 text-[11px] leading-relaxed text-muted-foreground sm:px-4">
        {metric === "runtime"
          ? scenarios[scale].timing
          : "소스 작성 시작부터 컴파일과 공통 검증을 처음 통과할 때까지의 경과 시간"}
      </p>
    </section>
  );
}

export default function RuntimeBenchmarkViz() {
  const [scale, setScale] = useSceneChoice("scale", "L", scales);
  const [language, setLanguage] = useState<LanguageId>("python");

  return (
    <div className="space-y-4">
      <div
        role="group"
        aria-label="워크플로우 규모 선택"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {scales.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={scale === id}
            onClick={() => setScale(id)}
            className={`min-h-[54px] rounded-lg border px-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 ${scale === id ? "border-foreground/65 bg-muted" : "border-border bg-background hover:bg-muted/40"}`}
          >
            <span className="block font-mono text-[10px] font-bold tracking-wider text-muted-foreground">
              {id}
            </span>
            <span className="block text-xs font-bold text-foreground sm:text-sm">
              {scenarios[id].label}
            </span>
          </button>
        ))}
      </div>
      <BenchmarkSelection.Provider value={{ scale, language }}>
        <WorkflowFocusedViz
          key={scale}
          spec={specs[scale]}
          TopologyCanvas={BenchmarkCanvas}
          ExecutionTrace={BenchmarkTrace}
        />
      </BenchmarkSelection.Provider>
      <Comparison scale={scale} language={language} setLanguage={setLanguage} />
    </div>
  );
}
