"use client";

import { useEffect, useRef } from "react";

// An interactive dithered wordmark: the word is rasterised into a dot grid
// and thresholded with an 8x8 Bayer matrix. A pointer field diffuses through
// the grid, so moving the mouse (or tapping) lights up dots around it.

const WORD = "bewithsnehasish";
const SHORT_WORD = "sneh"; // the full handle is too fine to read on a phone
const FRAME_MS = 1000 / 30;

// Standard ordered-dither matrix, built recursively.
function bayerMatrix(n: number): number[][] {
  if (n === 1) return [[0]];
  const half = bayerMatrix(n / 2);
  const s = half.length;
  const out = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const v = half[y][x] * 4;
      out[y][x] = v;
      out[y][x + s] = v + 2;
      out[y + s][x] = v + 3;
      out[y + s][x + s] = v + 1;
    }
  }
  return out;
}
const BAYER = bayerMatrix(8).flat();

export function DitherWordmark() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const g = ctx;
    // Stable aliases: the closures below run later, so TS can't narrow the originals.
    const el = canvas;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let cell = 4;
    let cols = 0;
    let rows = 0;
    let mask = new Float32Array(0);
    let field = new Float32Array(0);
    let next = new Float32Array(0);
    let fade = new Float32Array(0);
    let color = "#ff8a4c";
    let family = "Georgia, serif";
    let reveal = 0;
    let startedAt = 0;
    let nextDrop = 0;
    let raf = 0;
    let lastFrame = 0;
    let visible = false;
    let started = false;
    let prevX = -1;
    let prevY = -1;

    function setup() {
      const rect = el.getBoundingClientRect();
      if (!rect.width) return;
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.round(width * dpr);
      el.height = Math.round(height * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);

      const styles = getComputedStyle(document.documentElement);
      color = styles.getPropertyValue("--accent").trim() || color;
      family = styles.getPropertyValue("--font-instrument-serif").trim() || family;

      cell = width < 520 ? 3 : 4;
      cols = Math.ceil(width / cell);
      rows = Math.ceil(height / cell);
      const size = cols * rows;
      mask = new Float32Array(size);
      field = new Float32Array(size);
      next = new Float32Array(size);

      // Rows fade in from the top so the band blends into the page.
      fade = new Float32Array(rows);
      for (let y = 0; y < rows; y++) {
        const t = Math.min(1, y / (0.25 * rows));
        fade[y] = t * t * (3 - 2 * t);
      }

      // Rasterise the word tiny - one pixel per grid cell - then read alpha.
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const offCtx = off.getContext("2d", { willReadFrequently: true });
      if (offCtx) {
        const word = width < 520 ? SHORT_WORD : WORD;
        offCtx.font = `400 100px ${family}`;
        const measured = offCtx.measureText(word).width || 400;
        const byWidth = ((cols * 0.9) / measured) * 100;
        const fontSize = Math.min(byWidth, rows * 0.8);
        offCtx.font = `400 ${fontSize}px ${family}`;
        offCtx.textAlign = "center";
        offCtx.textBaseline = "alphabetic";
        offCtx.fillStyle = "#000";
        offCtx.fillText(word, cols / 2, rows * 0.78);
        const pixels = offCtx.getImageData(0, 0, cols, rows).data;
        for (let i = 0; i < mask.length; i++) {
          mask[i] = pixels[i * 4 + 3] / 255;
        }
      }
    }

    function deposit(x: number, y: number, strength: number, radius = 2) {
      const cx = Math.round(x / cell);
      const cy = Math.round(y / cell);
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const gx = cx + dx;
          const gy = cy + dy;
          if (gx < 1 || gy < 1 || gx >= cols - 1 || gy >= rows - 1) continue;
          const d = Math.hypot(dx, dy) / (radius + 0.5);
          if (d < 1) field[gy * cols + gx] += strength * (1 - d * d);
        }
      }
    }

    // One relaxation pass of the pointer field.
    function diffuse() {
      for (let y = 1; y < rows - 1; y++) {
        const offset = y * cols;
        for (let x = 1; x < cols - 1; x++) {
          const i = offset + x;
          next[i] =
            0.972 *
            ((field[i - 1] + field[i + 1] + field[i - cols] + field[i + cols]) * 0.5 - next[i]);
        }
      }
      const swap = field;
      field = next;
      next = swap;
    }

    function draw(now: number) {
      g.clearRect(0, 0, width, height);
      g.fillStyle = color;
      const dot = cell - 1;
      const time = now * 0.001;
      const still = reduce.matches;

      g.beginPath();
      for (let y = 0; y < rows; y++) {
        const alpha = fade[y] * reveal;
        if (alpha <= 0) continue;
        const ratio = y / rows;
        const base = 0.03 + ratio * ratio * 0.07;
        const bayerRow = (y & 7) * 8;
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          const glyph = mask[i];
          const wave = still
            ? 0
            : Math.sin(0.045 * x + 0.55 * time) * Math.sin(0.11 * y - 0.4 * time) +
              0.6 * Math.sin((x + y) * 0.028 - 0.3 * time);
          const density =
            (base + 0.58 * glyph + wave * (0.04 + 0.1 * glyph) + field[i] * (0.55 + 0.5 * glyph)) *
            alpha;
          if (64 * density > BAYER[bayerRow + (x & 7)] + 0.5) {
            g.rect(x * cell, y * cell, dot, dot);
          }
        }
      }
      g.fill();
    }

    function step(now: number) {
      if (!visible || document.hidden) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(step);
      if (now - lastFrame < FRAME_MS - 2) return;
      lastFrame = now;

      if (reveal < 1) {
        const progress = reduce.matches ? 1 : Math.min(1, (now - startedAt) / 1100);
        reveal = 1 - Math.pow(1 - progress, 3);
      }
      if (reduce.matches) {
        draw(now);
        return;
      }
      if (now > nextDrop) {
        nextDrop = now + 1600 + 2600 * Math.random();
        deposit(
          width * (0.12 + 0.76 * Math.random()),
          height * (0.3 + 0.45 * Math.random()),
          0.55,
        );
      }
      diffuse();
      draw(now);
    }

    function start() {
      if (!raf && visible && !document.hidden) {
        lastFrame = 0;
        raf = requestAnimationFrame(step);
      }
    }
    function stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }
    function refresh() {
      setup();
      if (reduce.matches) draw(performance.now());
    }

    const point = (event: PointerEvent): [number, number] => {
      const rect = el.getBoundingClientRect();
      return [event.clientX - rect.left, event.clientY - rect.top];
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!visible || reduce.matches) return;
      if (event.pointerType !== "mouse" && !event.buttons && event.pressure === 0) return;
      const [x, y] = point(event);
      if (y < -20 || y > height + 20) {
        prevX = -1;
        return;
      }
      if (prevX >= 0) {
        const distance = Math.hypot(x - prevX, y - prevY);
        const steps = Math.max(1, Math.min(12, Math.round(distance / (2 * cell))));
        const strength = Math.min(0.5, 0.06 + 0.012 * distance);
        for (let i = 1; i <= steps; i++) {
          deposit(
            prevX + ((x - prevX) * i) / steps,
            prevY + ((y - prevY) * i) / steps,
            strength / steps + 0.03,
            1,
          );
        }
      }
      prevX = x;
      prevY = y;
    };
    const onPointerDown = (event: PointerEvent) => {
      if (reduce.matches) return;
      const [x, y] = point(event);
      deposit(x, y, 1.6, 3);
      start();
    };
    const onPointerUp = () => {
      prevX = -1;
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !started) {
        started = true;
        startedAt = performance.now();
        nextDrop = startedAt + 900;
      }
      if (visible) start();
      else stop();
    });
    intersection.observe(canvas);

    const resize = new ResizeObserver(refresh);
    resize.observe(canvas);
    const theme = new MutationObserver(refresh);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    reduce.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointerdown", onPointerDown);
    document.fonts?.load(`400 100px ${family}`).then(refresh, () => {});

    setup();

    return () => {
      stop();
      intersection.disconnect();
      resize.disconnect();
      theme.disconnect();
      reduce.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="block h-[170px] w-full touch-manipulation sm:h-[240px]"
    />
  );
}
