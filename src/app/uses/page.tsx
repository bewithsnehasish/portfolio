import { Band } from "@/components/ui/band";
import { PixelIcon } from "@/components/pixels/pixel-icon";
import { PageHeader } from "@/components/ui/page-header";
import { TechLogo } from "@/components/ui/tech-logo";
import { pageMetadata } from "@/lib/seo/metadata";
import { site } from "@/lib/data/profile";
import { ArrowUpRight } from "@/components/ui/icons";

export const metadata = pageMetadata({
  title: "Uses",
  description:
    "The setup Snehasish Mandal uses: Arch Linux with i3, Neovim with lazy.nvim, komorebi on Windows, Docker, GitHub Actions and AWS Amplify.",
  path: "/uses",
});

const groups = [
  {
    label: "Machine",
    items: [
      { name: "Arch Linux", note: "daily driver" },
      { name: "i3", note: "window manager" },
      { name: "Windows 11", note: "when the app demands it" },
      { name: "komorebi", note: "tiling on Windows" },
    ],
  },
  {
    label: "Editor",
    items: [
      { name: "Neovim", note: "lazy.nvim, Lua config" },
      { name: "VS Code", note: "for the big refactors" },
    ],
  },
  {
    label: "Build & ship",
    items: [
      { name: "Docker", note: "reproducible everything" },
      { name: "Git + GitHub Actions", note: "CI/CD" },
      { name: "AWS Amplify", note: "where this site runs" },
      { name: "PowerShell 7", note: "on Windows" },
    ],
  },
  {
    label: "Daily languages",
    items: [
      { name: "TypeScript", note: "front and back" },
      { name: "C# / .NET", note: "at work" },
      { name: "Python", note: "scripts and glue" },
    ],
  },
];

export default function UsesPage() {
  return (
    <>
      <PageHeader
        eyebrow="uses"
        title="What I use"
        icon={<PixelIcon name="uses" className="-mb-1.5 size-[72px] sm:-mb-2 sm:size-24" />}
      >
        A short list of the software that survives on my machines. The long version
        lives in my dotfiles.
      </PageHeader>

      <Band title="setup" note="updated when it changes" handNote={{ text: "my toys" }}>
        <div className="space-y-7">
          {groups.map((g) => (
            <div key={g.label}>
              <h2 className="font-mono text-[12px] uppercase tracking-wider text-accent">
                {g.label}
              </h2>
              <dl className="mt-2 grid gap-x-4 sm:grid-cols-2">
                {g.items.map((i) => (
                  <div
                    key={i.name}
                    className="flex items-center justify-between gap-3 border-b border-dashed border-line py-2"
                  >
                    <dt className="flex items-center gap-2.5 text-[14px]">
                      <TechLogo name={i.name} className="size-4" />
                      {i.name}
                    </dt>
                    <dd className="font-mono text-[12px] uppercase tracking-wider text-muted">
                      {i.note}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </Band>

      <Band title="dotfiles" note="take a look">
        <p className="text-[14px] leading-6 text-muted">
          My configs are public:{" "}
          <a
            href="https://github.com/bewithsnehasish/dotfiles-windows"
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline text-ink"
          >
            dotfiles-windows
          </a>
          ,{" "}
          <a
            href="https://github.com/bewithsnehasish/dotfiles-i3"
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline text-ink"
          >
            dotfiles-i3
          </a>{" "}
          and{" "}
          <a
            href="https://github.com/bewithsnehasish/nvim-config"
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline text-ink"
          >
            nvim-config
          </a>
          .
        </p>
        <a
          href={site.github}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 font-mono text-[12px] uppercase tracking-wider text-muted transition-colors hover:text-ink"
        >
          all repositories <ArrowUpRight className="size-3" />
        </a>
      </Band>
    </>
  );
}
