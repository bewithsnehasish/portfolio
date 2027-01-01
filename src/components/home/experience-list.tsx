import type { experience as Experience } from "@/lib/data/profile";
import { education, experience } from "@/lib/data/profile";
import { Chevron } from "@/components/ui/icons";

type Job = (typeof Experience)[number];

function CompanyMark({ logo }: { logo?: string }) {
  if (!logo) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={logo}
      alt=""
      width={18}
      height={18}
      loading="lazy"
      className="size-[18px] shrink-0 object-contain"
    />
  );
}

function JobEntry({ job, open }: { job: Job; open: boolean }) {
  return (
    <details open={open} className="group">
      <summary className="flex cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <CompanyMark logo={"logo" in job ? job.logo : undefined} />
            <span className="text-[15px] text-ink">{job.company}</span>
            <span className="font-mono text-[12px] uppercase tracking-wider text-muted">
              {job.kind}
            </span>
          </span>
          <span className="mt-0.5 block text-[14px] text-muted">
            {job.role}
            <span className="sm:hidden">
              {" "}
              · <span className="whitespace-nowrap">{job.period}</span>
            </span>
          </span>
          {"headline" in job ? (
            <span className="mt-1 block text-[13.5px] leading-6 text-ink group-open:hidden">
              {job.headline}
            </span>
          ) : null}
        </span>
        <span className="hidden shrink-0 font-mono text-[12px] text-muted sm:block">
          {job.period}
        </span>
        <Chevron className="size-3.5 shrink-0 text-muted transition-transform duration-300 group-open:rotate-180" />
      </summary>
      <div className="pt-2 pb-1">
        <ul className="space-y-1.5 text-[13.5px] leading-6 text-muted">
          {job.points.map((p: string) => (
            <li key={p} className="flex gap-2.5">
              <span aria-hidden className="mt-[9px] size-1 shrink-0 rounded-full bg-accent" />
              {p}
            </li>
          ))}
        </ul>
        <p className="mt-2 font-mono text-[12px] uppercase tracking-wider text-muted">
          {job.location}
        </p>
      </div>
    </details>
  );
}

// A vertical timeline: the first three roles are visible, the rest sit in a dropdown.
export function ExperienceList() {
  const visible = experience.slice(0, 3);
  const more = experience.slice(3);

  return (
    <div className="relative">
      <span
        aria-hidden
        className="absolute top-2 bottom-2 left-[3px] border-l border-dashed border-line-strong"
      />

      <div className="space-y-6">
        {visible.map((job, i) => (
          <div key={job.company} className="group/job relative pl-6">
            <span
              aria-hidden
              className="absolute top-[7px] left-0 size-[7px] rounded-full border border-accent bg-paper transition-colors duration-300 group-hover/job:bg-accent group-has-[[open]]/job:bg-accent"
            />
            <JobEntry job={job} open={i === 0} />
          </div>
        ))}

        {more.length > 0 ? (
          <details className="group relative pl-6">
            <summary className="flex cursor-pointer list-none items-center gap-3 py-1 font-mono text-[12px] uppercase tracking-wider text-muted transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
              <span
                aria-hidden
                className="absolute top-[9px] left-0 size-[7px] rounded-full border border-line-strong bg-paper"
              />
              more experience ({more.length})
              <Chevron className="size-3.5 transition-transform duration-300 group-open:rotate-180" />
            </summary>
            <div className="mt-5 space-y-6">
              {more.map((job) => (
                <JobEntry key={job.company} job={job} open={false} />
              ))}
            </div>
          </details>
        ) : null}

        <div className="relative pl-6">
          <span
            aria-hidden
            className="absolute top-[7px] left-0 size-[7px] rounded-full border border-line-strong bg-paper"
          />
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <div>
              <p className="text-[15px]">{education.school}</p>
              <p className="text-[14px] text-muted">{education.degree}</p>
            </div>
            <span className="font-mono text-[12px] text-muted">
              {education.period} · {education.detail}
            </span>
          </div>
          <p className="mt-0.5 font-mono text-[12px] uppercase tracking-wider text-muted">
            {education.place}
          </p>
        </div>
      </div>
    </div>
  );
}
