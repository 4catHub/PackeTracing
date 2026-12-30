import { useEffect, useState } from "react";

type Preferences = { favorites: string[]; recent: string[] };
const empty: Preferences = { favorites: [], recent: [] };
const key = "packetracing-library-v1";
function read(): Preferences {
  try {
    const stored = JSON.parse(localStorage.getItem(key) ?? "{}");
    const strings = (items: unknown) => Array.isArray(items) ? items.filter((item): item is string => typeof item === "string") : [];
    return { favorites: strings(stored.favorites), recent: strings(stored.recent).slice(0, 20) };
  } catch { return empty; }
}
function write(value: Preferences) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* browsing without storage remains usable */ }
  window.dispatchEvent(new Event("packetracing-library-change"));
}
export function useLibraryPreferences() {
  const [value, setValue] = useState(empty);
  useEffect(() => {
    const sync = () => setValue(read());
    sync();
    window.addEventListener("packetracing-library-change", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("packetracing-library-change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return {
    ...value,
    toggleFavorite(slug: string) {
      const current = read();
      write({ ...current, favorites: current.favorites.includes(slug) ? current.favorites.filter(s => s !== slug) : [...current.favorites, slug] });
    },
    remember(slug: string) {
      const current = read();
      if (current.recent[0] !== slug) write({ ...current, recent: [slug, ...current.recent.filter(s => s !== slug)].slice(0, 20) });
    },
  };
}
