import Image from "next/image";
import type { Project } from "@/lib/data/projects";
import { ArrowUpRight, GitHub, Globe } from "@/components/ui/icons";

function initials(title: string) {
  return title
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

function Cover({ project }: { project: Project }) {
  if (project.cover) {
    return (
      <Image
        src={project.cover}
        alt={project.coverAlt ?? `${project.title} screenshot`}
        width={1280}
        height={800}
        sizes="(max-width: 640px) 100vw, 430px"
        className="size-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02]"
      />
    );
  }
  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden bg-surface">
      <span aria-hidden className="select-none font-display text-[110px] leading-none text-accent-soft">
        {initials(project.title)}
      </span>
      <span className="absolute bottom-4 left-5 font-mono text-[10px] uppercase tracking-wider text-muted">
        {project.stack[0]} · {project.year}
      </span>
      <span className="absolute top-4 right-5 font-mono text-[10px] uppercase tracking-wider text-muted">
        /{project.slug}
      </span>
    </div>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  const primary = project.live ?? project.repo;
  return (
    <article className="group flex h-full flex-col">
      <a
        href={primary}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${project.title} - ${project.live ? "visit site" : "view repository"}`}
        className="block aspect-[16/10] overflow-hidden rounded-md border border-line bg-surface"
      >
        <Cover project={project} />
      </a>

      <div className="mt-3 flex flex-1 flex-col">
        <h3 className="text-[16px] leading-tight font-medium tracking-tight">
          {project.title}
        </h3>
        <p className="mt-0.5 text-[12.5px] text-muted">{project.tagline}</p>
        <p className="mt-2 line-clamp-3 text-[13px] leading-6 text-muted">{project.description}</p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <div className="flex flex-wrap gap-1.5">
            {project.stack.map((s) => (
              <span
                key={s}
                className="rounded-[3px] bg-ink/5 px-2 py-1 font-mono text-[10px] text-muted"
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
            <a
              href={primary}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.title} - open`}
              className="transition-colors hover:text-ink"
            >
              <ArrowUpRight className="size-4" />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
