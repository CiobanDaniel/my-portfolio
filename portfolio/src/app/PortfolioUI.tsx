"use client";

import { useActionState, useState, useEffect, useCallback, useMemo, useRef } from "react";
import Script from "next/script";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useScroll,
  useSpring,
  type Variants,
} from "framer-motion";
import {
  Send,
  Code2,
  Cpu,
  Globe,
  Database,
  ExternalLink,
  Star,
  GitBranch,
  Menu,
  X,
  Sun,
  Moon,
  GraduationCap,
  Briefcase,
  Layers,
  ArrowUpRight,
  ChevronRight,
  Lock,
  Command,
  ArrowUp,
  Search,
} from "lucide-react";
import { sendEmail, type ContactActionState } from "./actions";
import type { GithubProfile, GithubRepo } from "../lib/github";
import { FEATURED_PROJECTS, type FeaturedProject, type ProjectCategory } from "../lib/projects";

/* ── Types ────────────────────────────────────────────────── */
interface Props {
  profile: GithubProfile | null;
  repos: GithubRepo[];
  initialTheme: "dark" | "light";
  currentYear: number;
  turnstileSiteKey?: string;
}

interface EnrichedProject extends FeaturedProject {
  stars: number;
  url: string;
}

/* ── Motion variants ──────────────────────────────────────── */
const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

const stagger: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.04 } },
};
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

/* ── Nav & Static Data ────────────────────────────────────── */
const NAV = [
  { id: "about", label: "About" },
  { id: "background", label: "Background" },
  { id: "stack", label: "Stack" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
];

const CATEGORIES: Array<"All" | ProjectCategory> = [
  "All",
  "Systems & Security",
  "Embedded",
  "Mobile & Web",
];

const INQUIRY_TOPICS = [
  "Role / Internship",
  "Request CV",
  "Collaboration",
] as const;

const CORE_STACK = [
  "C / C++",
  "C# / .NET",
  "Python",
  "Java",
  "TypeScript",
  "Next.js",
  "ARM Cortex-M0+",
  "PostgreSQL / MySQL",
];

const STACK_CARDS = [
  {
    icon: Code2,
    title: "Languages & Low-Level",
    tags: ["C / C++", "C#", "Java", "Python", "Verilog HDL", "ARM Assembly", "TypeScript", "SQL"],
    body: "Strong foundation in OOP, modular architecture, hardware description, and clean maintainable code.",
  },
  {
    icon: Globe,
    title: "Web & App Frameworks",
    tags: ["Next.js", "React", "Node.js", "ASP.NET Core", "ABP Framework", "nopCommerce", "Tailwind"],
    body: "Full-stack web platforms, responsive UI engineering, REST APIs, and enterprise system integrations.",
  },
  {
    icon: Cpu,
    title: "Embedded & Distributed",
    tags: ["ARM Cortex-M0+", "PWM / Timers", "Sensor Suites", "JADE Agents", "TCP/IP", "ECDH / AES-GCM"],
    body: "Bare-metal peripheral drivers on real microcontrollers, multi-agent simulations, and encrypted sockets.",
  },
  {
    icon: Database,
    title: "Databases, Cloud & DevOps",
    tags: ["PostgreSQL", "MySQL", "Docker", "Cloudflare Workers", "Azure DevOps", "CI/CD", "Git", "Android SDK"],
    body: "Containerized workflows, edge serverless deployments, automated pipelines, and relational data modeling.",
  },
];

const LANGUAGE_COLORS: Record<string, string> = {
  Python: "#3572A5",
  C: "#555555",
  "C++": "#f34b7d",
  Java: "#b07219",
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Kotlin: "#A97BFF",
  "C#": "#178600",
};

/* ── Cookie helpers ───────────────────────────────────────── */
function getThemeCookie(fallback: "dark" | "light"): "dark" | "light" {
  if (typeof document === "undefined") return fallback;
  const match = document.cookie.match(/(?:^|;\s*)theme=([^;]*)/);
  if (match?.[1] === "dark") return "dark";
  if (match?.[1] === "light") return "light";
  return fallback;
}

function setThemeCookie(theme: "dark" | "light") {
  const maxAge = 60 * 60 * 24 * 30;
  document.cookie = `theme=${theme}; max-age=${maxAge}; path=/; SameSite=Lax`;
}

/* ── Inline Brand Icons ───────────────────────────────────── */
function GithubIcon({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className="fill-current" aria-hidden>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function LinkedInIcon({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className="fill-current" aria-hidden>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════ */
export default function PortfolioUI({
  profile,
  repos,
  initialTheme,
  currentYear,
  turnstileSiteKey,
}: Props) {
  const [state, formAction, isPending] = useActionState<ContactActionState, FormData>(
    sendEmail,
    null
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");
  const [theme, setTheme] = useState<"dark" | "light">(initialTheme);
  const [isMounted, setIsMounted] = useState(false);
  const [activeSection, setActiveSection] = useState("about");
  const [activeCategory, setActiveCategory] = useState<"All" | ProjectCategory>("All");
  const [selectedProject, setSelectedProject] = useState<EnrichedProject | null>(null);
  const [inquiryTopic, setInquiryTopic] = useState<string>(INQUIRY_TOPICS[0]);
  const formRef = useRef<HTMLFormElement>(null);
  const paletteInputRef = useRef<HTMLInputElement>(null);

  // Scroll progress bar
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    setTheme(getThemeCookie(initialTheme));
    setIsMounted(true);
  }, [initialTheme]);

  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
    }
  }, [state]);

  // Global keyboard shortcuts (Escape & Ctrl+K / Cmd+K)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((open) => !open);
        setPaletteQuery("");
        return;
      }
      if (e.key === "Escape") {
        if (paletteOpen) setPaletteOpen(false);
        if (selectedProject) setSelectedProject(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [paletteOpen, selectedProject]);

  useEffect(() => {
    if (paletteOpen) {
      setTimeout(() => paletteInputRef.current?.focus(), 40);
    }
  }, [paletteOpen]);

  // Scroll-spy active section observer
  useEffect(() => {
    const sections = NAV.map((item) => document.getElementById(item.id)).filter(
      Boolean
    ) as HTMLElement[];
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.remove("dark", "light");
      document.documentElement.classList.add(next);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) {
        meta.setAttribute("content", next === "dark" ? "#0c0b09" : "#faf8f4");
      }
      setThemeCookie(next);
      return next;
    });
  }, []);

  const scrollTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", window.location.pathname);
    setMobileOpen(false);
    setPaletteOpen(false);
  }, []);

  // Merge curated project details with live GitHub stats
  const enrichedProjects = useMemo<EnrichedProject[]>(() => {
    const repoMap = new Map(repos.map((r) => [r.name.toLowerCase(), r]));
    return FEATURED_PROJECTS.map((proj) => {
      const live = repoMap.get(proj.repoName.toLowerCase());
      return {
        ...proj,
        stars: live?.stargazers_count ?? 0,
        url: live?.html_url ?? proj.fallbackUrl,
      };
    });
  }, [repos]);

  const filteredProjects = useMemo(() => {
    if (activeCategory === "All") return enrichedProjects;
    return enrichedProjects.filter((p) => p.category === activeCategory);
  }, [activeCategory, enrichedProjects]);

  // Language distribution across public non-fork repos
  const languageStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const repo of repos) {
      if (!repo.language) continue;
      counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
    }
    const total = Array.from(counts.values()).reduce((sum, n) => sum + n, 0);
    if (total === 0) return [];
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count]) => ({
        name,
        count,
        pct: Math.round((count / total) * 100),
        color: LANGUAGE_COLORS[name] ?? "var(--accent)",
      }));
  }, [repos]);

  // Command palette actions
  const paletteActions = useMemo(() => {
    const items = [
      ...NAV.map((n) => ({
        id: `nav-${n.id}`,
        group: "Navigate",
        label: `Go to ${n.label}`,
        hint: `#${n.id}`,
        run: () => scrollTo(n.id),
      })),
      ...CATEGORIES.map((category) => ({
        id: `cat-${category}`,
        group: "Projects",
        label: `Filter Projects: ${category}`,
        hint: "Jump & filter",
        run: () => {
          setActiveCategory(category);
          scrollTo("projects");
        },
      })),
      {
        id: "action-cv",
        group: "Recruiter",
        label: "Request Full CV via Contact Form",
        hint: "Sets inquiry topic",
        run: () => {
          setInquiryTopic("Request CV");
          scrollTo("contact");
        },
      },
      {
        id: "action-theme",
        group: "Appearance",
        label: `Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`,
        hint: "Theme",
        run: () => {
          toggleTheme();
          setPaletteOpen(false);
        },
      },
      {
        id: "link-github",
        group: "Links",
        label: "Open GitHub Profile",
        hint: "github.com/CiobanDaniel",
        run: () => {
          window.open("https://github.com/CiobanDaniel", "_blank", "noreferrer");
          setPaletteOpen(false);
        },
      },
      {
        id: "link-linkedin",
        group: "Links",
        label: "Open LinkedIn Profile",
        hint: "linkedin.com",
        run: () => {
          window.open(
            "https://www.linkedin.com/in/daniel-cioban-0b6a2126a",
            "_blank",
            "noreferrer"
          );
          setPaletteOpen(false);
        },
      },
    ];

    const q = paletteQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q)
    );
  }, [paletteQuery, scrollTo, theme, toggleTheme]);

  return (
    <MotionConfig reducedMotion="user">
      {turnstileSiteKey && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js"
          strategy="afterInteractive"
        />
      )}

      {/* Scroll progress indicator */}
      <motion.div
        className="fixed top-[2px] left-0 right-0 h-[2px] z-[201] origin-left pointer-events-none"
        style={{ scaleX, background: "var(--accent)" }}
        aria-hidden
      />

      <main
        className="min-h-screen relative overflow-x-hidden"
        style={{ background: "var(--bg)", color: "var(--fg)" }}
      >
        {/* ── Ambient background ───────────────────────────────── */}
        <div className="fixed inset-0 pointer-events-none z-0 bg-dot-grid opacity-35" aria-hidden />
        <div className="fixed inset-0 pointer-events-none z-0" aria-hidden>
          <div
            className="ambient-blob absolute top-[-10%] left-[-10%] w-[55%] h-[55%] rounded-full blur-[90px]"
            style={{ background: "var(--accent-glow)", opacity: 1 }}
          />
          <div
            className="ambient-blob absolute bottom-[-5%] right-[-8%] w-[40%] h-[45%] rounded-full blur-[90px]"
            style={{ background: "var(--accent-glow)", opacity: 0.7 }}
          />
        </div>

        {/* ── Navigation ──────────────────────────────────────── */}
        <nav
          className="fixed top-0 w-full z-[100] backdrop-blur-md"
          style={{ borderBottom: "1px solid var(--border)", background: "var(--nav-bg)" }}
        >
          <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
            <button
              onClick={() => scrollTo("about")}
              className="font-bold tracking-tighter text-xl uppercase italic select-none cursor-pointer"
              style={{ color: "var(--fg)" }}
            >
              DANIEL<span style={{ color: "var(--accent)" }}>.</span>
            </button>

            <div className="hidden md:flex items-center gap-7 text-sm font-medium">
              {NAV.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <button
                    key={link.id}
                    onClick={() => scrollTo(link.id)}
                    className="relative py-1 transition-colors duration-200 cursor-pointer"
                    style={{ color: isActive ? "var(--fg)" : "var(--fg-muted)" }}
                  >
                    {link.label}
                    <span
                      className="absolute bottom-0 left-0 h-px transition-all duration-300"
                      style={{
                        width: isActive ? "100%" : "0%",
                        background: "var(--accent)",
                      }}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setPaletteOpen(true);
                  setPaletteQuery("");
                }}
                aria-label="Open command palette"
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-mono transition-opacity hover:opacity-80 cursor-pointer"
                style={{
                  color: "var(--fg-muted)",
                  border: "1px solid var(--border)",
                  background: "var(--bg-card)",
                }}
              >
                <Command size={12} />
                <span>K</span>
              </button>

              <button
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                className="p-2 rounded-lg transition-colors duration-150 cursor-pointer hover:opacity-80"
                style={{
                  color: "var(--fg-muted)",
                  border: "1px solid var(--border)",
                  background: "var(--bg-card)",
                }}
              >
                {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
              </button>

              <button
                className="md:hidden p-2 rounded-lg transition-colors cursor-pointer"
                style={{ color: "var(--fg-muted)", border: "1px solid var(--border)" }}
                onClick={() => setMobileOpen((o) => !o)}
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                style={{ borderTop: "1px solid var(--border)", background: "var(--nav-mobile-bg)" }}
                className="md:hidden backdrop-blur-sm overflow-hidden"
              >
                {NAV.map((link) => (
                  <button
                    key={link.id}
                    onClick={() => scrollTo(link.id)}
                    className="w-full text-left px-6 py-3.5 text-sm transition-colors duration-150 cursor-pointer"
                    style={{
                      color: activeSection === link.id ? "var(--accent)" : "var(--fg-muted)",
                    }}
                  >
                    {link.label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </nav>

        {/* ── Content ─────────────────────────────────────────── */}
        <div className="relative z-10">
          {/* ── Hero ──────────────────────────────────────────── */}
          <section id="about" className="scroll-mt-24 pt-32 md:pt-36 pb-20 px-6 max-w-6xl mx-auto">
            <motion.div
              variants={stagger}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-center"
            >
              <div className="lg:col-span-3">
                {/* Availability badge */}
                <motion.div
                  variants={fadeUp}
                  className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full text-[11px] font-mono mb-6"
                  style={{
                    background: "var(--accent-dim)",
                    border: "1px solid var(--border-accent)",
                    color: "var(--accent)",
                  }}
                >
                  <span
                    className="w-2 h-2 rounded-full animate-pulse"
                    style={{ background: "var(--accent)" }}
                  />
                  M.Sc. Computer Science &amp; Engineering · Open to Opportunities
                </motion.div>

                <motion.h1
                  variants={fadeUp}
                  className="text-5xl md:text-7xl font-bold mb-6 tracking-tight leading-[0.95]"
                  style={{ color: "var(--fg)" }}
                >
                  Software
                  <br />
                  <span style={{ color: "var(--accent)" }}>Engineer</span>
                </motion.h1>

                <motion.p
                  variants={fadeUp}
                  className="text-base md:text-lg leading-relaxed mb-8 pl-5 max-w-xl"
                  style={{
                    color: "var(--fg-muted)",
                    borderLeft: "3px solid var(--accent)",
                  }}
                >
                  Computer Science{" "}
                  <span style={{ color: "var(--fg)", fontWeight: 600 }}>B.Eng. graduate</span>{" "}
                  and first-year{" "}
                  <span style={{ color: "var(--fg)", fontWeight: 600 }}>M.Sc. student</span>{" "}
                  building reliable software across{" "}
                  <span style={{ color: "var(--fg)", fontWeight: 600 }}>web platforms</span>,{" "}
                  <span style={{ color: "var(--fg)", fontWeight: 600 }}>distributed systems</span>,
                  and{" "}
                  <span style={{ color: "var(--fg)", fontWeight: 600 }}>embedded firmware</span>.
                </motion.p>

                {/* Primary CTAs */}
                <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-3 mb-9">
                  <button
                    onClick={() => scrollTo("projects")}
                    className="px-5 py-3 rounded-xl text-xs font-semibold uppercase tracking-widest flex items-center gap-2 transition-opacity hover:opacity-90 cursor-pointer"
                    style={{
                      background: "var(--accent)",
                      color: "var(--accent-fg)",
                      boxShadow: "0 8px 24px var(--accent-dim)",
                    }}
                  >
                    Explore Projects
                    <ArrowUpRight size={15} />
                  </button>
                  <button
                    onClick={() => {
                      setInquiryTopic("Request CV");
                      scrollTo("contact");
                    }}
                    className="px-5 py-3 rounded-xl text-xs font-semibold uppercase tracking-widest transition-colors cursor-pointer hover:opacity-85"
                    style={{
                      background: "var(--bg-elevated)",
                      color: "var(--fg)",
                      border: "1px solid var(--border)",
                    }}
                  >
                    Request CV
                  </button>
                </motion.div>

                {/* GitHub stats + Social links */}
                <motion.div
                  variants={fadeUp}
                  className="flex flex-wrap items-center gap-8 pt-2"
                >
                  {profile && (
                    <div className="flex gap-8">
                      {[
                        { value: profile.public_repos, label: "Public Repos" },
                        { value: profile.followers, label: "Followers" },
                      ].map((stat) => (
                        <div key={stat.label}>
                          <span
                            className="font-bold text-2xl md:text-3xl tracking-tighter tabular-nums"
                            style={{ color: "var(--accent)" }}
                          >
                            {stat.value}
                          </span>
                          <span
                            className="block text-[10px] uppercase tracking-[0.2em] mt-0.5 font-semibold"
                            style={{ color: "var(--fg-muted)" }}
                          >
                            {stat.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-3 items-center">
                    <SocialBtn href="https://github.com/CiobanDaniel" label="GitHub">
                      <GithubIcon size={18} />
                    </SocialBtn>
                    <SocialBtn
                      href="https://www.linkedin.com/in/daniel-cioban-0b6a2126a"
                      label="LinkedIn"
                    >
                      <LinkedInIcon size={18} />
                    </SocialBtn>
                    <div className="w-6 h-px mx-1" style={{ background: "var(--fg-dim)" }} />
                    <span
                      className="text-[10px] font-mono uppercase tracking-widest"
                      style={{ color: "var(--fg-muted)" }}
                    >
                      Romania
                    </span>
                  </div>
                </motion.div>
              </div>

              {/* Core stack card */}
              <motion.div
                variants={fadeUp}
                className="lg:col-span-2 p-7 rounded-2xl shadow-sm"
                style={{ border: "1px solid var(--border)", background: "var(--bg-elevated)" }}
              >
                <div className="flex items-center justify-between mb-6">
                  <h2
                    className="font-semibold text-[10px] uppercase tracking-[0.25em]"
                    style={{ color: "var(--accent)" }}
                  >
                    Core Stack
                  </h2>
                  <span className="text-[10px] font-mono" style={{ color: "var(--fg-muted)" }}>
                    Full-Stack &amp; Embedded
                  </span>
                </div>
                <ul
                  className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs font-mono"
                  style={{ color: "var(--fg-muted)" }}
                >
                  {CORE_STACK.map((tech) => (
                    <li key={tech} className="flex items-center gap-2 group cursor-default">
                      <span style={{ color: "var(--accent)" }}>▹</span>
                      <span className="group-hover:text-[var(--fg)] transition-colors">
                        {tech}
                      </span>
                    </li>
                  ))}
                </ul>

                {languageStats.length > 0 && (
                  <div className="mt-6 pt-5" style={{ borderTop: "1px solid var(--border)" }}>
                    <div className="flex items-center justify-between mb-2.5">
                      <span
                        className="text-[10px] font-mono uppercase tracking-[0.2em] font-semibold"
                        style={{ color: "var(--fg-muted)" }}
                      >
                        GitHub Languages
                      </span>
                      <span className="text-[10px] font-mono" style={{ color: "var(--fg-muted)" }}>
                        Live API
                      </span>
                    </div>
                    <div
                      className="h-2 w-full rounded-full overflow-hidden flex gap-0.5 mb-3"
                      style={{ background: "var(--bg-surface)" }}
                    >
                      {languageStats.map((lang) => (
                        <div
                          key={lang.name}
                          style={{ width: `${lang.pct}%`, background: lang.color }}
                          title={`${lang.name}: ${lang.pct}%`}
                        />
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1">
                      {languageStats.map((lang) => (
                        <span
                          key={lang.name}
                          className="inline-flex items-center gap-1.5 text-[10px] font-mono"
                          style={{ color: "var(--fg-muted)" }}
                        >
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ background: lang.color }}
                          />
                          {lang.name} {lang.pct}%
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </motion.div>
          </section>

          <Divider />

          {/* ── Background & Focus (Privacy-Safe) ─────────────── */}
          <section id="background" className="scroll-mt-24 py-20 px-6 max-w-6xl mx-auto">
            <SectionHeader label="Profile" title="Background & Focus" />

            <motion.div
              variants={stagger}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              className="grid grid-cols-1 md:grid-cols-3 gap-5"
            >
              {[
                {
                  icon: GraduationCap,
                  eyebrow: "Education",
                  title: "M.Sc. in Computer Science & Engineering",
                  body: "Currently in Year 1 following a completed B.Eng. in Computer Science (2026), focusing on software architecture, distributed systems, and advanced engineering.",
                },
                {
                  icon: Briefcase,
                  eyebrow: "Industry Practice",
                  title: "Web & Embedded Internships",
                  body: "Hands-on experience delivering enterprise web modules (ASP.NET Core, ABP, nopCommerce) as well as bare-metal ARM Cortex-M0+ firmware and sensor integrations.",
                },
                {
                  icon: Layers,
                  eyebrow: "Methodology",
                  title: "Clean Architecture & Delivery",
                  body: "Applying SOLID principles, modular design, unit testing, Dockerized environments, and CI/CD pipelines across Agile teams.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    variants={fadeUp}
                    className="p-7 rounded-2xl transition-colors duration-200"
                    style={{ background: "var(--bg-elevated)", border: "1px solid var(--border)" }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span
                        className="font-mono text-[10px] uppercase tracking-[0.2em] font-semibold"
                        style={{ color: "var(--accent)" }}
                      >
                        {item.eyebrow}
                      </span>
                      <Icon size={18} style={{ color: "var(--accent)" }} />
                    </div>
                    <h3 className="text-base font-bold mb-2.5" style={{ color: "var(--fg)" }}>
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                      {item.body}
                    </p>
                  </motion.div>
                );
              })}
            </motion.div>
          </section>

          <Divider />

          {/* ── Technical Stack ───────────────────────────────── */}
          <section id="stack" className="scroll-mt-24 py-20 px-6 max-w-6xl mx-auto">
            <SectionHeader label="Expertise" title="Technical Stack" />

            <motion.div
              variants={stagger}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              className="grid grid-cols-1 md:grid-cols-2 gap-5"
            >
              {STACK_CARDS.map((card) => {
                const Icon = card.icon;

                return (
                  <motion.div
                    key={card.title}
                    variants={fadeUp}
                    className="p-7 rounded-2xl group transition-[border-color] duration-300"
                    style={{
                      background: "var(--bg-elevated)",
                      border: "1px solid var(--border)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "var(--border-accent)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "var(--border)";
                    }}
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div
                        className="p-2.5 rounded-xl transition-transform duration-300 group-hover:scale-105"
                        style={{ background: "var(--accent-dim)", color: "var(--accent)" }}
                      >
                        <Icon size={20} />
                      </div>
                      <h3 className="text-base font-bold" style={{ color: "var(--fg)" }}>
                        {card.title}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed mb-5" style={{ color: "var(--fg-muted)" }}>
                      {card.body}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {card.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[11px] font-mono px-2.5 py-1 rounded-md"
                          style={{
                            background: "var(--bg-card)",
                            border: "1px solid var(--border)",
                            color: "var(--fg-muted)",
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </section>

          <Divider />

          {/* ── Projects ──────────────────────────────────────── */}
          <section id="projects" className="scroll-mt-24 py-20 px-6 max-w-6xl mx-auto">
            <SectionHeader label="Selected Work" title="Projects & Architecture" />

            {/* Category filter pills */}
            <div className="flex flex-wrap gap-2 mb-8">
              {CATEGORIES.map((category) => {
                const active = activeCategory === category;
                return (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer"
                    style={{
                      background: active ? "var(--accent)" : "var(--bg-elevated)",
                      color: active ? "var(--accent-fg)" : "var(--fg-muted)",
                      border: `1px solid ${active ? "var(--accent)" : "var(--border)"}`,
                    }}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredProjects.map((project) => (
                <motion.div
                  key={project.repoName}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className="p-7 rounded-2xl flex flex-col justify-between transition-[border-color] duration-200 group"
                  style={{ background: "var(--bg-elevated)", border: "1px solid var(--border)" }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "var(--border-accent)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "var(--border)";
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className="text-[10px] font-mono uppercase tracking-[0.2em] flex items-center gap-1.5 font-semibold"
                        style={{ color: "var(--accent)" }}
                      >
                        <GitBranch size={12} /> {project.category}
                      </span>
                      <span
                        className="text-[11px] font-mono flex items-center gap-1"
                        style={{ color: "var(--fg-muted)" }}
                      >
                        <Star size={12} /> {project.stars}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold mb-2.5" style={{ color: "var(--fg)" }}>
                      {project.title}
                    </h3>

                    <p
                      className="text-sm leading-relaxed mb-5"
                      style={{ color: "var(--fg-muted)" }}
                    >
                      {project.summary}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mb-6">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          className="text-[11px] font-mono px-2.5 py-0.5 rounded-md"
                          style={{
                            background: "var(--bg-card)",
                            border: "1px solid var(--border)",
                            color: "var(--fg-muted)",
                          }}
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div
                    className="flex items-center justify-between pt-4"
                    style={{ borderTop: "1px solid var(--border)" }}
                  >
                    <button
                      onClick={() => setSelectedProject(project)}
                      className="text-xs font-semibold flex items-center gap-1 cursor-pointer transition-opacity hover:opacity-80"
                      style={{ color: "var(--accent)" }}
                    >
                      Architecture Details
                      <ChevronRight size={14} />
                    </button>

                    <a
                      href={project.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-mono flex items-center gap-1.5 transition-colors hover:opacity-80"
                      style={{ color: "var(--fg-muted)" }}
                    >
                      Repository
                      <ExternalLink size={12} />
                    </a>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          <Divider />

          {/* ── Contact ───────────────────────────────────────── */}
          <section id="contact" className="scroll-mt-24 py-24 px-6 max-w-xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: EASE }}
            >
              <div className="text-center mb-8">
                <span
                  className="font-mono text-[10px] uppercase tracking-[0.35em] block mb-3"
                  style={{ color: "var(--accent)" }}
                >
                  Get in touch
                </span>
                <h2 className="text-3xl font-bold mb-3" style={{ color: "var(--fg)" }}>
                  Let&apos;s Work Together
                </h2>
                <p className="text-sm mb-3" style={{ color: "var(--fg-muted)" }}>
                  Open to entry-level Software Engineering roles, advanced internships, and technical collaborations.
                </p>
                <p
                  className="inline-flex items-center gap-1.5 text-xs font-mono px-3 py-1 rounded-full"
                  style={{
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--border)",
                    color: "var(--fg-muted)",
                  }}
                >
                  <Lock size={11} style={{ color: "var(--accent)" }} />
                  Full CV &amp; direct contact details shared upon inquiry
                </p>
              </div>

              {isMounted ? (
                <form ref={formRef} action={formAction} className="space-y-4">
                  {/* Honeypot field for bot filtering */}
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden"
                  />
                  <input type="hidden" name="topic" value={inquiryTopic} />

                  {/* Inquiry Topic Presets */}
                  <div>
                    <span
                      className="block text-[10px] font-mono uppercase tracking-[0.2em] mb-2"
                      style={{ color: "var(--fg-muted)" }}
                    >
                      Inquiry Topic
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {INQUIRY_TOPICS.map((topic) => {
                        const active = inquiryTopic === topic;
                        return (
                          <button
                            key={topic}
                            type="button"
                            onClick={() => setInquiryTopic(topic)}
                            className="px-3 py-1.5 rounded-lg text-[11px] font-mono transition-all cursor-pointer"
                            style={{
                              background: active ? "var(--accent-dim)" : "var(--bg-elevated)",
                              color: active ? "var(--accent)" : "var(--fg-muted)",
                              border: `1px solid ${active ? "var(--border-accent)" : "var(--border)"}`,
                            }}
                          >
                            {topic}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                      id="contact-name"
                      name="name"
                      label="Full Name"
                      placeholder="Full Name"
                      autoComplete="name"
                      maxLength={100}
                      required
                    />
                    <FormInput
                      id="contact-email"
                      name="email"
                      type="email"
                      label="Professional Email"
                      placeholder="Professional Email"
                      autoComplete="email"
                      maxLength={254}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                      id="contact-subject"
                      name="subject"
                      label="Subject (optional)"
                      placeholder={
                        inquiryTopic === "Request CV"
                          ? "Subject (e.g. CV Request — Role / Team)"
                          : "Subject (optional)"
                      }
                      maxLength={150}
                    />
                    <FormInput
                      id="contact-reference-url"
                      name="referenceUrl"
                      type="url"
                      label="Company, job posting, or reference link (optional)"
                      placeholder="Company / Job / Repo Link (optional)"
                      maxLength={500}
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="sr-only">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      placeholder={
                        inquiryTopic === "Request CV"
                          ? "Share your company or role context and I will reply with my full CV…"
                          : "Role details, technical proposal, or inquiry…"
                      }
                      rows={5}
                      minLength={10}
                      maxLength={5000}
                      required
                      className="w-full p-4 rounded-xl text-sm outline-none transition-[border-color] duration-150 resize-none placeholder:opacity-50"
                      style={{
                        background: "var(--bg-elevated)",
                        border: "1px solid var(--border)",
                        color: "var(--fg)",
                      }}
                      onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent)")}
                      onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
                    />
                  </div>

                  {turnstileSiteKey && (
                    <div className="flex justify-center pt-1">
                      <div
                        className="cf-turnstile"
                        data-sitekey={turnstileSiteKey}
                        data-theme={theme}
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isPending}
                    className="w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-opacity duration-200 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-widest text-xs cursor-pointer"
                    style={{
                      background: "var(--accent)",
                      color: "var(--accent-fg)",
                      boxShadow: "0 8px 28px var(--accent-dim)",
                    }}
                  >
                    {isPending ? "Sending…" : "Send Message"}
                    <Send size={14} />
                  </button>

                  <AnimatePresence>
                    {state?.success && (
                      <motion.p
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="text-center mt-2 font-mono text-xs font-semibold tracking-wider"
                        style={{ color: "var(--success)" }}
                      >
                        ✓ Message received — thank you for reaching out.
                      </motion.p>
                    )}
                    {state?.error && (
                      <motion.p
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="text-center mt-2 font-mono text-xs font-medium"
                        style={{ color: "var(--error)" }}
                      >
                        {state.error}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </form>
              ) : (
                <div className="space-y-4 animate-pulse">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div
                      className="h-[52px] rounded-xl"
                      style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
                    />
                    <div
                      className="h-[52px] rounded-xl"
                      style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
                    />
                  </div>
                  <div
                    className="h-[132px] rounded-xl"
                    style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
                  />
                  <div
                    className="h-[52px] rounded-xl"
                    style={{ background: "var(--accent)", opacity: 0.7 }}
                  />
                </div>
              )}
            </motion.div>
          </section>

          {/* ── Footer ────────────────────────────────────────── */}
          <div className="max-w-6xl mx-auto px-6" aria-hidden>
            <div
              style={{
                height: "1px",
                background: "linear-gradient(90deg, transparent, var(--border-accent), transparent)",
                marginBottom: "-1px",
              }}
            />
          </div>
          <footer
            className="py-10 px-6"
            style={{ borderTop: "1px solid var(--border)", color: "var(--fg-muted)" }}
          >
            <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-[11px] font-mono uppercase tracking-[0.25em]">
                Daniel Cioban &copy; <span suppressHydrationWarning>{currentYear}</span> &bull; Romania
              </p>

              <div className="flex items-center gap-5 text-xs font-mono">
                <a
                  href="https://github.com/CiobanDaniel"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:opacity-80 transition-opacity"
                >
                  GitHub
                </a>
                <a
                  href="https://www.linkedin.com/in/daniel-cioban-0b6a2126a"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:opacity-80 transition-opacity"
                >
                  LinkedIn
                </a>
                <button
                  onClick={() => scrollTo("about")}
                  className="inline-flex items-center gap-1 cursor-pointer hover:opacity-80 transition-opacity"
                  style={{ color: "var(--accent)" }}
                >
                  Top <ArrowUp size={13} />
                </button>
              </div>
            </div>
          </footer>
        </div>

        {/* ── Project Details Modal ───────────────────────────── */}
        <AnimatePresence>
          {selectedProject && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProject(null)}
              className="fixed inset-0 z-[150] flex items-center justify-center p-4 backdrop-blur-sm"
              style={{ background: "rgba(12, 11, 9, 0.55)" }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-project-title"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 10 }}
                transition={{ duration: 0.2, ease: EASE }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg rounded-2xl p-7 shadow-2xl"
                style={{
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--border)",
                  color: "var(--fg)",
                }}
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <span
                      className="text-[10px] font-mono uppercase tracking-[0.2em] font-semibold block mb-1"
                      style={{ color: "var(--accent)" }}
                    >
                      {selectedProject.category} · {selectedProject.language}
                    </span>
                    <h3 id="modal-project-title" className="text-xl font-bold">
                      {selectedProject.title}
                    </h3>
                  </div>
                  <button
                    onClick={() => setSelectedProject(null)}
                    aria-label="Close project details"
                    className="p-2 rounded-lg transition-colors cursor-pointer"
                    style={{
                      color: "var(--fg-muted)",
                      border: "1px solid var(--border)",
                    }}
                  >
                    <X size={16} />
                  </button>
                </div>

                <p className="text-sm leading-relaxed mb-5" style={{ color: "var(--fg-muted)" }}>
                  {selectedProject.summary}
                </p>

                <h4
                  className="text-[10px] font-mono uppercase tracking-[0.2em] font-semibold mb-3"
                  style={{ color: "var(--accent)" }}
                >
                  Key Engineering Highlights
                </h4>
                <ul className="space-y-2.5 mb-6">
                  {selectedProject.highlights.map((bullet) => (
                    <li
                      key={bullet}
                      className="text-sm leading-relaxed flex items-start gap-2.5"
                      style={{ color: "var(--fg-muted)" }}
                    >
                      <span style={{ color: "var(--accent)" }} className="mt-0.5">
                        ▹
                      </span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-1.5 mb-6">
                  {selectedProject.stack.map((tech) => (
                    <span
                      key={tech}
                      className="text-[11px] font-mono px-2.5 py-1 rounded-md"
                      style={{
                        background: "var(--bg-card)",
                        border: "1px solid var(--border)",
                        color: "var(--fg-muted)",
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div
                  className="flex items-center justify-end gap-3 pt-4"
                  style={{ borderTop: "1px solid var(--border)" }}
                >
                  <button
                    onClick={() => setSelectedProject(null)}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
                    style={{
                      border: "1px solid var(--border)",
                      color: "var(--fg-muted)",
                    }}
                  >
                    Close
                  </button>
                  <a
                    href={selectedProject.url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-opacity hover:opacity-90"
                    style={{
                      background: "var(--accent)",
                      color: "var(--accent-fg)",
                    }}
                  >
                    View on GitHub
                    <ExternalLink size={13} />
                  </a>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Quick Command Palette (Ctrl+K / Cmd+K) ──────────── */}
        <AnimatePresence>
          {paletteOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPaletteOpen(false)}
              className="fixed inset-0 z-[160] flex items-start justify-center pt-24 p-4 backdrop-blur-sm"
              style={{ background: "rgba(12, 11, 9, 0.55)" }}
              role="dialog"
              aria-modal="true"
              aria-label="Quick command palette"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.97, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: -8 }}
                transition={{ duration: 0.16, ease: EASE }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-2xl overflow-hidden shadow-2xl"
                style={{
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--border)",
                  color: "var(--fg)",
                }}
              >
                <div
                  className="flex items-center gap-3 px-4 py-3"
                  style={{ borderBottom: "1px solid var(--border)" }}
                >
                  <Search size={15} style={{ color: "var(--fg-muted)" }} />
                  <input
                    ref={paletteInputRef}
                    value={paletteQuery}
                    onChange={(e) => setPaletteQuery(e.target.value)}
                    placeholder="Jump to section, role focus, or action…"
                    className="w-full bg-transparent text-sm outline-none"
                    style={{ color: "var(--fg)" }}
                  />
                  <button
                    onClick={() => setPaletteOpen(false)}
                    className="text-[10px] font-mono px-1.5 py-0.5 rounded cursor-pointer"
                    style={{
                      color: "var(--fg-muted)",
                      border: "1px solid var(--border)",
                    }}
                  >
                    ESC
                  </button>
                </div>

                <div className="max-h-80 overflow-y-auto p-2">
                  {paletteActions.length === 0 ? (
                    <p
                      className="text-xs font-mono text-center py-6"
                      style={{ color: "var(--fg-muted)" }}
                    >
                      No matching commands.
                    </p>
                  ) : (
                    paletteActions.map((item) => (
                      <button
                        key={item.id}
                        onClick={item.run}
                        className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left text-xs transition-colors cursor-pointer hover:bg-[var(--bg-card)]"
                      >
                        <div>
                          <span
                            className="text-[10px] font-mono uppercase tracking-wider mr-2"
                            style={{ color: "var(--accent)" }}
                          >
                            {item.group}
                          </span>
                          <span style={{ color: "var(--fg)" }}>{item.label}</span>
                        </div>
                        <span className="text-[10px] font-mono" style={{ color: "var(--fg-muted)" }}>
                          {item.hint}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}

/* ═══════════════════════════════════════════════════════════
   Reusable sub-components
═══════════════════════════════════════════════════════════ */

function SectionHeader({ label, title }: { label: string; title: string }) {
  return (
    <div className="flex items-center gap-5 mb-10">
      <div>
        <span
          className="font-mono text-[10px] uppercase tracking-[0.3em] block mb-1 font-semibold"
          style={{ color: "var(--accent)" }}
        >
          {label}
        </span>
        <h2 className="text-2xl font-bold tracking-tight" style={{ color: "var(--fg)" }}>
          {title}
        </h2>
      </div>
      <div
        className="h-px flex-1"
        style={{ background: "linear-gradient(to right, var(--border), transparent)" }}
      />
    </div>
  );
}

function Divider() {
  return (
    <div className="max-w-6xl mx-auto px-6">
      <div
        className="h-px"
        style={{ background: "linear-gradient(to right, transparent, var(--border), transparent)" }}
      />
    </div>
  );
}

function SocialBtn({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="p-3 rounded-xl transition-[border-color,color] duration-150"
      style={{
        border: "1px solid var(--border)",
        color: "var(--fg-muted)",
        background: "var(--bg-elevated)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "var(--border-accent)";
        e.currentTarget.style.color = "var(--accent)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--border)";
        e.currentTarget.style.color = "var(--fg-muted)";
      }}
    >
      {children}
    </a>
  );
}

function FormInput({
  id,
  name,
  label,
  placeholder,
  type = "text",
  autoComplete,
  maxLength,
  required,
}: {
  id: string;
  name: string;
  label: string;
  placeholder: string;
  type?: string;
  autoComplete?: string;
  maxLength?: number;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        maxLength={maxLength}
        required={required}
        className="w-full p-4 rounded-xl text-sm outline-none transition-[border-color] duration-150 placeholder:opacity-50"
        style={{
          background: "var(--bg-elevated)",
          border: "1px solid var(--border)",
          color: "var(--fg)",
        }}
        onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent)")}
        onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
      />
    </div>
  );
}
