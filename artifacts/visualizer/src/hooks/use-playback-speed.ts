import { useEffect, useState } from "react";
const key = "packetracing-playback-rate";
export function usePlaybackRate() {
  const [rate, setRate] = useState(1);
  useEffect(() => {
    try { const value = Number(localStorage.getItem(key)); if ([0.5, 1, 1.5, 2].includes(value)) setRate(value); } catch { /* optional storage */ }
  }, []);
  return [rate, (value: number) => {
    setRate(value);
    try { localStorage.setItem(key, String(value)); } catch { /* optional storage */ }
  }] as const;
}
