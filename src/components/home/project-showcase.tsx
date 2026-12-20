"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/lib/data/projects";
import { ProjectCard } from "@/components/ui/project-card";
import { ArrowLeft, ArrowRight, GitHub, Globe } from "@/components/ui/icons";

const INTERVAL = 5200;

// One project takes the center stage at a time while the rest fill the grid.
// The featured project leaves its grid slot and the previous one re-enters it,
// so a single card swaps per step and the layout never shifts.
export function ProjectShowcase({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState(0);
  const paused = useRef(false);
  const count = projects.length;
  const current = projects[active];
  const rest = projects.filter((_, index) => index !== active);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (!paused.current && !document.hidden) {
        setActive((value) => (value + 1) % count);
      }
    }, INTERVAL);
    return () => window.clearInterval(id);
  }, [count]);

  const go = (index: number) => setActive((index + count) % count);

  return (
    <div>
      {/* Center stage */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured project"
        onMouseEnter={() => (paused.current = true)}
        onMouseLeave={() => (paused.current = false)}
        onFocusCapture={() => (paused.current = true)}
        onBlurCapture={() => (paused.current = false)}
        className="border border-line bg-surface"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-line sm:aspect-[16/8]">
          {projects.map((p, i) => (
            <a
              key={p.slug}
              href={p.live ?? p.repo}
              target="_blank"
              rel="noopener noreferrer"
              aria-hidden={i !== active}
              tabIndex={i === active ? 0 : -1}
              aria-label={`${p.title} - ${p.live ? "visit site" : "view repository"}`}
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
                  priority={i === 0}
                  className={`object-cover object-top transition-transform duration-[1400ms] ease-out ${
                    i === active ? "scale-100" : "scale-[1.04]"
                  }`}
                />
              ) : (
                <span className="grid size-full place-items-center bg-surface font-display text-7xl text-accent-soft">
                  {p.title}
                </span>
              )}
            </a>
          ))}
          <span className="absolute top-4 left-4 border border-white/15 bg-black/55 px-2 py-1 font-mono text-[10px] tracking-wider text-white/85 backdrop-blur-sm">
            {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
        </div>

        <div className="p-5 sm:p-6">
          <div key={current.slug} className="animate-[fade-up_0.45s_ease-out]">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="font-display text-[26px] leading-none tracking-tight sm:text-[30px]">
                {current.title}
              </h3>
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
                {current.year} · {current.tagline}
              </span>
            </div>
            <p className="mt-3 min-h-[4.5rem] max-w-2xl text-[13.5px] leading-6 text-muted">
              {current.description}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-line pt-4">
            <div className="flex items-center gap-1.5">
              {projects.map((p, i) => (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Show ${p.title}`}
                  aria-current={i === active}
                  className={`h-1.5 transition-all duration-300 ${
                    i === active ? "w-7 bg-accent" : "w-1.5 bg-line-strong hover:bg-muted"
                  }`}
                />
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
      </div>
    </div>
  );
}
