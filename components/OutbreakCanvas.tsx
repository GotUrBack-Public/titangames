"use client";

import { useEffect, useRef } from "react";
import { numberLocale, ui, type Lang } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

/**
 * Outbreak-Karte: Eine Stadt aus Lichtpunkten, von oben gesehen. Von Patient
 * Null aus breitet sich ein Ausbruch über Straßenblöcke aus. Klick oder Tippen
 * setzt einen neuen Herd. Bei reduzierter Bewegung wird ein Standbild gezeigt.
 */

type Colors = { accent: string; fg: string; dead?: string };

type Props = {
  lang: Lang;
  /** Farben für beide Designs; gewählt wird nach data-theme auf <html> */
  palette: { dark: Colors; light: Colors };
  /** Startpunkt von Patient Null, relativ (0–1) */
  origin?: [number, number];
  className?: string;
};

const S = 0; // gesund
const I = 1; // infiziert
const R = 2; // gefallen

const CELL = 11;
const TICK_MS = 85;

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// kleine deterministische Zufallsfunktion, damit die Stadt bei jedem Laden gleich aussieht
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function OutbreakCanvas({ lang, palette, origin = [0.7, 0.42], className = "" }: Props) {
  const t = ui[lang].canvas;
  const [theme] = useTheme();
  const { accent, fg, dead = theme === "dark" ? "#7A2E2B" : "#9B3A33" } = palette[theme];
  const light = theme === "light";
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dayRef = useRef<HTMLSpanElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [ar, ag, ab] = hexToRgb(accent);
    const [fr, fgc, fb] = hexToRgb(fg);
    const [dr, dg, db] = hexToRgb(dead);

    let cols = 0;
    let rows = 0;
    let w = 0;
    let h = 0;
    let dpr = 1;
    // Pro Zelle: -1 = keine Person (Straße/Park), sonst Zustand
    let state = new Int8Array(0);
    let timer = new Uint8Array(0);
    let jx = new Float32Array(0);
    let jy = new Float32Array(0);
    let infectedList: number[] = [];
    let ticks = 0;
    let population = 0;
    let fallen = 0;
    let fade = 1;
    let resetting = false;
    let start0: [number, number] = origin;

    function build() {
      const rect = canvas!.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(w / CELL) + 1;
      rows = Math.ceil(h / CELL) + 1;
      const n = cols * rows;
      state = new Int8Array(n);
      timer = new Uint8Array(n);
      jx = new Float32Array(n);
      jy = new Float32Array(n);

      const rand = mulberry32(7);
      // Straßenraster mit unregelmäßigen Blockgrößen
      const streetCols = new Set<number>();
      const streetRows = new Set<number>();
      for (let x = 0; x < cols; x += 5 + Math.floor(rand() * 5)) streetCols.add(x);
      for (let y = 0; y < rows; y += 4 + Math.floor(rand() * 5)) streetRows.add(y);
      // eine diagonale Hauptstraße und ein Fluss geben der Stadt Charakter
      const river = (x: number) => rows * 0.78 + Math.sin(x / 9) * 3 - x * 0.12;

      population = 0;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          const onStreet = streetCols.has(x) || streetRows.has(y);
          const onAvenue = Math.abs(x - y * 1.6 - cols * 0.1) < 0.9;
          const onRiver = Math.abs(y - river(x)) < 1.6;
          const park = (x * 7 + y * 13) % 97 < 3 && rand() < 0.9;
          if (onStreet || onAvenue || onRiver || park || rand() < 0.08) {
            state[i] = -1;
          } else {
            state[i] = S;
            population++;
          }
          jx[i] = (rand() - 0.5) * 3;
          jy[i] = (rand() - 0.5) * 3;
        }
      }
      infectedList = [];
      fallen = 0;
      ticks = 0;
      seed(start0[0] * w, start0[1] * h);
      for (let k = 0; k < 18; k++) step();
    }

    function nearestPerson(px: number, py: number): number {
      const cx = Math.round(px / CELL);
      const cy = Math.round(py / CELL);
      for (let r = 0; r < 6; r++) {
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            const x = cx + dx;
            const y = cy + dy;
            if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
            const i = y * cols + x;
            if (state[i] === S) return i;
          }
        }
      }
      return -1;
    }

    function seed(px: number, py: number): number {
      const i = nearestPerson(px, py);
      if (i < 0) return -1;
      state[i] = I;
      timer[i] = 0;
      infectedList.push(i);
      return i;
    }

    function step() {
      ticks++;
      const next: number[] = [];
      for (const i of infectedList) {
        timer[i]++;
        const x = i % cols;
        const y = (i - x) / cols;
        // Ansteckung: Nachbarn, über Straßen hinweg mit geringerer Chance
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (!dx && !dy) continue;
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
            const j = ny * cols + nx;
            if (state[j] !== S) continue;
            const far = Math.abs(dx) === 2 || Math.abs(dy) === 2;
            if (Math.random() < (far ? 0.012 : 0.07)) {
              state[j] = I;
              timer[j] = 0;
              next.push(j);
            }
          }
        }
        if (timer[i] > 26 + ((i * 31) % 18)) {
          state[i] = R;
          fallen++;
        } else {
          next.push(i);
        }
      }
      // gelegentlicher Sprung: jemand reist in einen anderen Stadtteil
      if (infectedList.length > 40 && Math.random() < 0.02) {
        const j = seed(Math.random() * w, Math.random() * h);
        if (j >= 0) next.push(j);
      }
      infectedList = next;

      if (!resetting && (infectedList.length === 0 || fallen > population * 0.86)) {
        resetting = true;
      }
    }

    function draw(now: number) {
      ctx!.clearRect(0, 0, w, h);
      const pulse = 0.75 + Math.sin(now / 260) * 0.25;
      ctx!.globalAlpha = fade;

      // gesund
      ctx!.fillStyle = `rgba(${fr},${fgc},${fb},${light ? 0.2 : 0.24})`;
      for (let i = 0; i < state.length; i++) {
        if (state[i] !== S) continue;
        const x = i % cols;
        const y = (i - x) / cols;
        ctx!.fillRect(x * CELL + jx[i], y * CELL + jy[i], 2, 2);
      }
      // gefallen
      ctx!.fillStyle = `rgba(${dr},${dg},${db},0.85)`;
      for (let i = 0; i < state.length; i++) {
        if (state[i] !== R) continue;
        const x = i % cols;
        const y = (i - x) / cols;
        ctx!.fillRect(x * CELL + jx[i] - 0.5, y * CELL + jy[i] - 0.5, 3, 3);
      }
      // infiziert, mit Leuchten
      for (const i of infectedList) {
        const x = (i % cols) * CELL + jx[i];
        const y = Math.floor(i / cols) * CELL + jy[i];
        const fresh = Math.max(0, 1 - timer[i] / 30);
        if (fresh > 0) {
          ctx!.fillStyle = `rgba(${ar},${ag},${ab},${fresh * (light ? 0.4 : 0.28) * pulse})`;
          ctx!.fillRect(x - 3, y - 3, 8, 8);
        }
        ctx!.fillStyle = `rgba(${ar},${ag},${ab},${0.55 + fresh * 0.45})`;
        ctx!.fillRect(x - 0.5, y - 0.5, 3, 3);
      }
      ctx!.globalAlpha = 1;
    }

    function updateReadout() {
      const hours = ticks * 0.25;
      const day = Math.floor(hours / 24) + 1;
      const hh = String(Math.floor(hours % 24)).padStart(2, "0");
      const mm = String(Math.floor((hours * 60) % 60)).padStart(2, "0");
      if (dayRef.current) dayRef.current.textContent = t.clock(day, hh, mm);
      if (countRef.current)
        countRef.current.textContent = (infectedList.length + fallen).toLocaleString(numberLocale[lang]);
    }

    build();

    let raf = 0;
    let last = 0;
    let running = false;
    let visible = true;

    if (reduceMotion) {
      for (let k = 0; k < 70; k++) step();
      draw(0);
      updateReadout();
    }

    function loop(now: number) {
      if (!running) return;
      if (now - last > TICK_MS) {
        last = now;
        if (resetting) {
          fade -= 0.08;
          if (fade <= 0) {
            fade = 0;
            resetting = false;
            start0 = [0.45 + Math.random() * 0.45, 0.2 + Math.random() * 0.55];
            build();
          }
        } else if (fade < 1) {
          fade = Math.min(1, fade + 0.1);
          step();
        } else {
          step();
        }
        updateReadout();
      }
      draw(now);
      raf = requestAnimationFrame(loop);
    }

    function start() {
      if (reduceMotion || running || !visible || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(loop);
    }
    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(canvas);

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        build();
        if (reduceMotion) {
          for (let k = 0; k < 70; k++) step();
          draw(0);
          updateReadout();
        }
      }, 150);
    });
    ro.observe(canvas);

    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      seed(e.clientX - rect.left, e.clientY - rect.top);
      if (reduceMotion) {
        for (let k = 0; k < 20; k++) step();
        draw(0);
        updateReadout();
      }
    };
    canvas.addEventListener("pointerdown", onPointer);

    start();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointerdown", onPointer);
      window.clearTimeout(resizeTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accent, fg, dead, lang]);

  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full cursor-crosshair touch-manipulation"
        role="img"
        aria-label={t.label}
      />
      <div
        className="meta pointer-events-none absolute right-5 top-5 text-right text-g-muted sm:right-8 sm:top-7 lg:right-12"
        aria-hidden="true"
      >
        <span ref={dayRef} className="block tabular-nums">{t.clock(1, "00", "00")}</span>
        <span className="block">
          {t.affected} <span ref={countRef} className="tabular-nums text-g-accent-text">1</span>
        </span>
      </div>
    </div>
  );
}
