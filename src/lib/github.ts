import { cacheLife } from "next/cache";
import { site } from "@/lib/data/profile";

export type GitHubStats = { repos: number; stars: number; followers: number };

// Fetched once per build and cached for hours; falls back to last known values.
export async function getGitHubStats(): Promise<GitHubStats> {
  "use cache";
  cacheLife("hours");

  const headers = { Accept: "application/vnd.github+json" };
  try {
    const userRes = await fetch(`https://api.github.com/users/${site.githubHandle}`, { headers });
    if (!userRes.ok) throw new Error(`user ${userRes.status}`);
    const user = await userRes.json();

    const reposRes = await fetch(
      `https://api.github.com/users/${site.githubHandle}/repos?per_page=100`,
      { headers },
    );
    const repos = reposRes.ok ? await reposRes.json() : [];
    const stars = Array.isArray(repos)
      ? repos.reduce((n: number, r: { stargazers_count?: number }) => n + (r.stargazers_count ?? 0), 0)
      : 0;

    return { repos: user.public_repos ?? 0, stars, followers: user.followers ?? 0 };
  } catch {
    return { repos: 58, stars: 3, followers: 18 };
  }
}
