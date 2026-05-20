import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { cookies } from "next/headers";
import "./global.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Daniel Cioban — Portfolio",
  description:
    "Final-year Computer Engineering student specializing in Web Development and Embedded Systems. Explore my projects, GitHub stats, and contact me.",
  // Using Next.js metadata.icons overrides the default favicon.ico completely.
  // Make sure to DELETE /public/favicon.ico if it still exists — Next.js
  // serves that file directly and it will win over any <link> tag otherwise.
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
  },
  openGraph: {
    title: "Daniel Cioban — Portfolio",
    description: "Computer Engineering · Web & Embedded Systems",
    type: "website",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Read theme preference cookie — runs server-side so there's zero flash
  const cookieStore = await cookies();
  const theme = cookieStore.get("theme")?.value === "light" ? "light" : "dark";

  return (
    <html lang="en" className={theme}>
      <head>
        <meta name="theme-color" content="#0c0b09" />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
