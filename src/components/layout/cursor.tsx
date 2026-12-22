"use client";

import { useEffect, useRef } from "react";

// A small accent dot with a trailing ring and three fading trail dots.
// The ring morphs by context: a soft caret over text, a bigger circle over
// links, a dashed one over images. Clicks leave a short ripple.
// Only runs for mouse pointers; touch devices keep their normal cursor.
export function Cursor() {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box || !window.matchMedia("(pointer: fine)").matches) return;
    const [ring, dot, ...trails] = [...box.children] as HTMLElement[];

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const followers = [ring, ...trails].map((el) => ({ el, x: 0, y: 0 }));
    let x = 0;
    let y = 0;
    let raf = 0;
    let shown = false;

    const place = (el: HTMLElement, px: number, py: number) => {
      el.style.transform = `translate3d(${px}px, ${py}px, 0)`;
    };

    // Each follower chases the one before it, and the loop rests once they catch up.
    const loop = () => {
      let px = x;
      let py = y;
      let moving = false;
      followers.forEach((f, i) => {
        const ease = reduce ? 1 : i === 0 ? 0.18 : 0.32;
        f.x += (px - f.x) * ease;
        f.y += (py - f.y) * ease;
        if (Math.abs(px - f.x) + Math.abs(py - f.y) > 0.1) moving = true;
        place(f.el, f.x, f.y);
        px = f.x;
        py = f.y;
      });
      raf = moving ? requestAnimationFrame(loop) : 0;
    };

    const show = (visible: boolean) => {
      shown = visible;
      dot.style.opacity = ring.style.opacity = visible ? "1" : "0";
      trails.forEach((trail, i) => (trail.style.opacity = visible ? String(0.28 - i * 0.07) : "0"));
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      x = event.clientX;
      y = event.clientY;
      if (!shown) {
        document.documentElement.classList.add("has-custom-cursor");
        followers.forEach((f) => Object.assign(f, { x, y }));
        show(true);
      }
      place(dot, x, y);
      if (!raf) raf = requestAnimationFrame(loop);

      const target = event.target as Element | null;
      const link = Boolean(target?.closest("a[href], button, summary, label"));
      const media = !link && Boolean(target?.closest("img, canvas, video"));
      const text = !link && !media && Boolean(target?.closest("p, li, h1, h2, h3, h4, dd, dt, input"));
      ring.classList.toggle("is-link", link);
      ring.classList.toggle("is-media", media);
      ring.classList.toggle("is-text", text);
    };

    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      ring.classList.add("is-press");
      if (reduce) return;

      const at = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      const ripple = document.createElement("span");
      ripple.className = "cursor-ripple";
      document.body.appendChild(ripple);
      ripple.animate(
        [
          { transform: `${at} scale(0.4)`, opacity: 0.5 },
          { transform: `${at} scale(2.4)`, opacity: 0 },
        ],
        { duration: 450, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      ).onfinish = () => ripple.remove();
    };
    const onUp = () => ring.classList.remove("is-press");
    const onLeave = () => show(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, []);

  return (
    <div ref={boxRef} aria-hidden className="print:hidden">
      <div className="cursor-ring" />
      <div className="cursor-dot" />
      <div className="cursor-trail" />
      <div className="cursor-trail" />
      <div className="cursor-trail" />
    </div>
  );
}
