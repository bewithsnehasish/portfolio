"use client";

import { Moon, Sun } from "@/components/ui/icons";

// The only client component: flips the `dark` class on <html>.
// The icons are chosen with CSS, so there is no state to hydrate.
export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const next = !root.classList.contains("dark");
    root.classList.toggle("dark", next);
    root.style.colorScheme = next ? "dark" : "light";
    localStorage.setItem("theme", next ? "dark" : "light");
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle color theme"
      className="grid size-8 place-items-center border border-transparent text-muted transition-colors hover:border-line hover:bg-surface hover:text-ink"
    >
      <Moon className="size-4 dark:hidden" />
      <Sun className="hidden size-4 dark:block" />
    </button>
  );
}
