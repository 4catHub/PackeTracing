import { useState } from "react";

export function readSceneFrame(max: number): number | null {
  if (typeof window === "undefined") return null;
  const raw = new URLSearchParams(window.location.search).get("scene");
  if (raw === null || !/^\d+$/.test(raw)) return null;
  const frame = Number(raw);
  return frame <= max ? frame : null;
}

/** Scenario selections are only written on explicit interaction, never on playback ticks. */
export function useSceneChoice<T extends string>(parameter: string, initial: T, allowed: readonly T[]): [T, (value: T) => void] {
  const [choice, setChoice] = useState<T>(() => {
    if (typeof window === "undefined") return initial;
    const value = new URLSearchParams(window.location.search).get(parameter);
    return allowed.find(item => item === value) ?? initial;
  });
  return [choice, value => {
    if (!allowed.includes(value)) return;
    const url = new URL(window.location.href);
    url.searchParams.set(parameter, value);
    url.searchParams.delete("scene");
    window.history.replaceState(window.history.state, "", url);
    setChoice(value);
  }];
}

export function sceneLink(frame: number) {
  const url = new URL(window.location.href);
  url.searchParams.set("scene", String(frame));
  url.hash = "visualization";
  return url.href;
}
