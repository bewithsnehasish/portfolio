import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/home/avatar";
import { Ribbon } from "@/components/pixels/ribbon";
import { MiniSneh } from "@/components/home/mini-sneh";
import { SectionDots } from "@/components/layout/section-dots";
import { Band } from "@/components/ui/band";
import { CopyEmail } from "@/components/ui/copy-email";
import { StackTabs } from "@/components/home/stack-tabs";
import { GitHubActivity } from "@/components/home/github-activity";
import { ProjectShowcase } from "@/components/home/project-showcase";
import { ExperienceList } from "@/components/home/experience-list";
import { InlineWord } from "@/components/ui/inline-word";
import { HandNote } from "@/components/ui/hand-note";
import { archiveProjects, featuredProjects } from "@/lib/data/projects";
import { highlights, site, stack } from "@/lib/data/profile";
import { jsonLdScript, profilePageJsonLd } from "@/lib/seo/structured-data";
import {
  ArrowUpRight,
  FileText,
  GitHub,
  LinkedIn,
  Mail,
} from "@/components/ui/icons";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const links = [
  { href: site.github, label: "GitHub", value: `@${site.githubHandle}`, Icon: GitHub },
  { href: site.linkedin, label: "LinkedIn", value: "snehasishmandal-dev", Icon: LinkedIn },
  { href: "/resume", label: "Resume", value: "one page, made to skim", Icon: FileText },
];

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(profilePageJsonLd()) }}
      />

      <MiniSneh />
      <SectionDots />

      {/* Hero */}
      <section id="intro" aria-labelledby="intro-title" className="relative border-b border-dashed border-line">
        <Ribbon />
        <div className="pointer-events-none relative px-5 pt-[204px] sm:px-7 sm:pt-[248px]">
          <div className="flex items-center gap-4 *:pointer-events-auto sm:gap-5">
            <span className="absolute top-[92px] right-full mr-4 hidden xl:inline-flex">
              <HandNote text={"messy in,\nsimple out"} side="left" />
            </span>
            <Avatar className="size-20 rounded-xl border border-line sm:size-24" />
            <div className="min-w-0 flex-1">
              <h1
                id="intro-title"
                className="font-display text-[34px] leading-none tracking-tight sm:text-[42px]"
              >
                Snehasish Mandal
              </h1>
              <p className="mt-2 font-mono text-[13px] text-muted">
                {site.role} at {site.company}, {site.location}
              </p>
            </div>
          </div>

          <p className="pointer-events-auto mt-5 text-balance font-display text-[27px] leading-[1.12] tracking-tight sm:mt-6 sm:text-[34px]">
            I build full stack web apps and run the Linux servers they live on.
          </p>
        </div>

        <ul aria-label="Find me" className="mt-6 grid gap-px border-t border-dashed border-line bg-line sm:mt-7 sm:grid-cols-2">
          {links.map(({ href, label, value, Icon }) => (
            <li key={label} className="flex bg-paper">
              <Link
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="tile group"
              >
                <span className="tile-icon">
                  <Icon className="size-4.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] leading-5 font-medium">{label}</span>
                  <span className="block truncate font-mono text-[12.5px] leading-5 text-muted">{value}</span>
                </span>
                <ArrowUpRight className="size-4 text-muted transition-colors group-hover:text-accent" />
              </Link>
            </li>
          ))}
          <li className="flex bg-paper">
            <div className="tile">
              <span className="tile-icon">
                <Mail className="size-4.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] leading-5 font-medium">Email</span>
                <span className="flex font-mono text-[12.5px] leading-5 text-muted">
                  <CopyEmail email={site.email} />
                </span>
              </span>
            </div>
          </li>
        </ul>
      </section>

      {/* About */}
      <Band id="about" title="about">
        <div className="space-y-3 text-[15px] leading-7 text-muted">
          <p>
            I&apos;m a software engineer at Optmyzr, where I work across a{" "}
            <InlineWord tech="React">
              React
            </InlineWord>{" "}
            and Redux front end and a{" "}
            <InlineWord tech="C#">
              C#/.NET
            </InlineWord>{" "}
            back end. I care about small bundles, honest interfaces and code that is easy
            to change.
          </p>
          <p>
            I&apos;m also studying computer science at Lovely Professional University,
            class of 2027. Along the way I&apos;ve shipped products for startups and NGOs,
            mostly in{" "}
            <InlineWord tech="Next.js">
              Next.js
            </InlineWord>{" "}
            and{" "}
            <InlineWord tech="TypeScript">
              TypeScript
            </InlineWord>
            , and spent a lot of nights in{" "}
            <InlineWord tech="Arch Linux">
              Arch Linux
            </InlineWord>
            , Neovim and{" "}
            <InlineWord tech="Docker">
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
      <Band id="experience" title="experience">
        <ExperienceList />
      </Band>

      {/* Projects */}
      <Band id="projects" title="projects" note="selected work" handNote={{ text: "stuff i built" }}>
        <ProjectShowcase projects={featuredProjects} archived={archiveProjects.map((p) => p.title)} />
      </Band>

      {/* Stack */}
      <Band id="stack" title="tech stack" handNote={{ text: "daily drivers" }}>
        <StackTabs groups={stack} />
      </Band>

      {/* Side quests */}
      <Band id="side-quests" title="side quests" note="outside work" handNote={{ text: "also me" }}>
        <ul className="grid gap-4 sm:grid-cols-2">
          {highlights.map(({ title, detail, note }, i) => (
            <li
              key={title}
              className={`flex flex-col border border-line bg-surface p-4 transition duration-300 ease-out hover:-translate-y-1 hover:rotate-0 hover:border-line-strong sm:last:odd:col-span-2 ${
                i % 2 ? "-rotate-[0.7deg]" : "rotate-[0.7deg]"
              }`}
            >
              <h3 className="font-display text-[23px] leading-none tracking-tight">{title}</h3>
              <p className="mt-2 text-[13px] leading-5 text-muted">{detail}</p>
              <p className="mt-auto pt-3 font-note text-[20px] leading-none text-accent">{note}</p>
            </li>
          ))}
        </ul>
      </Band>

      {/* GitHub */}
      <Band id="github" title="github activity" note={`@${site.githubHandle}`}>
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
            className="button"
          >
            say hello <ArrowUpRight className="size-3.5" />
          </a>
          <a
            href={site.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="button button-quiet"
          >
            linkedin <ArrowUpRight className="size-3.5" />
          </a>
        </div>
      </Band>
    </>
  );
}
