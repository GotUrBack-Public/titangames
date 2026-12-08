"use client";

import { useEffect, useState } from "react";

import { THEME_KEY, type Theme } from "./theme-script";

export type { Theme };

function read(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

/** Aktuelles Design; aktualisiert sich, wenn es irgendwo umgeschaltet wird. */
export function useTheme(): [Theme, (t: Theme) => void] {
  const [theme, setThemeState] = useState<Theme>("light");

  useEffect(() => {
    setThemeState(read());
    const mo = new MutationObserver(() => setThemeState(read()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    // Folgt dem Gerät, solange niemand selbst gewählt hat
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      try {
        if (localStorage.getItem(THEME_KEY)) return;
      } catch {
        /* ignorieren */
      }
      document.documentElement.setAttribute("data-theme", mq.matches ? "dark" : "light");
    };
    mq.addEventListener("change", onChange);
    return () => {
      mo.disconnect();
      mq.removeEventListener("change", onChange);
    };
  }, []);

  const setTheme = (t: Theme) => {
    const root = document.documentElement;
    root.classList.add("theme-anim");
    root.setAttribute("data-theme", t);
    try {
      localStorage.setItem(THEME_KEY, t);
    } catch {
      /* privater Modus: Wahl gilt nur für diesen Besuch */
    }
    window.setTimeout(() => root.classList.remove("theme-anim"), 300);
  };

  return [theme, setTheme];
}
