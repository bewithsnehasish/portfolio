import Image from "next/image";
import Link from "next/link";
import type { ComponentProps } from "react";
import type { Project } from "@/lib/data/projects";
import { ArrowUpRight, GitHub, Globe } from "@/components/ui/icons";

// A project's main link: its own page here, else the live site, else the code.
// A project with nowhere to go keeps a plain <a> instead of a dead link.
export function ProjectLink({
  project: { title, page, live, repo },
  ...rest
}: { project: Project } & Omit<ComponentProps<"a">, "href">) {
  if (page) return <Link href={page} aria-label={`${title} - read the story`} {...rest} />;
  const href = live ?? repo;
  if (!href) return <a {...rest} />;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${title} - ${live ? "visit site" : "view repository"}`}
      {...rest}
    />
  );
}

function hint({ page, live, repo }: Project) {
  if (page) return "read the story";
  if (live) return "visit";
  return repo ? "read the code" : "offline. it had a good run";
}

function initials(title: string) {
  return title
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

function Cover({ project, eager }: { project: Project; eager: boolean }) {
  if (project.cover) {
    return (
      <Image
        src={project.cover}
        alt={project.coverAlt ?? `${project.title} screenshot`}
        width={1280}
        height={800}
        sizes="(max-width: 640px) 100vw, 430px"
        loading={eager ? "eager" : "lazy"}
        className="size-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02]"
      />
    );
  }
  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden bg-surface">
      <span aria-hidden className="select-none font-display text-[110px] leading-none text-accent-soft">
        {initials(project.title)}
      </span>
      <span className="absolute bottom-4 left-5 font-mono text-[12px] uppercase tracking-wider text-muted">
        {project.stack[0]} · {project.year}
      </span>
      <span className="absolute top-4 right-5 font-mono text-[12px] uppercase tracking-wider text-muted">
        /{project.slug}
      </span>
    </div>
  );
}

// Pass eager for cards that are on screen as soon as the page opens.
export function ProjectCard({ project, eager = false }: { project: Project; eager?: boolean }) {
  return (
    <article className="group flex h-full flex-col">
      <ProjectLink
        project={project}
        className="relative block aspect-[16/10] overflow-hidden rounded-md border border-line bg-surface transition-colors duration-300 group-hover:border-line-strong"
      >
        <Cover project={project} eager={eager} />
        <span
          aria-hidden
          className="absolute right-3 bottom-3 inline-flex translate-y-2 items-center gap-1.5 border border-white/15 bg-black/65 px-2 py-1 font-mono text-[12px] tracking-wider text-white/90 opacity-0 backdrop-blur-sm transition duration-300 ease-out group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100"
        >
          {hint(project)}
          {project.live || project.repo ? <ArrowUpRight className="size-3" /> : null}
        </span>
      </ProjectLink>

      <div className="mt-3 flex flex-1 flex-col">
        <h3 className="text-[16px] leading-tight font-medium tracking-tight">
          {project.title}
        </h3>
        <p className="mt-0.5 text-[12.5px] text-muted">{project.tagline}</p>
        <p className="mt-2 text-[13px] leading-6 text-muted">{project.description}</p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <div className="flex flex-wrap gap-1.5">
            {project.stack.map((s) => (
              <span
                key={s}
                className="rounded-[3px] bg-ink/5 px-2 py-1 font-mono text-[12px] text-muted"
              >
                {s}
              </span>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-3 text-muted">
            {project.live ? (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} live site`}
                className="transition-colors hover:text-ink"
              >
                <Globe className="size-4" />
              </a>
            ) : null}
            {project.repo ? (
              <a
                href={project.repo}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} source code`}
                className="transition-colors hover:text-ink"
              >
                <GitHub className="size-4" />
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
