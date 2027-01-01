type Picture = {
  fps?: number;
  measure: () => boolean; // fits the canvas to its parent, and says whether that changed it
  restyle: () => void; // reads the theme's colours
  draw: (time: number, step: number) => void; // in seconds, a step of 0 is a still
};

// Keeps a canvas moving while it is on screen. Visitors who ask for less motion get a
// still picture, drawn again only when the size or the theme changes, or when asked.
export function runLoop(canvas: HTMLCanvasElement, { fps = 24, measure, restyle, draw }: Picture) {
  const pace = 1000 / fps;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const began = performance.now();
  let visible = false;
  let frame = 0;
  let last = 0;

  const redraw = () => draw(calm.matches ? 7 : (performance.now() - began) / 1000, 0);

  function loop(now: number) {
    frame = requestAnimationFrame(loop);
    if (now - last < pace - 3) return;
    draw((now - began) / 1000, Math.min((now - last) / 1000, 0.1));
    last = now;
  }

  function update() {
    const moving = visible && !document.hidden && !calm.matches;
    if (moving && !frame) {
      last = performance.now() - pace;
      frame = requestAnimationFrame(loop);
    } else if (!moving) {
      cancelAnimationFrame(frame);
      frame = 0;
      if (calm.matches) redraw();
    }
  }

  const resize = () => {
    if (measure()) redraw();
  };
  restyle();
  resize();
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas.parentElement!);
  const sight = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting; // the newest, after a fast scroll
    update();
  });
  sight.observe(canvas);
  const theme = new MutationObserver(() => {
    restyle();
    redraw();
  });
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  document.addEventListener("visibilitychange", update);
  calm.addEventListener("change", update);

  return {
    redraw,
    stop() {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      sight.disconnect();
      theme.disconnect();
      document.removeEventListener("visibilitychange", update);
      calm.removeEventListener("change", update);
    },
  };
}
