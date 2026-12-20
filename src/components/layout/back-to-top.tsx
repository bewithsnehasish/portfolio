"use client";

import { useSyncExternalStore } from "react";
import { ArrowUp } from "@/components/ui/icons";

// Floating button that appears once the page is scrolled.
function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}
const getSnapshot = () => window.scrollY > 600;
const getServerSnapshot = () => false;

export function BackToTop() {
  const visible = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      }}
      className={`fixed right-5 bottom-5 z-40 grid size-10 place-items-center rounded-full border border-line-strong bg-surface text-muted shadow-lg transition-all duration-200 hover:border-accent hover:text-accent ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"
      }`}
    >
      <ArrowUp className="size-4" />
    </button>
  );
}
