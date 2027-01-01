"use client";

import "lenis/dist/lenis.css";
import type Lenis from "lenis";
import { useEffect } from "react";

// Smooth scrolling for mouse wheels and section links. It loads after the page
// is up, and only for a mouse: phones already scroll smoothly on their own.
export function SmoothScroll() {
  // A link straight to a section starts scrolling before the fonts are in, and they
  // move everything below them. Aim again once they are, unless the visitor took over.
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (!target) return;
    const taken = new AbortController();
    for (const act of ["wheel", "touchstart", "pointerdown", "keydown"]) {
      window.addEventListener(act, () => taken.abort(), { passive: true, signal: taken.signal });
    }
    document.fonts.ready.then(() => {
      if (!taken.signal.aborted) target.scrollIntoView();
      taken.abort();
    });
    return () => taken.abort();
  }, []);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) {
      return;
    }
    let lenis: Lenis | undefined;
    let gone = false;
    import("lenis").then(({ default: Lenis }) => {
      if (!gone) lenis = new Lenis({ autoRaf: true, anchors: true, stopInertiaOnNavigate: true });
    });
    return () => {
      gone = true;
      lenis?.destroy();
    };
  }, []);

  return null;
}
