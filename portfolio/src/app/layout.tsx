import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./global.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://daniel.cioban.dev"),
  title: "Daniel Cioban — Software Engineer",
  description:
    "Computer Science B.Eng. graduate and M.Sc. student in Computer Science & Engineering. Building software across web platforms, distributed systems, and embedded hardware.",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    title: "Daniel Cioban — Software Engineer",
    description:
      "M.Sc. Computer Science & Engineering · Web Platforms, Distributed & Embedded Systems",
    url: "https://daniel.cioban.dev",
    siteName: "Daniel Cioban",
    type: "website",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Default to light mode unless the user explicitly toggled dark mode
  const cookieStore = await cookies();
  const theme = cookieStore.get("theme")?.value === "dark" ? "dark" : "light";
  const themeColor = theme === "dark" ? "#0c0b09" : "#faf8f4";

  return (
    <html lang="en" className={theme}>
      <head>
        <meta name="theme-color" content={themeColor} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600;700&family=Geist:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
