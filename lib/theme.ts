"use client";
import { useSyncExternalStore } from "react";

// Single Game Night UI kit. Palette tokens live in app/globals.css under [data-theme="table"]
// and the signature object (a fanned hand of cards) lives in components/kit.tsx.
export const THEMES = [
  {
    id: "table",
    name: "Game Night",
    blurb: "Green felt table, card-stock panels, gold and card-red accents",
    swatch: ["#0E3B2C", "#FBF6EA", "#E8B53E", "#C2283A"],
    noun: "card",
    shape: "square",
    deal: "Deal the cards",
    back: "Back to the lobby",
  },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];
export type Theme = (typeof THEMES)[number];
export const THEME_KEY = "imposter:theme";
const DEFAULT: ThemeId = "table";

const listeners = new Set<() => void>();
const current = (): ThemeId => DEFAULT;

function setTheme(id: ThemeId) {
  document.documentElement.dataset.theme = id;
  try {
    localStorage.setItem(THEME_KEY, id);
  } catch {}
  listeners.forEach((l) => l());
}

export function useTheme(): [Theme, (id: ThemeId) => void] {
  const id = useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    current,
    () => DEFAULT,
  );
  return [THEMES[0] ?? THEMES.find((t) => t.id === id)!, setTheme];
}

// Runs in <head> before paint so the single Game Night theme is always applied.
export const themeBootScript = `try{document.documentElement.dataset.theme="table";localStorage.setItem("${THEME_KEY}","table")}catch(e){}`;
