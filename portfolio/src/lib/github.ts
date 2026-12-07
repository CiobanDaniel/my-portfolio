import { getCloudflareContext } from "@opennextjs/cloudflare";

export interface GithubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  topics: string[];
  language: string | null;
  stargazers_count: number;
  updated_at: string;
  fork?: boolean;
}

export interface GithubProfile {
  public_repos: number;
  followers: number;
}

const GITHUB_USERNAME = "CiobanDaniel";

// Safely extract the token on Cloudflare Edge
async function getGithubToken(): Promise<string | undefined> {
  const fromProcess = process.env.GITHUB_TOKEN?.trim();
  if (fromProcess) return fromProcess;

  try {
    const { env } = await getCloudflareContext({ async: true });
    const value = (env as Record<string, unknown>).GITHUB_TOKEN;
    return typeof value === "string" ? value.trim() : undefined;
  } catch {
    return undefined;
  }
}

async function githubFetch<T>(url: string): Promise<T | null> {
  try {
    const token = await getGithubToken();
    const headers: Record<string, string> = {
      "User-Agent": "Daniel-Cioban-Portfolio",
      Accept: "application/vnd.github.v3+json",
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(url, {
      next: { revalidate: 3600 },
      headers,
    } as RequestInit & { next: { revalidate: number } });

    if (!res.ok) {
      console.error(`GitHub API Error (${res.status}) for ${url}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (error) {
    console.error("Error fetching GitHub data:", error);
    return null;
  }
}

export async function getProfileStats(): Promise<GithubProfile | null> {
  return githubFetch<GithubProfile>(
    `https://api.github.com/users/${GITHUB_USERNAME}`
  );
}

export async function getTopRepos(): Promise<GithubRepo[]> {
  const repos = await githubFetch<GithubRepo[]>(
    `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=12`
  );
  if (!repos) return [];
  return repos.filter((repo) => !repo.fork);
}
