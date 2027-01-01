"use client";

import type { MouseEvent } from "react";
import { Moon, Sun } from "@/components/ui/icons";
import { tellSneh } from "@/lib/sneh";
import { play } from "@/lib/sound";
import { wipe } from "@/lib/wipe";

function flip() {
  const root = document.documentElement;
  const next = !root.classList.contains("dark");
  root.classList.toggle("dark", next);
  root.style.colorScheme = next ? "dark" : "light";
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", next ? "#111110" : "#f4f1e9");
  localStorage.setItem("theme", next ? "dark" : "light");
}

// Flips the `dark` class on <html>, wiping the new colours in from the button.
// The icons are chosen with CSS, so there is no state to hydrate.
export function ThemeToggle() {
  function toggle(event: MouseEvent<HTMLButtonElement>) {
    const next = document.documentElement.classList.contains("dark") ? "light" : "dark";
    play(next);
    tellSneh(next);
    const box = event.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    wipe(
      flip,
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
      { duration: 550, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" },
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle color theme"
      className="group grid size-8 place-items-center border border-transparent text-muted transition-colors hover:border-line hover:bg-surface hover:text-ink"
    >
      <Moon className="size-4 transition-transform duration-500 group-hover:-rotate-12 dark:hidden" />
      <Sun className="hidden size-4 transition-transform duration-500 group-hover:rotate-90 dark:block" />
    </button>
  );
}
