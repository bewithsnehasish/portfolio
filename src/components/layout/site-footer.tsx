import { cacheLife } from "next/cache";
import { site } from "@/lib/data/profile";
import { Journey } from "@/components/pixels/journey";
import { BackToTop } from "@/components/layout/back-to-top";
import { VimLine } from "@/components/layout/vim-line";
import { LiveClock } from "@/components/ui/live-clock";

const elsewhere = [
  { href: site.githubWork, label: "work github" },
  { href: site.x, label: "x" },
];

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

// The page ends with the way here: every place Sneh has lived, up to Hyderabad now.
export async function SiteFooter() {
  return (
    <footer className="relative bg-paper print:hidden">
      <div className="mx-auto flex w-full max-w-[860px] flex-wrap items-center gap-x-3 gap-y-1 px-5 pt-8 sm:px-7">
        <span className="font-note text-[26px] leading-none text-muted">bewithsnehasish</span>
        <span className="font-mono text-[12px] text-muted">
          © {await currentYear()} {site.name}
        </span>
        {elsewhere.map(({ href, label }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[12px] text-muted transition-colors hover:text-ink"
          >
            {label}
          </a>
        ))}
        <span className="sm:ml-auto">
          <VimLine />
        </span>
      </div>

      <Journey clock={<LiveClock />} />

      <BackToTop />
    </footer>
  );
}
