"use client";
import { useActionState, useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import {
  Send, Code2, Cpu, Globe, ExternalLink,
  Star, GitBranch, Menu, X, Sun, Moon,
} from "lucide-react";
import { SiGithub } from "react-icons/si";
import { sendEmail } from "./actions";
import type { GithubProfile, GithubRepo } from "../lib/github";

/* ── Types ────────────────────────────────────────────────── */
interface Props {
  profile: GithubProfile | null;
  repos: GithubRepo[];
}

/* ── Motion variants ──────────────────────────────────────── */
// ease typed as const tuple so TS narrows to [number,number,number,number]
const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

const stagger: Variants = {
  hidden: { opacity: 0 },
  show:   { opacity: 1, transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 22 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

/* ── Nav links ────────────────────────────────────────────── */
const NAV = [
  { id: "about",     label: "About" },
  { id: "stack",     label: "Stack" },
  { id: "dashboard", label: "Projects" },
  { id: "contact",   label: "Contact" },
];

/* ── Cookie helpers (7-day, SameSite=Lax, no Secure needed for same-origin) ── */
function getThemeCookie(): "dark" | "light" {
  if (typeof document === "undefined") return "dark";
  const match = document.cookie.match(/(?:^|;\s*)theme=([^;]*)/);
  return match?.[1] === "light" ? "light" : "dark";
}
function setThemeCookie(theme: "dark" | "light") {
  const maxAge = 60 * 60 * 24 * 7; // 7 days in seconds
  document.cookie = `theme=${theme}; max-age=${maxAge}; path=/; SameSite=Lax`;
}

/* ═══════════════════════════════════════════════════════════ */
export default function PortfolioUI({ profile, repos }: Props) {
  const [state, formAction, isPending] = useActionState(sendEmail, null);
  const [mobileOpen, setMobileOpen] = useState(false);
  // initialise from cookie so there's no flicker (layout.tsx already set html class)
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  // isMounted gates the contact form so it's never SSR-rendered.
  // This fully prevents browser-extension hydration mismatches on inputs.
  const [isMounted, setIsMounted] = useState(false);

  // Sync state with cookie on mount
  useEffect(() => {
    setTheme(getThemeCookie());
    setIsMounted(true);
  }, []);

  // Apply theme class to <html> and persist to cookie
  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.remove("dark", "light");
      document.documentElement.classList.add(next);
      setThemeCookie(next);
      return next;
    });
  }, []);

  // ── Hash-free smooth scrolling ─────────────────────────────
  const scrollTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    // Prevent hash from appearing in URL
    window.history.replaceState(null, "", window.location.pathname);
    setMobileOpen(false);
  }, []);

  // Also intercept any native anchor clicks that might add hashes
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const anchor = (e.target as Element).closest("a[href^='#']") as HTMLAnchorElement | null;
      if (!anchor) return;
      e.preventDefault();
      const id = anchor.getAttribute("href")!.slice(1);
      scrollTo(id);
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [scrollTo]);

  /* ── Render ─────────────────────────────────────────────── */
  return (
    <main
      className="min-h-screen relative overflow-x-hidden"
      style={{ background: "var(--bg)", color: "var(--fg)" }}
    >

      {/* ── Ambient background ───────────────────────────────── */}
      {/* Two static amber glows — no animation, own compositor layers via .ambient-blob */}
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
        style={{ borderBottom: "1px solid var(--border)", background: "rgba(12,11,9,0.55)" }}
      >
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          {/* Wordmark */}
          <button
            onClick={() => scrollTo("about")}
            className="font-bold tracking-tighter text-xl uppercase italic select-none"
            style={{ color: "var(--fg)" }}
          >
            DANIEL<span style={{ color: "var(--accent)" }}>.</span>
          </button>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8 text-sm font-medium" style={{ color: "var(--fg-muted)" }}>
            {NAV.map((link) => (
              <button
                key={link.id}
                onClick={() => scrollTo(link.id)}
                className="relative group transition-colors duration-200 hover:text-[var(--fg)]"
                style={{ color: "inherit" }}
              >
                {link.label}
                <span
                  className="absolute -bottom-0.5 left-0 w-0 h-px group-hover:w-full transition-[width] duration-300"
                  style={{ background: "var(--accent)" }}
                />
              </button>
            ))}
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-lg transition-[color] duration-150"
              style={{ color: "var(--fg-muted)", border: "1px solid var(--border)" }}
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {/* Mobile hamburger */}
            <button
              className="md:hidden p-2 rounded-lg transition-colors"
              style={{ color: "var(--fg-muted)" }}
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              style={{ borderTop: "1px solid var(--border)", background: "rgba(12,11,9,0.8)" }}
              className="md:hidden backdrop-blur-sm overflow-hidden"
            >
              {NAV.map((link) => (
                <button
                  key={link.id}
                  onClick={() => scrollTo(link.id)}
                  className="w-full text-left px-6 py-3.5 text-sm transition-[color,background-color] duration-150"
                  style={{ color: "var(--fg-muted)" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "var(--fg)")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "var(--fg-muted)")}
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
        <section id="about" className="pt-36 pb-20 px-6 max-w-6xl mx-auto">
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 lg:grid-cols-5 gap-14 items-center"
          >
            <div className="lg:col-span-3">
              <motion.span
                variants={fadeUp}
                className="font-mono text-xs mb-5 block tracking-[0.35em] uppercase font-semibold"
                style={{ color: "var(--accent)" }}
              >
                Computer Engineering
              </motion.span>

              <motion.h1
                variants={fadeUp}
                className="text-5xl md:text-7xl font-bold mb-7 tracking-tight leading-[0.95]"
                style={{ color: "var(--fg)" }}
              >
                Software<br />
                <span style={{ color: "var(--accent)" }}>Engineer</span>
              </motion.h1>

              <motion.p
                variants={fadeUp}
                className="text-base md:text-lg leading-relaxed mb-9 pl-5 max-w-xl"
                style={{
                  color: "var(--fg-muted)",
                  borderLeft: "3px solid var(--accent)",
                }}
              >
                Final-year student specializing in{" "}
                <span style={{ color: "var(--fg)", fontWeight: 600 }}>Web Development</span>{" "}
                and{" "}
                <span style={{ color: "var(--fg)", fontWeight: 600 }}>Embedded Systems</span>.
                Building production-ready software from bare-metal firmware to
                enterprise web platforms.
              </motion.p>

              {/* GitHub stats */}
              {profile && (
                <motion.div variants={fadeUp} className="flex gap-10 mb-9">
                  {[
                    { value: profile.public_repos, label: "Public Repos" },
                    { value: profile.followers,    label: "Followers" },
                  ].map((stat) => (
                    <div key={stat.label}>
                      <span
                        className="font-bold text-3xl tracking-tighter tabular-nums"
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
                </motion.div>
              )}

              {/* Social links */}
              <motion.div variants={fadeUp} className="flex gap-3 items-center">
                <SocialBtn href="https://github.com/CiobanDaniel" label="GitHub">
                  <SiGithub size={19} />
                </SocialBtn>
                <SocialBtn href="https://www.linkedin.com/in/daniel-cioban-0b6a2126a" label="LinkedIn">
                  <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                </SocialBtn>
                <div className="w-8 h-px mx-2" style={{ background: "var(--fg-dim)" }} />
                <span className="text-[10px] font-mono uppercase tracking-widest" style={{ color: "var(--fg-muted)" }}>
                  Suceava, RO
                </span>
              </motion.div>
            </div>

            {/* Core stack card */}
            <motion.div
              variants={fadeUp}
              className="lg:col-span-2 hidden lg:block p-7 rounded-2xl"
              style={{ border: "1px solid var(--border)", background: "var(--bg-card)" }}
            >
              <h4
                className="font-semibold text-[10px] uppercase mb-6 tracking-[0.25em]"
                style={{ color: "var(--accent)" }}
              >
                Core Stack
              </h4>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-3 text-[11px] font-mono" style={{ color: "var(--fg-muted)" }}>
                {["C / C++", "C# .NET", "Python", "Java", "ASP.NET", "SQL", "Next.js", "Tailwind"].map((tech) => (
                  <li key={tech} className="flex items-center gap-2 group cursor-default">
                    <span
                      className="transition-colors"
                      style={{ color: "var(--accent)" }}
                    >▹</span>
                    <span className="group-hover:text-[var(--fg)] transition-colors">{tech}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        </section>

        {/* ── Divider ───────────────────────────────────────── */}
        <Divider />

        {/* ── Stack ─────────────────────────────────────────── */}
        <section id="stack" className="py-20 px-6 max-w-6xl mx-auto">
          <SectionHeader label="Expertise" title="Technical Stack" />

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-1 md:grid-cols-3 gap-5"
          >
            {[
              {
                icon: <Code2 size={26} />,
                title: "Programming",
                body: "C/C++, C#, Java, Python, SQL. Focused on OOP, modular design, and clean, maintainable code.",
              },
              {
                icon: <Globe size={26} />,
                title: "Web Dev",
                body: "ASP.NET Core, ABP Framework, nopCommerce, Next.js. Scalable integrations and enterprise-grade web platforms.",
              },
              {
                icon: <Cpu size={26} />,
                title: "Embedded",
                body: "ARM Cortex-M0+. Bare-metal drivers — PWM, Timers, GPIO — and sensor integration on real hardware.",
              },
            ].map((card) => (
              <motion.div
                key={card.title}
                variants={fadeUp}
                className="p-7 rounded-2xl group transition-[border-color,background-color] duration-300"
                style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = "var(--border-accent)";
                  (e.currentTarget as HTMLElement).style.background = "var(--accent-dim)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
                  (e.currentTarget as HTMLElement).style.background = "var(--bg-card)";
                }}
              >
                <div className="mb-5 transition-transform duration-300 group-hover:scale-105" style={{ color: "var(--accent)" }}>
                  {card.icon}
                </div>
                <h3 className="text-base font-bold mb-3" style={{ color: "var(--fg)" }}>{card.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>{card.body}</p>
              </motion.div>
            ))}
          </motion.div>
        </section>

        <Divider />

        {/* ── Projects ──────────────────────────────────────── */}
        <section id="dashboard" className="py-20 px-6 max-w-6xl mx-auto">
          <SectionHeader label="Work" title="Projects & Dashboard" />

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {/* All repos from GitHub — no hardcoded cards */}
            {repos.map((repo) => (
              <motion.a
                key={repo.id}
                variants={fadeUp}
                href={repo.html_url}
                target="_blank"
                rel="noreferrer"
                className="p-6 rounded-2xl flex flex-col justify-between transition-[border-color] duration-200 group"
                style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = "var(--fg-dim)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
                }}
              >
                <div>
                  <span
                    className="text-[10px] font-mono uppercase tracking-[0.2em] mb-2 flex items-center gap-1 font-semibold"
                    style={{ color: "var(--fg-muted)" }}
                  >
                    <GitBranch size={11} /> Public Repo
                  </span>
                  <h3 className="text-base font-bold mb-2 flex items-center justify-between gap-2" style={{ color: "var(--fg)" }}>
                    <span className="truncate">{repo.name}</span>
                    <ExternalLink size={13} className="opacity-0 group-hover:opacity-50 transition-opacity flex-shrink-0" />
                  </h3>
                  <p className="text-xs leading-relaxed mb-4 line-clamp-3" style={{ color: "var(--fg-muted)" }}>
                    {repo.description || "No description provided."}
                  </p>
                </div>
                <div
                  className="flex justify-between items-center mt-4 pt-3"
                  style={{ borderTop: "1px solid var(--border)" }}
                >
                  <span className="text-[10px] font-mono" style={{ color: "var(--accent)" }}>
                    {repo.language || "Markdown"}
                  </span>
                  <span className="text-[10px] font-mono flex items-center gap-1" style={{ color: "var(--fg-muted)" }}>
                    <Star size={11} /> {repo.stargazers_count}
                  </span>
                </div>
              </motion.a>
            ))}
          </motion.div>
        </section>

        <Divider />

        {/* ── Contact ───────────────────────────────────────── */}
        <section id="contact" className="py-24 px-6 max-w-xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <div className="text-center mb-12">
              <span
                className="font-mono text-[10px] uppercase tracking-[0.35em] block mb-3"
                style={{ color: "var(--accent)" }}
              >
                Get in touch
              </span>
              <h2 className="text-3xl font-bold mb-3" style={{ color: "var(--fg)" }}>
                Let's Work Together
              </h2>
              <p className="text-sm" style={{ color: "var(--fg-muted)" }}>
                Open to entry-level software engineering positions.
              </p>
            </div>

            {/* isMounted guard: the form is skipped during SSR entirely.
                 This is the correct fix for browser-extension hydration mismatches —
                 suppressHydrationWarning only covers attribute diffs on the element
                 itself, not injected child nodes like a password manager's <button>. */}
            {isMounted ? (
              <form action={formAction} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormInput name="name" placeholder="Full Name" required />
                  <FormInput name="email" type="email" placeholder="Professional Email" required />
                </div>
                <textarea
                  name="message"
                  placeholder="Technical proposal or inquiry…"
                  rows={5}
                  required
                  className="w-full p-4 rounded-xl text-sm outline-none transition-[border-color] duration-150 resize-none placeholder:opacity-40"
                  style={{
                    background: "var(--bg-surface)",
                    border: "1px solid var(--border)",
                    color: "var(--fg)",
                  }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent)")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
                />
                <button
                  type="submit"
                  disabled={isPending}
                  className="w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-[background-color,opacity] duration-200 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-widest text-xs"
                  style={{
                    background: "var(--accent)",
                    color: "#0c0b09",
                    boxShadow: "0 8px 32px var(--accent-dim)",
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
                      className="text-center mt-2 font-mono text-[11px] font-semibold tracking-widest"
                      style={{ color: "#4ade80" }}
                    >
                      ✓ MESSAGE SENT
                    </motion.p>
                  )}
                  {state?.error && (
                    <motion.p
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-center mt-2 font-mono text-[11px]"
                      style={{ color: "#f87171" }}
                    >
                      {state.error}
                    </motion.p>
                  )}
                </AnimatePresence>
              </form>
            ) : (
              /* Placeholder shown during SSR — same dimensions, no inputs */
              <div className="space-y-4 animate-pulse">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="h-[52px] rounded-xl" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }} />
                  <div className="h-[52px] rounded-xl" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }} />
                </div>
                <div className="h-[132px] rounded-xl" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }} />
                <div className="h-[52px] rounded-xl" style={{ background: "var(--accent)", opacity: 0.7 }} />
              </div>
            )}
          </motion.div>
        </section>

        {/* ── Footer ────────────────────────────────────────── */}
        {/* Amber accent rule above footer */}
        <div
          className="max-w-6xl mx-auto px-6"
          aria-hidden
        >
          <div style={{
            height: "1px",
            background: "linear-gradient(90deg, transparent, var(--border-accent), transparent)",
            marginBottom: "-1px",
          }} />
        </div>
        <footer
          className="py-10 text-center text-[10px] uppercase tracking-[0.4em]"
          style={{ borderTop: "1px solid var(--border)", color: "var(--fg-muted)" }}
        >
          Daniel Cioban &copy; {new Date().getFullYear()} &bull; Suceava, Romania
        </footer>
      </div>
    </main>
  );
}

/* ═══════════════════════════════════════════════════════════
   Reusable sub-components
═══════════════════════════════════════════════════════════ */

function SectionHeader({ label, title }: { label: string; title: string }) {
  return (
    <div className="flex items-center gap-5 mb-12">
      <div>
        <span
          className="font-mono text-[10px] uppercase tracking-[0.3em] block mb-1"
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
  href, label, children,
}: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="p-3 rounded-xl transition-[border-color,color] duration-150"
      style={{ border: "1px solid var(--border)", color: "var(--fg-muted)", background: "var(--bg-card)" }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.borderColor = "var(--border-accent)";
        (e.currentTarget as HTMLElement).style.color = "var(--accent)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
        (e.currentTarget as HTMLElement).style.color = "var(--fg-muted)";
      }}
    >
      {children}
    </a>
  );
}

function FormInput({
  name, placeholder, type = "text", required,
}: {
  name: string; placeholder: string; type?: string; required?: boolean;
}) {
  return (
    <input
      name={name}
      type={type}
      placeholder={placeholder}
      required={required}
      className="w-full p-4 rounded-xl text-sm outline-none transition-[border-color] duration-150 placeholder:opacity-40"
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border)",
        color: "var(--fg)",
      }}
      onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent)")}
      onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
    />
  );
}
