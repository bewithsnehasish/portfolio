import { site } from "@/lib/data/profile";
import { CopyEmail } from "@/components/ui/copy-email";
import { DitherWordmark } from "@/components/layout/dither-wordmark";
import { BackToTop } from "@/components/layout/back-to-top";
import { VimLine } from "@/components/layout/vim-line";

const elsewhere = [
  { href: site.github, label: "github" },
  { href: site.githubWork, label: "work github" },
  { href: site.linkedin, label: "linkedin" },
  { href: site.x, label: "x" },
];

export function SiteFooter() {
  return (
    <footer className="relative bg-paper print:hidden">
      <div className="mx-auto w-full max-w-[860px] px-5 pt-8 sm:px-7">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-note text-[26px] leading-none text-muted">bewithsnehasish</span>
          <span className="font-mono text-[11px] text-muted">© 2026 {site.name}</span>
          <span className="sm:ml-auto">
            <VimLine />
          </span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            email <CopyEmail email={site.email} />
          </span>
          {elsewhere.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-ink"
            >
              {l.label}
            </a>
          ))}
        </div>
      </div>

      <div className="mt-6">
        <DitherWordmark />
      </div>

      <BackToTop />
    </footer>
  );
}
