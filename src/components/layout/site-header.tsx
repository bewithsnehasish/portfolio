import Link from "next/link";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { SoundToggle } from "@/components/layout/sound-toggle";

const links = [
  { href: "/#experience", label: "experience" },
  { href: "/projects", label: "projects" },
  { href: "/uses", label: "uses" },
  { href: "/resume", label: "resume" },
  { href: "/#contact", label: "contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-14 w-full max-w-[860px] items-center justify-between gap-3 px-5 sm:px-7">
        <Link
          href="/"
          className="font-display text-[20px] leading-none tracking-tight text-ink sm:text-[22px]"
          aria-label="snehonweb.tech - home"
        >
          snehonweb<span className="text-accent">.tech</span>
        </Link>
        <nav aria-label="Site" className="flex items-center gap-0.5 font-mono text-[12px] uppercase tracking-wider">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="hidden px-2.5 py-1.5 text-muted transition-colors hover:text-ink md:block"
            >
              {l.label}
            </Link>
          ))}
          <MobileMenu links={links} />
          <span aria-hidden className="mx-1.5 h-4 w-px bg-line" />
          <SoundToggle />
          <ThemeToggle />
        </nav>
      </div>
      {/* Fills as the page is read. */}
      <span aria-hidden className="read-progress absolute inset-x-0 -bottom-px h-px bg-accent" />
    </header>
  );
}
