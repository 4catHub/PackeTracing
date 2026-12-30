import { createContext, useContext, useEffect, useState, type ReactNode, type SVGProps } from "react";
import { useReducedMotion } from "framer-motion";

const Time = createContext(0);
export function PausableLoop({ children, duration }: { children: ReactNode; duration: number }) {
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(!reduced);
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!playing) return;
    let id = 0, last = performance.now();
    const tick = (now: number) => {
      const delta = Math.min(100, now - last);
      if (delta >= 30) {
        last = now;
        setElapsed(prev => (prev + delta / 1000) % duration);
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing, duration]);
  return <Time.Provider value={elapsed}>
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border p-3 mb-3 bg-card">
      <button type="button" onClick={() => setPlaying(p => !p)} className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">{playing ? "일시정지" : "재생"}</button>
      <label className="flex min-w-0 flex-1 items-center gap-2 text-xs">장면 위치
        <input aria-label="장면 위치" className="min-w-0 flex-1 accent-primary" type="range" min={0} max={duration} step={0.05} value={elapsed} onChange={e => { setPlaying(false); setElapsed(Number(e.target.value)); }}/>
      </label>
    </div>
    {children}
  </Time.Provider>;
}

type K = Record<string, number[]>;
type Transition = { duration: number; times?: number[]; repeat?: number; ease?: string };
function interpolate(values: number[], times: number[] | undefined, t: number, ease?: string) {
  const points = times?.length === values.length ? times : values.map((_, i) => i / Math.max(1, values.length - 1));
  if (t <= points[0]) return values[0];
  for (let i = 1; i < points.length; i++) {
    if (t <= points[i]) {
      const raw = points[i] === points[i-1] ? 1 : (t - points[i-1]) / (points[i] - points[i-1]);
      const f = ease === "easeInOut" ? (1 - Math.cos(Math.PI * raw)) / 2 : raw;
      return values[i-1] + f * (values[i] - values[i-1]);
    }
  }
  return values[values.length-1];
}
type Props = SVGProps<SVGElement> & { animate: K; transition: Transition; initial?: unknown };
function makeElement(tag: "g" | "rect" | "circle") {
  return function Animated({ animate, transition, initial: _initial, ...props }: Props) {
    const time = useContext(Time);
    const t = (time % transition.duration) / transition.duration;
    const values = Object.fromEntries(Object.entries(animate).map(([key, data]) => [key, interpolate(data, transition.times, t, transition.ease)]));
    const { x, y, ...attrs } = values;
    const transform = tag === "g" && (x !== undefined || y !== undefined) ? `translate(${x ?? 0} ${y ?? 0})` : undefined;
    const Tag = tag;
    return <Tag {...props as any} {...attrs} {...(tag === "g" ? { transform } : { ...(x !== undefined ? {x} : {}), ...(y !== undefined ? {y} : {}) })}/>;
  };
}
export const loop = { g: makeElement("g"), rect: makeElement("rect"), circle: makeElement("circle") };
