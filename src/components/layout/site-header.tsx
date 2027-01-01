import { SiteNav } from "@/components/layout/site-nav";
import { SoundToggle } from "@/components/layout/sound-toggle";
import { ThemeToggle } from "@/components/layout/theme-toggle";

// There is no bar: the words float over the page. Once the page scrolls, a veil
// behind them keeps the text from running underneath.
export function SiteHeader() {
  return (
    <header className="site-header sticky top-0 z-40 -mb-16 h-16 print:hidden">
      <div className="mx-auto flex h-full w-full max-w-[860px] items-center gap-3 px-5 sm:px-7">
        <SiteNav />
        <div className="-mr-2.5 flex shrink-0 items-center max-md:ml-auto">
          <SoundToggle />
          <ThemeToggle />
        </div>
      </div>
      {/* Fills as the page is read. */}
      <span aria-hidden className="read-progress absolute inset-x-0 top-0 h-0.5 bg-accent" />
    </header>
  );
}
