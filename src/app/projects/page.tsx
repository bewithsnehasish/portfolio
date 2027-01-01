import { Band } from "@/components/ui/band";
import { PixelIcon } from "@/components/pixels/pixel-icon";
import { PageHeader } from "@/components/ui/page-header";
import { ProjectCard, ProjectLink } from "@/components/ui/project-card";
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

const pictured = archiveProjects.filter((p) => p.cover);
const codeOnly = archiveProjects.filter((p) => !p.cover);

export default function ProjectsPage() {
  return (
    <>
      <PageHeader
        eyebrow="projects"
        title="Things I've shipped"
        icon={<PixelIcon name="projects" className="-mb-1.5 size-[72px] sm:-mb-2 sm:size-24" />}
      >
        Client work, products and experiments, from campus platforms used by tens of
        thousands of students to marketplaces and developer tooling.
      </PageHeader>

      <Band title="selected" note="client and product work">
        <div className="grid gap-5 sm:grid-cols-2">
          {featuredProjects.map((p, i) => (
            <ProjectCard key={p.slug} project={p} eager={i < 2} />
          ))}
        </div>
      </Band>

      <Band title="archive" note="older work and code" handNote={{ text: "the rest of it" }}>
        <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2">
          {pictured.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
        <ul className="mt-8 border-t border-dashed border-line">
          {codeOnly.map((p, i) => (
            <li
              key={p.slug}
              className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-dashed border-line py-3 last:border-0"
            >
              <div className="flex min-w-0 items-baseline gap-3">
                <span className="font-mono text-[12px] text-muted">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <ProjectLink
                  project={p}
                  className="inline-flex items-center gap-1 text-[14px] transition-colors hover:text-accent"
                >
                  {p.title} <ArrowUpRight className="size-3 opacity-60" />
                </ProjectLink>
                <span className="text-[12.5px] text-muted">{p.tagline}</span>
              </div>
              <span className="font-mono text-[12px] uppercase tracking-wider text-muted">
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
