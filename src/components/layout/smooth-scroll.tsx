"use client";

import "lenis/dist/lenis.css";
import type Lenis from "lenis";
import { useEffect } from "react";

// Smooth scrolling for mouse wheels and section links. It loads after the page
// is up, and only for a mouse: phones already scroll smoothly on their own.
export function SmoothScroll() {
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
