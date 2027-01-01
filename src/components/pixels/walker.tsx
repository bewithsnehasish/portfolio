"use client";

import { useEffect, useRef } from "react";
import { clamp, squares } from "@/lib/pixels";

// The digits are shades. Running and waving are two pictures that take turns.
const HEAD = [".....222....", ".....255....", ".....555...."];
const POSES = {
  stand: [[...HEAD, "....4333....", "...24333....", "...2.333....", ".....2.2....", ".....2.2...."]],
  run: [
    [...HEAD, "...24333....", ".2224333....", ".22..333....", "....2..2....", "...2....2..."],
    [...HEAD, "..224333....", ".2224333....", "...2.333....", ".....22.....", ".....22....."],
  ],
  wave: [
    [HEAD[0], ".....255.4..", ".....555.4..", "....43333...", "...24333....", "...2.333....", ".....2.2....", ".....2.2...."],
    [HEAD[0], ".....255..4.", ".....555.4..", "....43333...", "...24333....", "...2.333....", ".....2.2....", ".....2.2...."],
  ],
};
const SHOW = {
  stand: "group-data-[pose=stand]:block",
  run: "group-data-[pose=run]:block [--beat:0.17s]",
  wave: "group-data-[pose=wave]:block [--beat:0.3s]",
};
const SPEED = 300; // pixels a second

// Mini Sneh on the line above the site's links. He runs to the word he is given, waves
// and waits there. Without one he goes back to where the line starts.
export function Walker({ word }: { word: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const walker = ref.current!;
    const line = walker.parentElement!;
    let timer = 0;

    function go(running: boolean) {
      if (!line.offsetWidth) return; // the links are hidden on phones
      const link = line.querySelector<HTMLElement>(`[data-word="${word}"]`);
      const to = link ? link.offsetLeft + (link.offsetWidth - walker.offsetWidth) / 2 : -walker.offsetWidth / 2;
      const way = to - (walker.getBoundingClientRect().left - line.getBoundingClientRect().left);
      const time = running ? clamp(Math.abs(way) / SPEED, 0.15, 0.9) : 0;
      walker.style.transitionDuration = `${time}s`;
      walker.style.translate = `${to}px`;
      if (!running || Math.abs(way) < 1) return;
      walker.dataset.pose = "run";
      walker.style.setProperty("--way", way < 0 ? "-1" : "1");
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        walker.dataset.pose = "wave";
        timer = window.setTimeout(() => (walker.dataset.pose = "stand"), 900);
      }, time * 1000);
    }

    go(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    let known = false; // the first report only says how wide the line already is
    const sizes = new ResizeObserver(() => {
      if (known) go(false);
      known = true;
    });
    sizes.observe(line);
    return () => {
      clearTimeout(timer);
      sizes.disconnect();
      walker.dataset.pose = "stand";
    };
  }, [word]);

  return (
    <span
      ref={ref}
      aria-hidden
      data-pose="stand"
      className="group pointer-events-none absolute top-[7px] left-0 h-6 w-9 -translate-x-1/2 transition-transform ease-linear"
    >
      <svg
        viewBox="0 0 12 8"
        shapeRendering="crispEdges"
        className="size-full scale-x-(--way,1) transition-[translate] duration-150 [--shade-5:#f3b184] group-has-[a:active]/line:-translate-y-1 dark:[--shade-5:#ffe9cf]"
      >
        {Object.entries(POSES).map(([pose, frames]) => (
          <g key={pose} className={`hidden ${SHOW[pose as keyof typeof POSES]}`}>
            {frames.map((art, i) => (
              <g
                key={i}
                className={frames.length > 1 ? "animate-[blink_var(--beat)_steps(1)_infinite]" : undefined}
                style={i ? { animationDelay: "calc(var(--beat) / -2)" } : undefined}
              >
                {["2", "3", "4", "5"].map((shade) => (
                  <path key={shade} d={squares(art, shade)} fill={`var(--shade-${shade})`} />
                ))}
              </g>
            ))}
          </g>
        ))}
      </svg>
    </span>
  );
}
