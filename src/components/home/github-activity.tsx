import github from "@/lib/data/github.json";
import { pullRequests, site } from "@/lib/data/profile";
import { Heatmap } from "@/components/home/heatmap";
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

// A month that is only a week or two wide goes unnamed, or the names would collide.
function monthLabels(weeks: { date: string }[][]) {
  const months = weeks.map((week) => new Date(week[0].date).getUTCMonth());
  return months.map((month, i) =>
    month !== months[i - 1] && month === months[i + 2] ? MONTHS[month] : null,
  );
}

const dayName = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function describe({ count, date }: { count: number; date: string }) {
  const day = dayName.format(new Date(date));
  if (count === 0) return `nothing on ${day}. touched grass`;
  return `${count} contribution${count === 1 ? "" : "s"} on ${day}`;
}

// Half a year fits beside the pull requests, and on a phone without scrolling.
const weeks = github.weeks.slice(-26);

export function GitHubActivity() {
  return (
    <div className="grid items-start gap-x-8 gap-y-7 md:grid-cols-[19rem_1fr]">
      <Heatmap summary={`${github.totalContributions} in the last year, half shown`}>
        <div className="grid auto-cols-fr grid-flow-col gap-[2px] font-mono text-[12px] text-muted">
          {monthLabels(weeks).map((label, i) => (
            <span key={i} className="h-4 w-0 whitespace-nowrap">
              {label}
            </span>
          ))}
        </div>
        <div
          role="img"
          aria-label={`${github.totalContributions} GitHub contributions in the last year`}
          className="mt-1.5 grid auto-cols-fr grid-flow-col grid-rows-7 gap-[2px]"
        >
          {weeks.flatMap((week) =>
            week.map((day) => (
              <span
                key={day.date}
                data-day={describe(day)}
                data-level={level(day.count)}
                className={`aspect-square transition-transform duration-150 hover:scale-150 ${LEVEL_CLASS[level(day.count)]}`}
              />
            )),
          )}
        </div>
      </Heatmap>

      <div>
        <h3 className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-wider text-muted">
          <PullRequest className="size-3.5" /> pull requests worth a look
        </h3>
        <ul className="mt-1">
          {pullRequests.map(({ title, repository, number }) => (
            <li key={title} className="border-b border-dashed border-line">
              <a
                href={`https://github.com/${repository}/pull/${number}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group block py-2.5"
              >
                <span className="text-[14px] leading-5 text-ink transition-colors group-hover:text-accent">
                  {title} <ArrowUpRight className="inline size-3 text-muted" />
                </span>
                <span className="mt-0.5 block font-mono text-[12px] text-muted">
                  {repository} #{number}
                </span>
              </a>
            </li>
          ))}
        </ul>
        <a
          href={site.github}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 font-mono text-[12px] uppercase tracking-wider text-muted transition-colors hover:text-ink"
        >
          more on github <ArrowUpRight className="size-3" />
        </a>
      </div>
    </div>
  );
}
