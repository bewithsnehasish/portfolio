"use client";

import { useState, type PointerEvent } from "react";
import { playNote } from "@/lib/sound";

// Reads out the day under the pointer. The squares come in as children, already
// rendered on the server, so the data isn't sent to the browser twice.
export function Heatmap({ summary, children }: { summary: string; children: React.ReactNode }) {
  const [day, setDay] = useState<string>();

  // With sound on, busier days ring higher and quiet days stay silent.
  const read = (event: PointerEvent) => {
    const { day: text, level } = (event.target as HTMLElement).dataset;
    setDay(text);
    if (Number(level)) playNote(Number(level) * 2 + 2);
  };

  return (
    <div className="border border-line bg-paper p-4">
      <div onPointerOver={read} onPointerLeave={() => setDay(undefined)}>
        {children}
      </div>
      <p className={`mt-3 font-mono text-[12px] ${day ? "text-accent" : "text-muted"}`}>
        {day ?? summary}
      </p>
    </div>
  );
}
