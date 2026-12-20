"use client";

import { useEffect, useRef } from "react";

const CELL = 13; // CSS px between dots
const FPS = 40;

// A field of overlapping waves plus a travelling ripple, so the dots
// drift like clouds with a bit of a pulse to them.
function field(nx: number, ny: number, t: number) {
  const w1 = Math.sin(nx * 6.0 + t * 1.5 + Math.sin(ny * 3.2 + t * 0.9) * 1.2);
  const w2 = Math.cos(ny * 5.2 - t * 1.1 + Math.sin(nx * 4.4 - t * 0.7) * 1.1);
  const drift = Math.sin((nx + ny) * 3.4 - t * 0.9);
  const ripple = Math.sin((nx * 2 + ny) * 9 - t * 2.2);
  let v = 0.46 + 0.22 * w1 + 0.18 * w2 + 0.12 * drift + 0.07 * ripple;
  v = Math.pow(Math.min(1, Math.max(0, v)), 1.15);
  v *= 1 - 0.42 * ny; // fade towards the top
  v *= 1 - 0.22 * nx; // and towards the right, keeping the name readable
  return Math.min(1, Math.max(0, v));
}

export function AnimatedBanner() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Stable aliases: the closures below run later, so TS can't narrow the originals.
    const el = canvas;
    const g = ctx;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let width = 0;
    let height = 0;
    let accent = "#ff8a4c";
    let paper = "#111110";
    let last = 0;
    const start = performance.now();

    function readTheme() {
      const styles = getComputedStyle(document.documentElement);
      accent = styles.getPropertyValue("--accent").trim() || accent;
      paper = styles.getPropertyValue("--paper").trim() || paper;
    }

    function resize() {
      const rect = el.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width;
      height = rect.height;
      el.width = Math.round(width * dpr);
      el.height = Math.round(height * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(t: number) {
      g.fillStyle = paper;
      g.fillRect(0, 0, width, height);
      g.fillStyle = accent;

      const cols = Math.ceil(width / CELL);
      const rows = Math.ceil(height / CELL);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const v = field(x / cols, y / rows, t);
          const r = v * CELL * 0.5;
          if (r < 0.4) continue;
          g.globalAlpha = 0.3 + 0.7 * v;
          g.beginPath();
          g.arc(x * CELL + CELL / 2, y * CELL + CELL / 2, r, 0, Math.PI * 2);
          g.fill();
        }
      }
      g.globalAlpha = 1;
    }

    function loop(now: number) {
      raf = requestAnimationFrame(loop);
      if (now - last < 1000 / FPS) return;
      last = now;
      draw((now - start) / 1000);
    }

    function play() {
      if (reduce || raf) return;
      raf = requestAnimationFrame(loop);
    }

    function pause() {
      cancelAnimationFrame(raf);
      raf = 0;
    }

    function onVisibility() {
      if (document.hidden) pause();
      else if (started) play();
    }

    readTheme();
    resize();

    let started = false;
    let idleHandle = 0;
    function begin() {
      if (started) return;
      started = true;
      if (reduce) draw(0);
      else play();
    }
    // Wait until the page has loaded, so the animation never competes with
    // the largest contentful paint.
    type IdleWindow = Window & {
      requestIdleCallback?: (cb: IdleRequestCallback, opts?: IdleRequestOptions) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const idleWindow = window as IdleWindow;
    function schedule() {
      if (idleWindow.requestIdleCallback) {
        idleHandle = idleWindow.requestIdleCallback(begin, { timeout: 1500 });
      } else {
        idleHandle = window.setTimeout(begin, 400);
      }
    }
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });

    const onResize = () => {
      resize();
      if (reduce) draw(0);
    };
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);

    // Re-read the palette when the theme class flips.
    const observer = new MutationObserver(() => {
      readTheme();
      if (reduce) draw(0);
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => {
      pause();
      window.removeEventListener("load", schedule);
      if (idleWindow.cancelIdleCallback) idleWindow.cancelIdleCallback(idleHandle);
      else window.clearTimeout(idleHandle);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 size-full" />;
}
