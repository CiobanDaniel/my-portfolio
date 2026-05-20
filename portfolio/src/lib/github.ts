// src/lib/github.ts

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

export async function getProfileStats(): Promise<GithubProfile | null> {
  try {
    const fetchOptions: any = { next: { revalidate: 3600 } };
    const res = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, fetchOptions); 
    
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    console.error("Error fetching GitHub profile:", error);
    return null;
  }
}

export async function getTopRepos(): Promise<GithubRepo[]> {
  try {
    const fetchOptions: any = { next: { revalidate: 3600 } };
    const res = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=6`,
      fetchOptions
    );
    
    if (!res.ok) return [];
    return res.json();
  } catch (error) {
    console.error("Error fetching GitHub repos:", error);
    return [];
  }
}