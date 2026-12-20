import github from "@/lib/data/github.json";
import { getGitHubStats } from "@/lib/github";
import { site } from "@/lib/data/profile";
import { ArrowUpRight, PullRequest } from "@/components/ui/icons";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// GitHub-style buckets: empty, then four steps of activity.
function level(count: number) {
  if (count === 0) return 0;
  if (count < 3) return 1;
  if (count < 6) return 2;
  if (count < 10) return 3;
  return 4;
}

const LEVEL_CLASS = [
  "bg-line",
  "bg-accent/25",
  "bg-accent/45",
  "bg-accent/70",
  "bg-accent",
];

function monthLabels(weeks: { date: string }[][]) {
  let last = -1;
  return weeks.map((week) => {
    const month = new Date(week[0].date).getUTCMonth();
    const label = month !== last ? MONTHS[month] : null;
    last = month;
    return label;
  });
}

export async function GitHubActivity() {
  const stats = await getGitHubStats();
  const labels = monthLabels(github.weeks);

  return (
    <div>
      <div className="grid grid-cols-3 gap-px border border-line bg-line">
        {[
          { value: stats.repos, label: "repos" },
          { value: stats.stars, label: "stars" },
          { value: stats.followers, label: "followers" },
        ].map((s) => (
          <div key={s.label} className="bg-paper p-4 text-center">
            <p className="font-display text-2xl leading-none">{s.value}</p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted">
              {s.label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-5 overflow-x-auto border border-line bg-paper p-4">
        <div className="min-w-[660px]">
          <div className="grid grid-flow-col auto-cols-[10px] gap-[2px] font-mono text-[9px] text-muted">
            {labels.map((label, i) => (
              <span key={i} className="whitespace-nowrap">
                {label ?? ""}
              </span>
            ))}
          </div>
          <div
            role="img"
            aria-label={`${github.totalContributions} GitHub contributions in the last year`}
            className="mt-1.5 grid grid-flow-col grid-rows-[repeat(7,10px)] auto-cols-[10px] gap-[2px]"
          >
            {github.weeks.flatMap((week) =>
              week.map((day) => (
                <span
                  key={day.date}
                  title={`${day.count} contributions on ${day.date}`}
                  className={`size-[10px] ${LEVEL_CLASS[level(day.count)]}`}
                />
              )),
            )}
          </div>
          <div className="mt-3 flex items-center justify-between font-mono text-[10px] text-muted">
            <span>{github.totalContributions} contributions in the last year</span>
            <span className="flex items-center gap-1">
              less
              {LEVEL_CLASS.map((c) => (
                <span key={c} className={`size-[10px] ${c}`} />
              ))}
              more
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <h3 className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-muted">
          <PullRequest className="size-3.5" /> recent pull requests
        </h3>
        <ul className="mt-2">
          {github.pullRequests.map((pr) => (
            <li key={pr.url} className="border-b border-dashed border-line last:border-0">
              <a
                href={pr.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-w-0 items-center gap-2 py-2.5 font-mono text-[11px]"
              >
                <PullRequest
                  className={`size-3.5 shrink-0 ${pr.state === "merged" ? "text-accent" : "text-muted"}`}
                />
                <span className="truncate text-[12px] text-ink transition-colors group-hover:text-accent">
                  {pr.title}
                </span>
                <span className="shrink-0 text-muted">#{pr.number}</span>
                <ArrowUpRight className="size-3 shrink-0 text-muted" />
                <span className="ml-auto shrink-0 text-[10px] text-muted">{pr.repository}</span>
              </a>
            </li>
          ))}
        </ul>
        <a
          href={site.github}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted transition-colors hover:text-ink"
        >
          more on github <ArrowUpRight className="size-3" />
        </a>
      </div>
    </div>
  );
}
