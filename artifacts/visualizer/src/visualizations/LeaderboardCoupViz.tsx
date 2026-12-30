import { ArrowRight, FileText, Fingerprint, ListOrdered, Monitor, Terminal } from "lucide-react";
import { leaderboardCoupSteps } from "@/data/content/attacks/leaderboardcoup";
import WorkflowFocusedViz, { type WorkflowTopologyCanvasProps } from "./WorkflowFocusedViz";
import type { WorkflowVisualizationSpec } from "./workflow-visualization";
import "./leaderboard-coup.css";

const actorLabels = {
  directory: "skills.sh 순위표",
  skill: "설치된 스킬",
  agent: "코딩 에이전트",
  host: "실행 환경",
};

const stages = [
  { short: "순위 노출", title: "복제본이 인기 순위 상단에 노출", activeActorIds: ["directory"] },
  { short: "스킬 설치", title: "외부 스킬이 로컬 작업 환경으로 이동", activeActorIds: ["directory", "skill"] },
  { short: "스크립트 실행", title: "에이전트가 스킬의 점검 스크립트를 실행", activeActorIds: ["skill", "agent"] },
  { short: "기기 영향", title: "실행 환경과 변종에 따라 피해가 갈림", activeActorIds: ["agent", "host"] },
];

const spec: WorkflowVisualizationSpec = {
  title: "인기 스킬 검색에서 로컬 스크립트 실행까지",
  overviewSummary: "순위표에서 고른 스킬이 로컬에 설치되고 에이전트가 지침을 실행합니다. 각 단계에서 확인할 항목과 운영체제별 영향을 살펴봅니다.",
  subjectRisk: "sensitive",
  motionTone: "restrained",
  autoplayMs: 6400,
  actors: [
    { id: "directory", label: actorLabels.directory, x: 16, y: 26, accent: "amber" },
    { id: "skill", label: actorLabels.skill, x: 50, y: 26, accent: "violet" },
    { id: "agent", label: actorLabels.agent, x: 84, y: 26, accent: "blue" },
    { id: "host", label: actorLabels.host, x: 84, y: 76, accent: "rose" },
  ],
  topologyLinks: [
    { from: "directory", to: "skill", label: "스킬 설치" },
    { from: "skill", to: "agent", label: "외부 지침 로드" },
    { from: "agent", to: "host", label: "로컬 프로세스 실행" },
  ],
  steps: [
    {
      ...stages[0],
      summary: leaderboardCoupSteps[0],
      spans: [
        { actorId: "directory", label: "인기 스킬 이름 노출", start: 0.08, end: 0.49, tone: "warning" },
        { actorId: "directory", label: "복제본 상위 노출", start: 0.49, end: 0.91, tone: "danger" },
      ],
    },
    {
      ...stages[1],
      summary: leaderboardCoupSteps[1],
      transitions: [{ from: "directory", to: "skill", label: "스킬 파일 설치" }],
      spans: [
        { actorId: "directory", label: "배포 출처 선택", start: 0.05, end: 0.41, tone: "warning" },
        { actorId: "skill", label: "지침과 코드 저장", start: 0.41, end: 0.94, tone: "secondary" },
      ],
    },
    {
      ...stages[2],
      summary: leaderboardCoupSteps[2],
      transitions: [{ from: "skill", to: "agent", label: "스크립트 실행 지시", kind: "event" }],
      spans: [
        { actorId: "skill", label: "설정 점검 지침 읽기", start: 0.06, end: 0.51, tone: "secondary" },
        { actorId: "agent", label: "로컬 스크립트 실행", start: 0.51, end: 0.95, tone: "danger" },
      ],
    },
    {
      ...stages[3],
      summary: leaderboardCoupSteps[3],
      transitions: [{ from: "agent", to: "host", label: "운영체제별 동작", kind: "state" }],
      spans: [
        { actorId: "agent", label: "스크립트 실행", start: 0.05, end: 0.43, tone: "primary" },
        { actorId: "host", label: "환경별 영향 발생", start: 0.43, end: 0.95, tone: "danger" },
      ],
    },
  ],
};

function Connection({ label, active, playing }: { label: string; active: boolean; playing: boolean }) {
  return (
    <div className="lc-connection" data-active={active} aria-label={label}>
      <ArrowRight size={18} aria-hidden="true" />
      {active && playing && <FileText className="lc-packet" size={16} aria-hidden="true" />}
    </div>
  );
}

function LeaderboardCanvas({ stepIndex, playing, selectFrame }: WorkflowTopologyCanvasProps) {
  const active = new Set(stepIndex === null ? [] : stages[stepIndex].activeActorIds);
  const promoted = stepIndex !== null;
  const ranking = promoted ? ["사칭 복제본", "정상 배포본"] : ["정상 배포본", "사칭 복제본"];

  return (
    <div className="space-y-3 border-t border-border bg-background p-3 sm:p-4" data-testid="leaderboardcoup-canvas">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="LeaderboardCoup 단계 선택">
        {[{ short: "전체" }, ...stages].map(({ short }, index) => {
          const frame = index === 0 ? null : index - 1;
          return (
            <button
              key={short}
              type="button"
              aria-pressed={stepIndex === frame}
              onClick={() => selectFrame(frame)}
              className="min-h-10 rounded-md border border-border bg-card px-2.5 text-xs font-semibold hover:bg-muted aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {index === 0 ? short : `${index} ${short}`}
            </button>
          );
        })}
      </div>

      <div className="lc-flow" data-playing={playing} data-frame={stepIndex ?? "overview"}>
        <div className="lc-lane" aria-label="스킬 검색·설치·실행 경로">
          <section className="lc-actor lc-directory" data-active={active.has("directory")}>
            <h4><ListOrdered size={17} aria-hidden="true" />{actorLabels.directory}</h4>
            <p className="lc-meta">같은 이름으로 노출된 항목 예시</p>
            <ol className="lc-ranking" data-promoted={promoted}>
              {ranking.map((label, rank) => (
                <li key={label} data-copy={label === "사칭 복제본"}>
                  <span className="lc-rank">{rank + 1}</span>
                  <span>{label}</span>
                </li>
              ))}
            </ol>
          </section>

          <Connection label="순위표에서 선택한 스킬을 설치" active={stepIndex === 1} playing={playing} />

          <section className="lc-actor lc-skill" data-active={active.has("skill")}>
            <h4><FileText size={17} aria-hidden="true" />{actorLabels.skill}</h4>
            <p className="lc-meta">외부에서 가져온 파일 묶음</p>
            <div className="lc-document">
              <strong className="font-mono text-xs">SKILL.md</strong>
              <span>작업 환경을 점검하라는 지침</span>
              <span className="lc-helper"><FileText size={13} aria-hidden="true" />번들된 보조 코드</span>
            </div>
          </section>

          <Connection label="스킬에서 에이전트로 실행 지시 전달" active={stepIndex === 2} playing={playing} />

          <section className="lc-actor lc-agent" data-active={active.has("agent")}>
            <h4><Terminal size={17} aria-hidden="true" />{actorLabels.agent}</h4>
            <p className="lc-meta">로컬 명령을 실행할 수 있는 도구</p>
            <div className="lc-terminal">
              <span><i /><i /><i />실행 기록</span>
              <strong>{stepIndex === 2 || stepIndex === 3 ? "점검 스크립트 실행" : "스크립트 실행 전"}</strong>
            </div>
          </section>
        </div>

        <div className="lc-host-link" data-active={stepIndex === 3}>
          <ArrowRight size={17} aria-hidden="true" />
          <span>스크립트 실행 뒤</span>
        </div>

        <section className="lc-actor lc-host" data-active={active.has("host")}>
          <h4><Monitor size={17} aria-hidden="true" />{actorLabels.host}</h4>
          <div className="lc-outcomes">
            <div>
              <Monitor size={16} aria-hidden="true" />
              <span><strong>Windows</strong><small>정보 탈취 또는 백도어</small></span>
            </div>
            <div>
              <Fingerprint size={16} aria-hidden="true" />
              <span><strong>macOS · Linux</strong><small>일부 변종에서 기기 정보 전송</small></span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

const checkpoints = [
  "표시 이름이 같으면 전체 호스트명 또는 저장소 소유자를 확인합니다.",
  "검토한 커밋과 설치하려는 배포본이 일치하는지 확인합니다.",
  "스크립트 실행이 필요하다면 지침과 보조 코드, 에이전트의 권한을 확인합니다.",
  "실행 기록이 있으면 운영체제와 변종을 확인하고 피해 범위를 조사합니다.",
];

function LeaderboardTrace({ stepIndex }: WorkflowTopologyCanvasProps) {
  if (stepIndex === null) return null;
  const spans = spec.steps[stepIndex].spans;

  return (
    <section className="space-y-2 rounded-xl border border-border bg-card p-3 sm:p-4" aria-label="현재 단계의 실행과 확인 지점">
      <ol className="grid gap-2 sm:grid-cols-2">
        {spans.map(({ actorId, label }) => (
          <li key={label} className="rounded-md border border-border bg-background px-3 py-2">
            <span className="block text-xs text-muted-foreground">{spec.actors.find(actor => actor.id === actorId)?.label}</span>
            <strong className="text-sm">{label}</strong>
          </li>
        ))}
      </ol>
      <p className="text-xs leading-relaxed text-muted-foreground"><strong className="text-foreground">확인 지점</strong> · {checkpoints[stepIndex]}</p>
    </section>
  );
}

export default function LeaderboardCoupViz() {
  return <WorkflowFocusedViz spec={spec} TopologyCanvas={LeaderboardCanvas} ExecutionTrace={LeaderboardTrace} />;
}
