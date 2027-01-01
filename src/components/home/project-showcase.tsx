"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Project } from "@/lib/data/projects";
import { ProjectCard, ProjectLink } from "@/components/ui/project-card";
import { ArrowLeft, ArrowRight, GitHub, Globe } from "@/components/ui/icons";

// One project takes the center stage at a time while the rest fill the grid.
// It only changes when the visitor asks, so nothing moves under their pointer.
// The featured project leaves its grid slot and the previous one re-enters it,
// so a single card swaps per step and the layout never shifts.
export function ProjectShowcase({ projects, archived }: { projects: Project[]; archived: string[] }) {
  const [active, setActive] = useState(0);
  const count = projects.length;
  const current = projects[active];
  const rest = projects.filter((_, index) => index !== active);

  const go = (index: number) => setActive((index + count) % count);

  return (
    <div>
      {/* Center stage */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured project"
        className="border border-line bg-surface"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-line sm:aspect-[16/8]">
          {projects.map((p, i) => (
            <ProjectLink
              key={p.slug}
              project={p}
              inert={i !== active}
              className={`absolute inset-0 block transition-opacity ease-out ${
                i === active
                  ? "opacity-100 duration-700"
                  : "pointer-events-none opacity-0 duration-300"
              }`}
            >
              {p.cover ? (
                <Image
                  src={p.cover}
                  alt={p.coverAlt ?? `${p.title} preview`}
                  fill
                  sizes="(max-width: 860px) 100vw, 860px"
                  className={`object-cover object-top transition-transform duration-[1400ms] ease-out ${
                    i === active ? "scale-100" : "scale-[1.04]"
                  }`}
                />
              ) : (
                <span className="grid size-full place-items-center bg-surface font-display text-7xl text-accent-soft">
                  {p.title}
                </span>
              )}
            </ProjectLink>
          ))}
          <span className="absolute top-3 right-3 border sm:top-4 sm:right-auto sm:left-4 border-white/15 bg-black/55 px-2 py-1 font-mono text-[12px] tracking-wider text-white/85 backdrop-blur-sm">
            {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
        </div>

        <div className="p-5 sm:p-6">
          <div key={current.slug} className="animate-[fade-up_0.45s_ease-out]">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="font-display text-[26px] leading-none tracking-tight sm:text-[30px]">
                {current.title}
              </h3>
              <span className="font-mono text-[12px] uppercase tracking-wider text-muted">
                {current.year} · {current.tagline}
              </span>
            </div>
            <p className="mt-3 min-h-24 max-w-2xl sm:min-h-12 text-[13.5px] leading-6 text-muted">
              {current.description}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-line pt-4">
            <div className="flex items-center">
              {projects.map((p, i) => (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Show ${p.title}`}
                  aria-current={i === active}
                  className="group grid h-8 min-w-6 place-items-center"
                >
                  <span
                    className={`h-1.5 transition-all duration-300 ${
                      i === active ? "w-7 bg-accent" : "w-2 bg-line-strong group-hover:bg-muted"
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5 text-muted">
              {current.live ? (
                <a
                  href={current.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${current.title} live site`}
                  className="transition-colors hover:text-ink"
                >
                  <Globe className="size-4" />
                </a>
              ) : null}
              {current.repo ? (
                <a
                  href={current.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${current.title} source code`}
                  className="transition-colors hover:text-ink"
                >
                  <GitHub className="size-4" />
                </a>
              ) : null}
              <span aria-hidden className="mx-1 h-4 w-px bg-line" />
              <button
                type="button"
                onClick={() => go(active - 1)}
                aria-label="Previous project"
                className="grid size-8 place-items-center border border-line transition-colors hover:border-ink hover:text-ink"
              >
                <ArrowLeft className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => go(active + 1)}
                aria-label="Next project"
                className="grid size-8 place-items-center border border-line transition-colors hover:border-ink hover:text-ink"
              >
                <ArrowRight className="size-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: everyone who isn't on stage, in their original order */}
      <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2">
        {rest.map((p) => (
          <div key={p.slug} className="animate-[fade-up_0.5s_ease-out]">
            <ProjectCard project={p} />
          </div>
        ))}
        <Link
          href="/projects"
          className="group flex flex-col rounded-md border border-dashed border-line-strong p-5 transition-colors duration-300 hover:border-accent hover:bg-surface"
        >
          <span className="font-note text-[22px] leading-tight text-accent">
            a plant shop, a chatbot, some dotfiles
          </span>
          <span className="mt-4 font-mono text-[12px] leading-7 text-muted transition-colors group-hover:text-ink">
            {archived.map((title) => (
              <span key={title} className="block">
                {title}
              </span>
            ))}
          </span>
          <span className="mt-auto inline-flex items-center gap-3 pt-6 font-display text-[30px] leading-none tracking-tight">
            Everything else <ArrowRight className="size-4 text-muted" />
          </span>
        </Link>
      </div>
    </div>
  );
}
