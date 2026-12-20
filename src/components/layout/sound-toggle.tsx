"use client";

import { useSoundEnabled } from "@/components/layout/sound-effects";
import { Volume2, VolumeX } from "@/components/ui/icons";

// Turns the UI sound kit on or off; the choice is remembered.
export function SoundToggle() {
  const enabled = useSoundEnabled();

  function toggle() {
    const next = !enabled;
    localStorage.setItem("sound", next ? "on" : "off");
    window.dispatchEvent(new CustomEvent("soundchange"));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={enabled ? "Turn sound effects off" : "Turn sound effects on"}
      aria-pressed={enabled}
      className="grid size-8 place-items-center border border-transparent text-muted transition-colors hover:border-line hover:bg-surface hover:text-ink"
    >
      {enabled ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
    </button>
  );
}
