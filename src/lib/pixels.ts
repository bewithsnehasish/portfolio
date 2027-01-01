import { runLoop } from "@/lib/loop";

// Everything the pixel art shares: the journey in the footer, the logo, the icons and mini
// Sneh in the header. A scene is a small canvas with one pixel per dot, which CSS scales up and
// cuts into squares, so even a full-width scene costs very little to draw.

// Shades go from 0 (nothing) through 1 (ember) to 5 (cream), and may be fractions.
// An ordered-dither matrix turns the fractions into a pattern of the two nearest shades.
const ORDER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28,
  52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39,
  13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
].map((order) => (order + 0.5) / 64);

export function dither(shade: number, x: number, y: number) {
  return Math.min(5, Math.max(0, Math.floor(shade + ORDER[(y & 7) * 8 + (x & 7)])));
}

export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const smooth = (u: number) => u * u * (3 - 2 * u);

// The same "random" number every time for the same place.
export function scatter(x: number, y = 0) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

const TABLE = Float32Array.from({ length: 4096 }, (_, i) => scatter(i & 63, i >> 6));

// Soft, cloudy noise between 0 and 1.
export function noise(x: number, y: number) {
  const [left, top] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [smooth(x - left), smooth(y - top)];
  const at = (dx: number, dy: number) => TABLE[((top + dy) & 63) * 64 + ((left + dx) & 63)];
  const above = at(0, 0) + (at(1, 0) - at(0, 0)) * u;
  const below = at(0, 1) + (at(1, 1) - at(0, 1)) * u;
  return above + (below - above) * v;
}

export type Frame = {
  cols: number;
  rows: number;
  time: number; // seconds since the scene began
  step: number; // seconds since the last frame, 0 when nothing should move
  dark: boolean; // which theme is on
  plot: (x: number, y: number, shade: number) => void;
};

export type Scene = {
  fps?: number;
  resize: (cols: number, rows: number) => void;
  paint: (frame: Frame) => void;
};

// A spark: where it is and where it's going, in dots, and how much life it has left.
export type Spark = { x: number; y: number; dx: number; dy: number; life: number; fade: number };

// Moves and draws sparks, and returns the ones still glowing.
export function fly(sparks: Spark[], { step, plot }: Frame, gravity: number) {
  return sparks.filter((spark) => {
    spark.x += spark.dx * step;
    spark.y += spark.dy * step;
    spark.dy += gravity * step;
    spark.life -= spark.fade * step;
    if (spark.life <= 0) return false;
    plot(Math.round(spark.x), Math.round(spark.y), Math.ceil(spark.life * 5));
    return true;
  });
}

// Runs a scene on a canvas that has one pixel for every dot.
export function runScene(canvas: HTMLCanvasElement, scene: Scene) {
  const context = canvas.getContext("2d");
  if (!context) return { stop() {}, redraw() {} };
  let image = context.createImageData(1, 1);
  let dots = new Uint32Array(image.data.buffer);
  let shades = new Uint32Array(6);
  let dark = true;
  let size = ""; // kept here, as React can hand a new scene a canvas that was used before

  return runLoop(canvas, {
    fps: scene.fps,

    measure() {
      const dot = parseFloat(getComputedStyle(canvas).getPropertyValue("--dot-size")) || 4;
      const box = canvas.parentElement!.getBoundingClientRect();
      const [cols, rows] = [Math.ceil(box.width / dot), Math.ceil(box.height / dot)];
      if (!cols || !rows || size === `${cols} ${rows}`) return false;
      size = `${cols} ${rows}`;
      Object.assign(canvas, { width: cols, height: rows });
      Object.assign(canvas.style, { width: `${cols * dot}px`, height: `${rows * dot}px` });
      image = context.createImageData(cols, rows);
      dots = new Uint32Array(image.data.buffer);
      scene.resize(cols, rows);
      return true;
    },

    restyle() {
      const styles = getComputedStyle(canvas);
      dark = document.documentElement.classList.contains("dark");
      shades = Uint32Array.from([0, 1, 2, 3, 4, 5], (shade) => {
        if (!shade) return 0;
        const hex = parseInt(styles.getPropertyValue(`--shade-${shade}`).trim().slice(1), 16);
        return (0xff000000 | ((hex & 0xff) << 16) | (hex & 0xff00) | (hex >> 16)) >>> 0;
      });
    },

    draw(time, step) {
      const { width: cols, height: rows } = canvas;
      dots.fill(0);
      scene.paint({
        cols,
        rows,
        time,
        step,
        dark,
        plot(x, y, shade) {
          if (shade >= 0 && x >= 0 && y >= 0 && x < cols && y < rows) dots[y * cols + x] = shades[shade];
        },
      });
      context.putImageData(image, 0, 0);
    },
  });
}

// Where a pointer event landed, in dots.
export function dotAt(canvas: HTMLCanvasElement, event: PointerEvent) {
  const box = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - box.left) / box.width) * canvas.width,
    y: ((event.clientY - box.top) / box.height) * canvas.height,
  };
}

// The outline of every dot with a mark, to draw small pixel art as one SVG path.
export function squares(rows: string[], mark: string) {
  return rows.flatMap((row, y) => [...row].map((dot, x) => (dot === mark ? `M${x} ${y}h1v1h-1z` : ""))).join("");
}
