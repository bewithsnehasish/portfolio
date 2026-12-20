// Refresh src/lib/data/github.json from the GitHub API.
// Local:  node scripts/refresh-github.mjs     (uses your `gh` login)
// CI:     GITHUB_TOKEN=... node scripts/refresh-github.mjs
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const LOGIN = "bewithsnehasish";

function getToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  try {
    return execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim();
  } catch {
    throw new Error("Set GITHUB_TOKEN or log in with the gh CLI first.");
  }
}

const headers = {
  Authorization: `Bearer ${getToken()}`,
  "User-Agent": `${LOGIN}-portfolio`,
  "Content-Type": "application/json",
};

const query = `query {
  user(login: "${LOGIN}") {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        months { name firstDay }
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

const graphqlRes = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers,
  body: JSON.stringify({ query }),
});
if (!graphqlRes.ok) throw new Error(`GraphQL ${graphqlRes.status}: ${await graphqlRes.text()}`);
const cal = (await graphqlRes.json()).data.user.contributionsCollection.contributionCalendar;

const prsRes = await fetch(
  `https://api.github.com/search/issues?q=${encodeURIComponent(`author:${LOGIN} type:pr`)}&sort=created&order=desc&per_page=6`,
  { headers },
);
if (!prsRes.ok) throw new Error(`Search ${prsRes.status}: ${await prsRes.text()}`);
const prs = (await prsRes.json()).items;

const data = {
  fetchedAt: new Date().toISOString().slice(0, 10),
  totalContributions: cal.totalContributions,
  months: cal.months.map((m) => ({ name: m.name, firstDay: m.firstDay })),
  weeks: cal.weeks.map((w) =>
    w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount })),
  ),
  pullRequests: prs.map((p) => ({
    number: p.number,
    title: p.title,
    repository: p.repository_url.replace("https://api.github.com/repos/", ""),
    url: p.html_url,
    state: p.pull_request?.merged_at ? "merged" : p.state,
  })),
};

writeFileSync("src/lib/data/github.json", JSON.stringify(data, null, 2) + "\n");
console.log(
  `wrote github.json: ${data.totalContributions} contributions, ${data.pullRequests.length} PRs`,
);
