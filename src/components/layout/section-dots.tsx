"use client";

import { SECTIONS, useSection } from "@/lib/sections";

// A dot for every section at the edge of wide screens. The one you are in glows.
export function SectionDots() {
  const here = useSection(true);

  return (
    <nav aria-label="Sections" className="fixed top-1/2 left-4 z-30 hidden -translate-y-1/2 xl:block print:hidden">
      <ul>
        {SECTIONS.map((id) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={id === here ? "location" : undefined}
              className="group flex h-6 items-center gap-2.5 pr-3 pl-1.5"
            >
              <span className="grid size-2.5 place-items-center">
                <span className="size-1 rounded-full bg-accent/45 transition-all duration-300 group-hover:size-2 group-hover:bg-accent group-aria-[current]:size-2.5 group-aria-[current]:bg-accent" />
              </span>
              <span className="-translate-x-1 font-note text-[19px] leading-none text-ink opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">
                {id === "intro" ? "top" : id.replace("-", " ")}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
