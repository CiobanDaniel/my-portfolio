import { cookies } from "next/headers";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getProfileStats, getTopRepos } from "../lib/github";
import PortfolioUI from "./PortfolioUI";

async function getTurnstileSiteKey(): Promise<string | undefined> {
  const fromProcess = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
  if (fromProcess) return fromProcess;

  try {
    const { env } = await getCloudflareContext({ async: true });
    const value = (env as Record<string, unknown>).NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    return typeof value === "string" ? value.trim() : undefined;
  } catch {
    return undefined;
  }
}

export default async function Page() {
  const cookieStore = await cookies();
  const initialTheme = cookieStore.get("theme")?.value === "dark" ? "dark" : "light";
  const currentYear = new Date().getFullYear();

  const [profile, repos, turnstileSiteKey] = await Promise.all([
    getProfileStats(),
    getTopRepos(),
    getTurnstileSiteKey(),
  ]);

  return (
    <PortfolioUI
      profile={profile}
      repos={repos}
      initialTheme={initialTheme}
      currentYear={currentYear}
      turnstileSiteKey={turnstileSiteKey}
    />
  );
}
