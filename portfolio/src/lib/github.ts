// src/lib/github.ts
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

export async function getProfileStats(): Promise<GithubProfile | null> {
  try {
    const token = await getGithubToken();
    const headers: Record<string, string> = {
      "User-Agent": "Daniel-Cioban-Portfolio",
      "Accept": "application/vnd.github.v3+json"
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const fetchOptions: any = { 
      next: { revalidate: 3600 },
      headers: headers
    };

    const res = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, fetchOptions); 
    
    if (!res.ok) {
      console.error(`GitHub API Error: ${res.status}`);
      return null;
    }
    return res.json();
  } catch (error) {
    console.error("Error fetching GitHub profile:", error);
    return null;
  }
}

export async function getTopRepos(): Promise<GithubRepo[]> {
  try {
    const token = await getGithubToken();
    const headers: Record<string, string> = {
      "User-Agent": "Daniel-Cioban-Portfolio",
      "Accept": "application/vnd.github.v3+json"
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const fetchOptions: any = { 
      next: { revalidate: 3600 },
      headers: headers
    };

    const res = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=6`,
      fetchOptions
    );
    
    if (!res.ok) {
       console.error(`GitHub API Error: ${res.status}`);
       return [];
    }
    return res.json();
  } catch (error) {
    console.error("Error fetching GitHub repos:", error);
    return [];
  }
}