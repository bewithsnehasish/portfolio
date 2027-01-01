"use client";

import { useEffect, useState } from "react";

// A terminal prompt that deletes what it says and types the new path.
export function Prompt({ path }: { path: string }) {
  const [typed, setTyped] = useState(path);

  useEffect(() => {
    if (typed === path) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const next = path.startsWith(typed) ? path.slice(0, typed.length + 1) : typed.slice(0, -2);
    const timer = setTimeout(() => setTyped(calm ? path : next), calm ? 0 : 28);
    return () => clearTimeout(timer);
  }, [typed, path]);

  return (
    <span aria-hidden className="truncate font-mono text-[13px] sm:text-[14px]">
      <span className="text-accent">~/</span>
      {typed}
      <span className="ml-0.5 inline-block h-4 w-2 animate-[blink_1.1s_steps(1)_infinite] bg-accent align-[-3px] motion-reduce:animate-none" />
    </span>
  );
}
