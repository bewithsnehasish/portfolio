import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/home/avatar";
import { Banner } from "@/components/home/banner";
import { MiniSneh } from "@/components/home/mini-sneh";
import { Band } from "@/components/ui/band";
import { CopyEmail } from "@/components/ui/copy-email";
import { LiveClock } from "@/components/ui/live-clock";
import { StackTabs } from "@/components/home/stack-tabs";
import { GitHubActivity } from "@/components/home/github-activity";
import { ProjectShowcase } from "@/components/home/project-showcase";
import { ExperienceList } from "@/components/home/experience-list";
import { InlineWord } from "@/components/ui/inline-word";
import { HandNote } from "@/components/ui/hand-note";
import { featuredProjects } from "@/lib/data/projects";
import { highlights, site, stack } from "@/lib/data/profile";
import { jsonLdScript, profilePageJsonLd } from "@/lib/seo/structured-data";
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  GitHub,
  LinkedIn,
  Mail,
  MapPin,
  X,
} from "@/components/ui/icons";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const socials = [
  { href: site.github, label: "GitHub", Icon: GitHub },
  { href: site.linkedin, label: "LinkedIn", Icon: LinkedIn },
  { href: site.x, label: "X", Icon: X },
  { href: `mailto:${site.email}`, label: "Email", Icon: Mail },
];

const results = [
  {
    href: "#projects",
    value: "40,000+",
    unit: "users",
    label: "on LPU Live in its first month",
  },
  {
    href: "#experience",
    value: "~75%",
    unit: "less build time",
    label: "at Optmyzr, after moving Webpack to Rspack",
  },
];

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(profilePageJsonLd()) }}
      />

      <MiniSneh />

      {/* Hero */}
      <section id="intro" aria-labelledby="intro-title" className="border-b border-dashed border-line">
        <Banner />
        <div className="px-5 sm:px-7">
          <div className="relative z-10 -mt-12 flex flex-wrap items-end gap-4 sm:-mt-14 sm:gap-5">
            <span className="absolute right-full top-2 mr-4 hidden xl:inline-flex">
              <HandNote text="say hi" side="left" />
            </span>
            <Avatar className="size-24 rounded-xl border border-line shadow-[0_0_0_5px_var(--paper)] sm:size-28" />
            <div className="min-w-0 flex-1 pb-0.5">
              <h1
                id="intro-title"
                className="font-display text-[34px] leading-none tracking-tight sm:text-[42px]"
              >
                Snehasish Mandal
              </h1>
              <p className="mt-2 font-mono text-[13px] text-muted">
                {site.role} at {site.company}
              </p>
            </div>
            <nav
              aria-label="Elsewhere"
              className="-mx-1.5 flex w-full items-center gap-2 text-muted sm:mx-0 sm:w-auto sm:gap-1"
            >
              {socials.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                  aria-label={label}
                  title={label}
                  className="p-1.5 transition duration-200 hover:-translate-y-0.5 hover:text-ink"
                >
                  <Icon className="size-5 sm:size-4" />
                </a>
              ))}
            </nav>
          </div>

          <p className="mt-5 text-balance font-display text-[27px] leading-[1.12] tracking-tight sm:mt-6 sm:text-[34px]">
            I build full stack web apps and run the Linux servers they live on.
          </p>

          <ul className="mt-5 grid grid-cols-2 gap-px border border-line bg-line">
            {results.map((r) => (
              <li key={r.href} className="flex">
                <a
                  href={r.href}
                  className="group relative flex-1 bg-paper p-4 transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-500 after:ease-out hover:bg-surface hover:after:scale-x-100"
                >
                  <span className="block font-display text-[30px] leading-none tracking-tight sm:text-[40px]">
                    <span className="text-accent">{r.value}</span> {r.unit}
                  </span>
                  <span className="mt-2 block text-[12.5px] leading-5 text-muted transition-colors group-hover:text-ink">
                    {r.label}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <ul className="mt-5 grid gap-x-6 gap-y-2 pb-5 font-mono text-[12.5px] text-muted sm:grid-cols-2">
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-accent" />
              B.Tech CSE, class of 2027
            </li>
            <li className="flex items-center gap-2">
              <Clock className="size-3.5 shrink-0" />
              <LiveClock />
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="size-3.5 shrink-0" />
              {site.location}
            </li>
            <li className="flex min-w-0 items-center gap-2">
              <Mail className="size-3.5 shrink-0" />
              <CopyEmail email={site.email} />
            </li>
          </ul>
        </div>
      </section>

      {/* About */}
      <Band id="about" title="about">
        <div className="space-y-3 text-[15px] leading-7 text-muted">
          <p>
            I&apos;m a software engineer at Optmyzr, where I work across a{" "}
            <InlineWord href="https://react.dev" tech="react">
              React
            </InlineWord>{" "}
            and Redux front end and a{" "}
            <InlineWord href="https://dotnet.microsoft.com" tech="csharp">
              C#/.NET
            </InlineWord>{" "}
            back end. I care about small bundles, honest interfaces and code that is easy
            to change.
          </p>
          <p>
            I&apos;m also studying computer science at Lovely Professional University,
            class of 2027. Along the way I&apos;ve shipped products for startups and NGOs,
            mostly in{" "}
            <InlineWord href="https://nextjs.org" tech="nextjs">
              Next.js
            </InlineWord>{" "}
            and{" "}
            <InlineWord href="https://www.typescriptlang.org" tech="typescript">
              TypeScript
            </InlineWord>
            , and spent a lot of nights in{" "}
            <InlineWord href="https://archlinux.org" tech="linux">
              Arch Linux
            </InlineWord>
            , Neovim and{" "}
            <InlineWord href="https://www.docker.com" tech="docker">
              Docker
            </InlineWord>
            .
          </p>
          <p>
            Most people, including the team at Optmyzr, call me{" "}
            <span className="text-ink">Sneh</span>.{" "}
            <span className="text-ink">snehonweb</span> is the name I put on things I
            build.
          </p>
        </div>
      </Band>

      {/* Experience */}
      <Band id="experience" title="experience" surface>
        <ExperienceList />
      </Band>

      {/* Projects */}
      <Band id="projects" title="projects" note="selected work" handNote={{ text: "stuff i built" }}>
        <ProjectShowcase projects={featuredProjects} />
        <p className="mt-6">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted transition-colors hover:text-ink"
          >
            all projects <ArrowRight className="size-3.5" />
          </Link>
        </p>
      </Band>

      {/* Stack */}
      <Band id="stack" title="tech stack" surface handNote={{ text: "daily drivers" }}>
        <StackTabs groups={stack} />
      </Band>

      {/* Side quests */}
      <Band id="side-quests" title="side quests" note="outside work" handNote={{ text: "also me" }}>
        <ul className="grid gap-4 sm:grid-cols-2">
          {highlights.map(({ title, detail, note }, i) =>
            note ? (
              <li
                key={title}
                className={`flex flex-col border border-line bg-surface p-4 transition duration-300 ease-out hover:-translate-y-1 hover:rotate-0 hover:border-line-strong ${
                  i % 2 ? "-rotate-[0.7deg]" : "rotate-[0.7deg]"
                }`}
              >
                <h3 className="font-display text-[23px] leading-none tracking-tight">{title}</h3>
                <p className="mt-2 text-[13px] leading-5 text-muted">{detail}</p>
                <p className="mt-auto pt-3 font-note text-[20px] leading-none text-accent">{note}</p>
              </li>
            ) : null,
          )}
        </ul>
      </Band>

      {/* GitHub */}
      <Band id="github" title="github activity" note={`@${site.githubHandle}`} surface>
        <GitHubActivity />
      </Band>

      {/* Contact */}
      <Band id="contact" title="contact" handNote={{ text: "say hi" }}>
        <p className="font-display text-[clamp(2rem,5vw,3rem)] leading-[1.02] tracking-tight">
          Have a problem worth building?
        </p>
        <p className="mt-2 max-w-lg text-[14px] leading-6 text-muted">
          I&apos;m always up for interesting work and good conversations. Email is
          the fastest way to reach me.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${site.email}`}
            className="inline-flex items-center gap-2 border border-ink bg-ink px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider text-paper transition-colors hover:border-accent hover:bg-accent"
          >
            say hello <ArrowUpRight className="size-3.5" />
          </a>
          <a
            href={site.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-line-strong px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider text-muted transition-colors hover:border-ink hover:text-ink"
          >
            linkedin <ArrowUpRight className="size-3.5" />
          </a>
        </div>
      </Band>
    </>
  );
}
