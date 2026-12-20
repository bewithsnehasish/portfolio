"use client";

import { useEffect, useRef } from "react";

// A small accent dot with a trailing ring and three fading trail dots.
// The ring morphs by context: a soft caret over text, a bigger circle over
// links, a dashed one over images. Clicks leave a short ripple.
// Only runs for mouse pointers; touch devices keep their normal cursor.
export function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const trailA = useRef<HTMLDivElement>(null);
  const trailB = useRef<HTMLDivElement>(null);
  const trailC = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const trails = [trailA.current, trailB.current, trailC.current].filter((el): el is HTMLDivElement => Boolean(el));
    if (!dot || !ring) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.add("has-custom-cursor");

    let x = -100;
    let y = -100;
    let rx = x;
    let ry = y;
    const tx = trails.map(() => x);
    const ty = trails.map(() => y);
    let raf = 0;

    const loop = () => {
      const ringEase = reduce ? 1 : 0.18;
      rx += (x - rx) * ringEase;
      ry += (y - ry) * ringEase;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;

      let px = rx;
      let py = ry;
      trails.forEach((trail, i) => {
        const ease = reduce ? 1 : 0.32;
        tx[i] += (px - tx[i]) * ease;
        ty[i] += (py - ty[i]) * ease;
        trail.style.transform = `translate3d(${tx[i]}px, ${ty[i]}px, 0)`;
        px = tx[i];
        py = ty[i];
      });

      raf = requestAnimationFrame(loop);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      if (!raf) raf = requestAnimationFrame(loop); // only animate once the mouse is in use
      x = event.clientX;
      y = event.clientY;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      dot.style.opacity = "1";
      ring.style.opacity = "1";
      trails.forEach((trail, i) => (trail.style.opacity = String(0.28 - i * 0.07)));

      const target = event.target as Element | null;
      const interactive = target?.closest("a, button, summary, label, [role=button]");
      const media = target?.closest("img, canvas, video");
      const text = target?.closest("p, li, h1, h2, h3, h4, blockquote, dd, dt");
      ring.classList.toggle("is-link", Boolean(interactive));
      ring.classList.toggle("is-media", !interactive && Boolean(media));
      ring.classList.toggle("is-text", !interactive && !media && Boolean(text));


    };

    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      ring.classList.add("is-press");
      if (reduce) return;

      const ripple = document.createElement("span");
      ripple.className = "cursor-ripple";
      ripple.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      document.body.appendChild(ripple);
      ripple
        .animate(
          [
            { transform: `translate3d(${event.clientX}px, ${event.clientY}px, 0) scale(0.4)`, opacity: 0.5 },
            { transform: `translate3d(${event.clientX}px, ${event.clientY}px, 0) scale(2.4)`, opacity: 0 },
          ],
          { duration: 450, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        )
        .addEventListener("finish", () => ripple.remove());
    };
    const onUp = () => ring.classList.remove("is-press");
    const onLeave = () => {
      dot.style.opacity = "0";
      ring.style.opacity = "0";
      trails.forEach((trail) => (trail.style.opacity = "0"));
    };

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
    <>
      <div ref={trailA} aria-hidden className="cursor-trail" />
      <div ref={trailB} aria-hidden className="cursor-trail" />
      <div ref={trailC} aria-hidden className="cursor-trail" />
      <div ref={ringRef} aria-hidden className="cursor-ring" />
      <div ref={dotRef} aria-hidden className="cursor-dot" />
    </>
  );
}
