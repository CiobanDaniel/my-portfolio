// This file runs entirely on Cloudflare's servers. 
// No "use client" directive here!

import { getProfileStats, getTopRepos } from "../lib/github";
import PortfolioUI from "./PortfolioUI";

export default async function Page() {
  // Fetch data in parallel to maximize speed
  const [profile, repos] = await Promise.all([
    getProfileStats(),
    getTopRepos()
  ]);

  // Pass the server-fetched data into your beautiful Client Component
  return <PortfolioUI profile={profile} repos={repos} />;
}
