"use client";

import { useState } from "react";

type Group = { label: string; items: string[] };

// Hover (or click/focus) a category to filter the stack, like the reference site.
export function StackTabs({ groups }: { groups: Group[] }) {
  const [active, setActive] = useState("All");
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
            className={`px-2 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors ${
              active === tab ? "bg-ink text-paper" : "text-muted hover:text-ink"
            }`}
          >
            {tab.toLowerCase()}
          </button>
        ))}
        <span className="ml-auto hidden font-mono text-[10px] italic text-muted sm:block">
          (hover to play)
        </span>
      </div>

      <div key={active} className="mt-4 grid animate-[fade-up_0.25s_ease-out] gap-5 sm:grid-cols-2">
        {shown.map((group) => (
          <div key={group.label}>
            <h3 className="font-mono text-[10px] uppercase tracking-wider text-accent">
              {group.label}
            </h3>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {group.items.map((item) => (
                <li
                  key={item}
                  className="border border-line bg-paper px-1.5 py-0.5 font-mono text-[10.5px] text-muted transition-colors hover:border-line-strong hover:text-ink"
                >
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
