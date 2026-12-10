"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ExternalLink,
  Layers,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Clock,
  Radio,
} from "lucide-react";
import { Github } from "@/components/icons/social";
import { AnimatedGradientText } from "@/components/magicui/animated-gradient-text";
import { Meteors } from "@/components/magicui/meteors";
import { cn, hexNeedsForcedDarkText, readableOnLightSurface } from "@/lib/utils";
import { projects, type Project } from "@/data/projects";
import { useI18n } from "@/components/I18nProvider";
import { withLocale } from "@/i18n/withLocale";

/* ─── constants ─────────────────────────────────────── */

const CATEGORIES = ["Tümü", "Fullstack", "Frontend", "Backend"] as const;

const STATUS_MAP = {
  live: {
    label: "Yayında",
    icon: Radio,
    color:
      "text-emerald-900 border-emerald-400/70 bg-emerald-100/95 dark:text-emerald-400 dark:border-emerald-500/25 dark:bg-emerald-500/10",
  },
  completed: {
    label: "Tamamlandı",
    icon: CheckCircle2,
    color:
      "text-blue-900 border-blue-400/70 bg-blue-100/95 dark:text-blue-400 dark:border-blue-500/25 dark:bg-blue-500/10",
  },
  development: {
    label: "Yapım Aşamasında",
    icon: Clock,
    color:
      "text-amber-900 border-amber-400/70 bg-amber-100/95 dark:text-amber-400 dark:border-amber-500/25 dark:bg-amber-500/10",
  },
} as const;

export const PROJECT_EN: Record<string, { title: string; shortDesc: string; category: "Frontend" | "Backend" | "Fullstack" }> = {
  patchway: {
    title: "Patchway",
    shortDesc: "An open-source IDE that makes the work of terminal AI coding agents visible, reviewable and reversible.",
    category: "Fullstack",
  },
  rovita: {
    title: "Rovita",
    shortDesc: "An AI-assisted platform for writing CVs in Turkish and English.",
    category: "Fullstack",
  },
  tahminmetre: {
    title: "Öngörü",
    shortDesc: "A social, gamified mobile experience for making predictions about current topics.",
    category: "Fullstack",
  },
  kelepir: {
    title: "Kelepir",
    shortDesc: "A game-price comparison platform with favorites and price alerts.",
    category: "Fullstack",
  },
  bridge: {
    title: "Bridge",
    shortDesc: "A mobile app for coordinating family care, medication, appointments, tasks, and notifications.",
    category: "Fullstack",
  },
  "coltsoft-panel": {
    title: "Coltsoft Panel",
    shortDesc: "A multi-tenant operations panel for inventory, accounts, warehouses, and purchasing.",
    category: "Fullstack",
  },
  "fitness-app": {
    title: "Fitness App",
    shortDesc: "A mobile app for workout logging, exercise libraries, and training history.",
    category: "Fullstack",
  },
  "aycicegi-spirali": {
    title: "Sunflower Spiral",
    shortDesc: "An interactive desktop application visualizing Fibonacci, the golden ratio, and graph theory.",
    category: "Frontend",
  },
  "blog-app": {
    title: "BlogApp Platform",
    shortDesc: "Modern article writing and management platform. SEO-focused Next.js frontend with a robust Spring Boot backend.",
    category: "Fullstack",
  },
  "kuafor-yonetim": {
    title: "Barbershop Management System",
    shortDesc: "Customer tracking, appointment management, and revenue reporting system for barbershops.",
    category: "Fullstack",
  },
  portfolio: {
    title: "Personal Portfolio",
    shortDesc: "Portfolio website built with Next.js 16, Tailwind CSS v4, and MagicUI components.",
    category: "Frontend",
  },
};

/* ─── ProjectCard ────────────────────────────────────── */

function ProjectCard({ project, index, locale }: { project: Project; index: number; locale: "tr" | "en" }) {
  const cardRef            = useRef<HTMLDivElement>(null);
  const [tilt, setTilt]    = useState({ x: 0, y: 0 });
  const [hovered, setHov]  = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const update = () => setIsDarkMode(root.classList.contains("dark"));
    update();
    const obs = new MutationObserver(update);
    obs.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);
  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width  / 2;
    const cy = rect.top  + rect.height / 2;
    setTilt({
      x: ((e.clientY - cy) / (rect.height / 2)) * -6,
      y: ((e.clientX - cx) / (rect.width  / 2)) *  6,
    });
  }, []);

  const onLeave = useCallback(() => {
    setTilt({ x: 0, y: 0 });
    setHov(false);
  }, []);

  const status  = STATUS_MAP[project.status];
  const localized = locale !== "tr" ? PROJECT_EN[project.id] : undefined;
  const Icon    = project.icon;
  const StatusIcon = status.icon;
  const liveLinks = project.liveUrls ?? (project.liveUrl ? [project.liveUrl] : []);

  return (
    <div
      ref={cardRef}
      onMouseMove={onMove}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={onLeave}
      className="relative group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white/95 shadow-md backdrop-blur-sm dark:border-white/[0.07] dark:bg-zinc-900/60 dark:shadow-[0_4px_24px_rgba(0,0,0,0.4)]"
      style={{
        transform:      `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(${hovered ? 1.02 : 1})`,
        transition:     hovered ? "transform 0.12s ease-out" : "transform 0.5s ease-out",
        transformStyle: "preserve-3d",
        animationDelay: `${index * 0.1}s`,
        ...(hovered
          ? {
              boxShadow: `0 20px 60px ${project.accent.from}22, 0 0 0 1px ${project.accent.from}30`,
            }
          : {}),
      }}
    >
      {/* Meteors inside card */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <Meteors number={6} />
      </div>

      {/* Animated border glow on hover */}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: `linear-gradient(135deg, ${project.accent.from}18, transparent 50%, ${project.accent.to}18)`,
        }}
      />

      {/* ── Header strip ── */}
      <div
        className="relative h-28 overflow-hidden flex items-end p-5"
        style={{
          background: `linear-gradient(135deg, ${project.accent.from}28 0%, ${project.accent.to}14 100%)`,
        }}
      >
        {/* Faint grid */}
        <div
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.15) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        {/* Glow orb */}
        <div
          className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-30 animate-glow-pulse"
          style={{ background: project.accent.to }}
        />

        {/* Category badge + status */}
        <div className="relative z-10 flex items-center justify-between w-full">
          <div className="flex items-center gap-2">
            {/* Icon */}
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center border border-white/15"
              style={{
                background: `linear-gradient(135deg, ${project.accent.from}50, ${project.accent.to}50)`,
                boxShadow:  `0 0 20px ${project.accent.from}40`,
              }}
            >
              <Icon className="h-5 w-5 !text-white" />
            </div>

            {/* Category */}
            <span
              className="rounded-lg border border-white/40 bg-white/25 px-2.5 py-1 text-[11px] font-bold shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-black/30 dark:shadow-none"
              style={{ color: project.accent.from }}
            >
              {localized?.category ?? project.category}
            </span>
            {project.visibility === "private" && (
              <span className="rounded-lg border border-amber-400/40 bg-amber-100/90 px-2 py-1 text-[10px] font-bold text-amber-900 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300">
                {locale !== "tr" ? "Private project" : "Özel proje"}
              </span>
            )}
          </div>

          <div className={cn("flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full border", status.color)}>
            <StatusIcon className="w-3 h-3" />
            {locale !== "tr"
              ? project.status === "live"
                ? "Live"
                : project.status === "completed"
                  ? "Completed"
                  : "In Progress"
              : status.label}
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      <div
        className="flex flex-1 flex-col gap-4 p-5 min-h-0"
        style={{ transform: "translateZ(12px)" }}
      >
        {/* Title + year */}
        <div className="flex items-start justify-between gap-2 shrink-0">
          <h3 className="text-base font-bold leading-snug text-zinc-900 dark:text-white">{localized?.title ?? project.title}</h3>
          {project.year && (
            <span className="mt-0.5 shrink-0 text-[11px] text-zinc-500 dark:text-zinc-600">{project.year}</span>
          )}
        </div>

        {/* Description — fixed block height so rows align across cards */}
        <p className="line-clamp-3 min-h-[4.5rem] shrink-0 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {localized?.shortDesc ?? project.shortDesc}
        </p>

        {/* Tech pills */}
        <div className="mt-auto flex flex-wrap gap-1.5 shrink-0">
          {project.techs.slice(0, 4).map((tech) => {
            const techColor = isDarkMode ? tech.color : readableOnLightSurface(tech.color);
            return (
              <span
                key={tech.name}
                className={cn(
                  "project-tech-pill rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[10px] font-medium dark:border-white/[0.07] dark:bg-white/[0.05]",
                  hexNeedsForcedDarkText(tech.color) && "project-tech-pill--force-dark",
                )}
                style={{ color: techColor }}
              >
                {tech.name}
              </span>
            );
          })}
          {project.techs.length > 4 && (
            <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[10px] font-medium text-zinc-600 dark:border-white/[0.07] dark:bg-white/[0.05] dark:text-zinc-500">
              +{project.techs.length - 4}
            </span>
          )}
        </div>
      </div>

      {/* ── Footer ── */}
      <div className="flex shrink-0 items-center justify-between gap-3 px-5 pb-5 pt-0">
        {/* External links */}
        <div className="flex items-center gap-2">
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-100 bg-zinc-50/80 text-zinc-600 shadow-sm transition-all duration-200 hover:border-zinc-200 hover:bg-zinc-100/80 hover:text-zinc-900 dark:border-white/10 dark:bg-white/[0.04] dark:shadow-none dark:hover:border-white/20 dark:hover:bg-white/[0.08] dark:hover:text-white"
              aria-label={`${project.title} GitHub`}
            >
              <Github className="h-4 w-4" />
            </a>
          )}
          {liveLinks.map((liveLink) => (
            <a
              key={liveLink}
              href={liveLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-100 bg-zinc-50/80 text-zinc-600 shadow-sm transition-all duration-200 hover:border-zinc-200 hover:bg-zinc-100/80 hover:text-zinc-900 dark:border-white/10 dark:bg-white/[0.04] dark:shadow-none dark:hover:border-white/20 dark:hover:bg-white/[0.08] dark:hover:text-white"
              aria-label={`${project.title} ${locale !== "tr" ? "live demo" : "canlı demo"}`}
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          ))}
        </div>

        {/* Detail link */}
        <Link
          href={withLocale(`/projects/${project.id}`, locale)}
          className="group/btn flex items-center gap-1.5 rounded-xl border border-zinc-100 bg-zinc-50/80 px-4 py-2 text-xs font-semibold text-zinc-700 shadow-sm transition-all duration-200 hover:border-zinc-200 hover:bg-zinc-100/80 hover:text-zinc-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:shadow-none dark:hover:border-white/20 dark:hover:bg-white/[0.08] dark:hover:text-white"
          onClick={(e) => e.stopPropagation()}
        >
          {locale !== "tr" ? "Details" : "Detaylar"}
          <ArrowUpRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform duration-200" />
        </Link>
      </div>

      {/* Specular shine */}
      <div
        className="absolute inset-0 pointer-events-none rounded-2xl"
        style={{
          background: `radial-gradient(ellipse at ${50 + tilt.y * 5}% ${50 - tilt.x * 5}%, rgba(255,255,255,0.06) 0%, transparent 60%)`,
          opacity:    hovered ? 1 : 0,
          transition: "opacity 0.3s",
        }}
      />
    </div>
  );
}

/* ─── ProjectsSection ────────────────────────────────── */

export function ProjectsSection() {
  const { dict, locale } = useI18n();
  const ref               = useRef<HTMLElement>(null);
  const [visible, setVis] = useState(false);
  const [filter, setFilter] = useState<string>("Tümü");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVis(true); obs.disconnect(); } },
      { threshold: 0.05 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const allProjects = locale !== "tr"
    ? projects.map((p) => ({ ...p, ...(PROJECT_EN[p.id] ?? {}) }))
    : projects;

  const filtered = filter === "Tümü"
    ? allProjects
    : allProjects.filter((p) => p.category === filter);

  return (
    <section
      ref={ref}
      id="projects"
      className="relative py-24 overflow-hidden border-b border-zinc-200 dark:border-white/5"
    >
      {/* ── Background ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden>
        <div className="absolute top-1/3 -right-32 w-[500px] h-[500px] rounded-full bg-violet-600/[0.05] blur-3xl" />
        <div className="absolute bottom-1/3 -left-32 w-[400px] h-[400px] rounded-full bg-blue-600/[0.04] blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.022]"
          style={{
            backgroundImage: "radial-gradient(circle, #60a5fa 1px, transparent 1px)",
            backgroundSize:  "30px 30px",
          }}
        />
        <Meteors number={14} symmetric />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8">

        {/* ── Header ── */}
        <div
          className="text-center space-y-5 mb-14"
          style={{
            opacity:    visible ? 1 : 0,
            transform:  visible ? "none" : "translateY(28px)",
            transition: "opacity 0.6s ease, transform 0.6s ease",
          }}
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-violet-500/20 bg-violet-500/10">
            <Layers className="w-3.5 h-3.5 text-violet-400" />
            <span className="text-xs font-semibold text-violet-400 tracking-[0.18em] uppercase">
              {dict.projects.badge}
            </span>
          </div>

          <h2 className="text-4xl sm:text-[2.75rem] font-bold leading-[1.15] tracking-tight">
            <span className="text-zinc-900 dark:text-white">{dict.projects.titleTop}</span>
            <br />
            <AnimatedGradientText className="text-4xl sm:text-[2.75rem] font-bold">
              {dict.projects.titleGradient}
            </AnimatedGradientText>
          </h2>

          <p className="text-zinc-400 max-w-xl mx-auto leading-relaxed">
            {dict.projects.description}
          </p>
        </div>

        {/* ── Filter tabs ── */}
        <div
          className="flex justify-center mb-10"
          style={{
            opacity:    visible ? 1 : 0,
            transform:  visible ? "none" : "translateY(20px)",
            transition: "opacity 0.6s ease 0.1s, transform 0.6s ease 0.1s",
          }}
        >
          <div className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-slate-100 p-1 dark:border-white/[0.07] dark:bg-white/[0.03]">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={cn(
                  "relative rounded-lg px-5 py-2 text-sm font-medium transition-all duration-200",
                  filter === cat
                    ? "text-zinc-900 dark:text-white"
                    : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-500 dark:hover:text-zinc-300",
                )}
              >
                {filter === cat && (
                  <span className="absolute inset-0 rounded-lg border border-zinc-300 bg-white dark:border-white/10 dark:bg-white/[0.08]" />
                )}
                <span className="relative">
                  {locale !== "tr" ? (cat === "Tümü" ? "All" : cat) : cat}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Cards grid ── */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {filtered.map((project, i) => (
            <div
              key={project.id}
              className="h-full min-h-0"
              style={{
                opacity:    visible ? 1 : 0,
                transform:  visible ? "none" : "translateY(36px)",
                transition: `opacity 0.55s ease ${0.15 + i * 0.08}s, transform 0.55s ease ${0.15 + i * 0.08}s`,
              }}
            >
              <ProjectCard project={project} index={i} locale={locale === "tr" ? "tr" : "en"} />
            </div>
          ))}
        </div>

        {/* ── Bottom CTA ── */}
        <div
          className="flex justify-center mt-12"
          style={{
            opacity:    visible ? 1 : 0,
            transition: "opacity 0.6s ease 0.5s",
          }}
        >
          <div className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-500">
            <Sparkles className="h-4 w-4 text-violet-500 dark:text-violet-400" />
            <span>
              {dict.projects.moreOnGithub}{" "}
              <a
                href="https://github.com/fatihemreyuce"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-violet-600 underline decoration-violet-200 underline-offset-4 transition-all duration-200 hover:text-violet-800 hover:decoration-violet-400 dark:text-zinc-300 dark:decoration-white/20 dark:hover:text-white dark:hover:decoration-white/60"
              >
                {locale !== "tr" ? "on GitHub" : "GitHub'da"}
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </span>
          </div>
        </div>

      </div>
    </section>
  );
}
