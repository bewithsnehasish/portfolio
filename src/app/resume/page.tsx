import { Band } from "@/components/ui/band";
import { PageHeader } from "@/components/ui/page-header";
import { pageMetadata } from "@/lib/seo/metadata";
import { education, experience, highlights, site, stack } from "@/lib/data/profile";
import { featuredProjects } from "@/lib/data/projects";
import { ArrowUp, ArrowUpRight, GitHub, LinkedIn, Mail } from "@/components/ui/icons";

export const metadata = pageMetadata({
  title: "Resume",
  description:
    "Resume of Snehasish Mandal, software development engineer at Optmyzr: experience, education at Lovely Professional University, skills and selected projects.",
  path: "/resume",
});

export default function ResumePage() {
  return (
    <>
      <PageHeader eyebrow="resume" title="Snehasish Mandal">
        {site.role} · {site.location}
      </PageHeader>

      <Band title="contact" note="reach me">
        <ul className="grid gap-2 font-mono text-[12px] text-muted sm:grid-cols-2 print:flex print:flex-wrap print:gap-x-4 print:gap-y-0.5 print:text-[10px]">
          <li className="flex items-center gap-2">
            <Mail className="size-3.5" />
            <a href={`mailto:${site.email}`} className="link-underline text-ink">
              {site.email}
            </a>
          </li>
          <li className="flex items-center gap-2">
            <LinkedIn className="size-3.5" />
            <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="link-underline text-ink">
              linkedin/snehasishmandal-dev
            </a>
          </li>
          <li className="flex items-center gap-2">
            <GitHub className="size-3.5" />
            <a href={site.github} target="_blank" rel="noopener noreferrer" className="link-underline text-ink">
              github/bewithsnehasish
            </a>
          </li>
          <li className="flex items-center gap-2">
            <GitHub className="size-3.5" />
            <a href={site.githubWork} target="_blank" rel="noopener noreferrer" className="link-underline text-ink">
              github/opt-sneh <span className="text-muted">(work)</span>
            </a>
          </li>
          <li className="flex items-center gap-2">
            <ArrowUpRight className="size-3.5" />
            <a href={site.url} className="link-underline text-ink">
              {new URL(site.url).host.replace(/^www\./, "")}
            </a>
          </li>
        </ul>
        <a
          href="/snehasish-mandal-resume.pdf"
          download
          className="mt-6 inline-flex items-center gap-2 border border-ink bg-ink px-4 py-2.5 font-mono text-[12px] uppercase tracking-wider text-paper transition-colors hover:border-accent hover:bg-accent print:hidden"
        >
          download pdf <ArrowUp className="size-3.5 rotate-180" />
        </a>
      </Band>

      <Band title="experience" surface>
        <div className="space-y-8 print:space-y-2">
          {experience.map((job) => (
            <article key={job.company} className="break-inside-avoid">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-[15px] print:text-[13px]">
                  {job.role} · <span className="text-muted">{job.company}</span>
                </h3>
                <span className="font-mono text-[12px] text-muted print:text-[10px]">
                  {job.period} · {job.location}
                </span>
              </div>
              <ul className="mt-2 space-y-1.5 text-[13.5px] leading-6 text-muted print:mt-0.5 print:space-y-0 print:text-[11.5px] print:leading-[17px]">
                {job.points.map((p) => (
                  <li key={p} className="flex gap-2.5">
                    <span
                      aria-hidden
                      className="mt-[9px] size-1 shrink-0 rounded-full bg-accent print:mt-[7px]"
                    />
                    {p}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Band>

      <Band title="education">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-[15px] print:text-[13px]">{education.school}</h3>
            <p className="text-[13px] text-muted print:text-[11.5px]">
              {education.degree} · {education.place}
            </p>
          </div>
          <span className="font-mono text-[12px] text-muted print:text-[10px]">
            {education.period} · {education.detail}
          </span>
        </div>
      </Band>

      <Band title="skills" surface>
        <dl className="grid break-inside-avoid gap-4 sm:grid-cols-2 print:grid-cols-1 print:gap-0">
          {stack.map((g) => (
            <div key={g.label} className="print:flex print:items-baseline print:gap-4">
              <dt className="w-20 shrink-0 font-mono text-[12px] uppercase tracking-wider text-accent print:text-[10px]">
                {g.label}
              </dt>
              <dd className="mt-1 text-[13px] leading-6 text-muted print:mt-0 print:text-[11.5px] print:leading-[17px]">{g.items.join(" · ")}</dd>
            </div>
          ))}
        </dl>
      </Band>

      <Band title="projects">
        <ul className="space-y-3 print:space-y-0.5">
          {featuredProjects.map((p) => (
            <li
              key={p.slug}
              className="break-inside-avoid print:flex print:items-baseline print:justify-between"
            >
              <p className="text-[14px] print:text-[12px]">
                {p.title}
                <span className="text-muted"> · {p.stack.join(", ")}</span>
              </p>
              <p className="text-[12.5px] text-muted print:text-[11.5px]">{p.tagline}</p>
            </li>
          ))}
        </ul>
      </Band>

      <Band title="highlights" surface>
        <ul className="space-y-2 text-[13.5px] leading-6 text-muted print:space-y-0 print:text-[11.5px] print:leading-[17px]">
          {highlights.map((h) => (
            <li key={h.title} className="flex gap-2.5">
              <span aria-hidden className="mt-[9px] size-1 shrink-0 rounded-full bg-accent print:mt-[7px]" />
              <span>
                <span className="text-ink">{h.title}</span> - {h.detail}
              </span>
            </li>
          ))}
        </ul>
      </Band>
    </>
  );
}
