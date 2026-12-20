import { Band } from "@/components/ui/band";
import { PageHeader } from "@/components/ui/page-header";
import { ProjectCard } from "@/components/ui/project-card";
import { archiveProjects, featuredProjects } from "@/lib/data/projects";
import { pageMetadata } from "@/lib/seo/metadata";
import { site } from "@/lib/data/profile";
import { ArrowUpRight } from "@/components/ui/icons";

export const metadata = pageMetadata({
  title: "Projects",
  description:
    "Products and open-source projects by Snehasish Mandal: LPU Live, GradGlobe, PaddleLift, Hamara Basket Bazaar, Manavta Nursery and more.",
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <>
      <PageHeader eyebrow="projects" title="Things I've shipped">
        Client work, products and experiments, from campus platforms used by tens of
        thousands of students to marketplaces and developer tooling.
      </PageHeader>

      <Band title="selected" note="with a live product">
        <div className="grid gap-5 sm:grid-cols-2">
          {featuredProjects.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      </Band>

      <Band title="archive" note="code and configs" surface handNote={{ text: "the rest of it" }}>
        <ul>
          {archiveProjects.map((p, i) => (
            <li
              key={p.slug}
              className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-dashed border-line py-3 last:border-0"
            >
              <div className="flex min-w-0 items-baseline gap-3">
                <span className="font-mono text-[10px] text-muted">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <a
                  href={p.live ?? p.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[14px] transition-colors hover:text-accent"
                >
                  {p.title} <ArrowUpRight className="size-3 opacity-60" />
                </a>
                <span className="truncate text-[12.5px] text-muted">{p.tagline}</span>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
                {p.stack.join(" · ")}
              </span>
            </li>
          ))}
        </ul>
      </Band>

      <Band title="more" note="elsewhere">
        <p className="text-[14px] leading-6 text-muted">
          I keep the rough edges, experiments and dotfiles public too.{" "}
          <a
            href={site.github}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline text-ink"
          >
            Browse everything on GitHub
          </a>
          .
        </p>
      </Band>
    </>
  );
}
