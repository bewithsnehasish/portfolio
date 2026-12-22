"use client";

import { useEffect, useSyncExternalStore } from "react";
import { play } from "@/lib/sound";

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

const isControl = (event: Event) =>
  Boolean((event.target as Element | null)?.closest?.("a[href], button, summary"));

// Gives links and buttons the sound of a real key: a knock going down and a
// lighter one coming up. Pieces with their own sound play it on top.
export function SoundEffects() {
  const enabled = useSoundEnabled();

  useEffect(() => {
    if (!enabled) return;
    const onDown = (event: PointerEvent) => {
      if (event.button === 0 && isControl(event)) play("press");
    };
    const onClick = (event: MouseEvent) => {
      if (isControl(event)) play("release");
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("click", onClick);
    };
  }, [enabled]);

  return null;
}
