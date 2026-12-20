"use client";

import { useEffect, useSyncExternalStore } from "react";
import { click, tick } from "@/lib/sound";

// Shared with the toggle: localStorage is the source of truth.
function subscribe(onChange: () => void) {
  window.addEventListener("soundchange", onChange);
  return () => window.removeEventListener("soundchange", onChange);
}
const getSnapshot = () => localStorage.getItem("sound") === "on";
const getServerSnapshot = () => false;

export function useSoundEnabled() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

// Plays the quiet tick/click kit once the visitor turns sound on.
export function SoundEffects() {
  const enabled = useSoundEnabled();

  useEffect(() => {
    if (!enabled) return;

    let lastY = window.scrollY;
    let travelled = 0;
    let lastTick = 0;

    const onScroll = () => {
      const y = window.scrollY;
      travelled += Math.abs(y - lastY);
      lastY = y;
      const now = performance.now();
      if (travelled > 150 && now - lastTick > 80) {
        travelled = 0;
        lastTick = now;
        tick();
      }
    };

    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("a, button, summary, input, label, [role=button]")) click();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick);
    };
  }, [enabled]);

  return null;
}
