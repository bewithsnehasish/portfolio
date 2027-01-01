"use client";

import { useState } from "react";
import { TechLogo } from "@/components/ui/tech-logo";
import { playNote } from "@/lib/sound";

type Group = { label: string; items: string[] };

// What a chip mutters when it is hovered or tapped. The rest stay quiet.
const QUIPS: Record<string, string> = {
  TypeScript: "any? never heard of it",
  JavaScript: "[] + [] = \"\"",
  "C#": "at work",
  Python: "scripts and glue",
  Java: "NullPointerException",
  "C++": "segmentation fault",
  SQL: "select * from coffee",
  React: "it re-rendered. again",
  "Next.js": "you are looking at it",
  "Tailwind CSS": "so many class names",
  "Redux Toolkit": "one store to rule them all",
  "Material-UI": "one more box shadow",
  "Node.js": "node_modules: 4 GB",
  Express: "next()",
  ".NET": "at work, too",
  "REST APIs": "200 OK, body: error",
  JWT: "eyJhbGciOiJIUzI1NiJ9",
  PostgreSQL: "just use postgres",
  MongoDB: "it is web scale",
  Docker: "works on my machine",
  Nginx: "502, brb",
  Git: "commit -m \"fix\"",
  "GitHub Actions": "green on the 4th try",
  "CI/CD": "not on a friday",
  AWS: "this site lives there",
  "Arch Linux": "i use arch, btw",
  i3: "mouse? what mouse",
  Neovim: "send help, can't exit",
};

// Hover (or click/focus) a category to filter the stack, like the reference site.
// With sound on, each chip is also a note, so the list plays like a marimba.
export function StackTabs({ groups }: { groups: Group[] }) {
  const [active, setActive] = useState("All");
  const [quip, setQuip] = useState<{ group: string; text?: string }>();
  const tabs = ["All", ...groups.map((g) => g.label)];
  const shown = active === "All" ? groups : groups.filter((g) => g.label === active);

  return (
    <div>
      <div
        role="tablist"
        aria-label="Tech stack categories"
        className="flex flex-wrap items-center gap-1 border-b border-dashed border-line pb-3"
      >
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={active === tab}
            onMouseEnter={() => setActive(tab)}
            onFocus={() => setActive(tab)}
            onClick={() => setActive(tab)}
            className={`rounded-md px-2 py-1 font-mono text-[12px] uppercase tracking-wider transition-colors ${
              active === tab ? "bg-accent-soft text-accent" : "text-muted hover:text-ink"
            }`}
          >
            {tab.toLowerCase()}
          </button>
        ))}
        <span aria-hidden className="ml-auto font-mono text-[12px] italic text-muted">
          (<span className="pointer-coarse:hidden">hover</span>
          <span className="hidden pointer-coarse:inline">tap</span> to play)
        </span>
      </div>

      <div key={active} className="mt-4 grid animate-[fade-up_0.25s_ease-out] gap-5 sm:grid-cols-2">
        {shown.map((group) => (
          <div key={group.label}>
            <div className="flex h-4 items-center gap-3">
              <h3 className="font-mono text-[12px] uppercase tracking-wider text-accent">
                {group.label}
              </h3>
              {quip?.group === group.label && quip.text ? (
                <span
                  key={quip.text}
                  aria-hidden
                  className="animate-[pop_0.25s_ease-out] font-note text-[20px] leading-none whitespace-nowrap text-ink"
                >
                  {quip.text}
                </span>
              ) : null}
            </div>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {group.items.map((item, i) => (
                <li
                  key={item}
                  onPointerEnter={() => {
                    setQuip({ group: group.label, text: QUIPS[item] });
                    playNote(i + 3);
                  }}
                  onPointerLeave={(event) => event.pointerType === "mouse" && setQuip(undefined)}
                  className="flex items-center gap-2 rounded-md border border-line bg-surface px-2 py-1 font-mono text-[12px] text-muted transition duration-200 hover:-translate-y-0.5 hover:border-accent hover:text-ink"
                >
                  <TechLogo name={item} className="size-3.5" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
