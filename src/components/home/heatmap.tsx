"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { playNote } from "@/lib/sound";

// Reads out the day under the pointer. The squares come in as children, already
// rendered on the server, so a year of data isn't sent to the browser twice.
export function Heatmap({
  total,
  legend,
  children,
}: {
  total: number;
  legend: React.ReactNode;
  children: React.ReactNode;
}) {
  const [day, setDay] = useState<string>();
  const box = useRef<HTMLDivElement>(null);

  // On a phone the year is wider than the screen, so start at the newest week.
  useEffect(() => {
    box.current?.scrollTo({ left: box.current.scrollWidth, behavior: "instant" });
  }, []);

  // With sound on, busier days ring higher and quiet days stay silent.
  const read = (event: PointerEvent) => {
    const { day: text, level } = (event.target as HTMLElement).dataset;
    setDay(text);
    if (Number(level)) playNote(Number(level) * 2 + 2);
  };

  return (
    <div className="border border-line bg-paper p-4">
      <div ref={box} className="overflow-x-auto py-1">
        <div onPointerOver={read} onPointerLeave={() => setDay(undefined)} className="min-w-[660px]">
          {children}
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between gap-3 font-mono text-[10px] text-muted">
        <span className={day ? "text-accent" : ""}>
          {day ?? `${total} contributions in the last year`}
        </span>
        {legend}
      </div>
    </div>
  );
}
