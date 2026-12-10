"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Globe, Lock, Monitor, Smartphone } from "lucide-react";
import { Github } from "@/components/icons/social";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { AnimatedTitle } from "@/components/hero/HeroSection";
import { useI18n } from "@/components/I18nProvider";
import { PROJECT_EN } from "@/components/ProjectsSection";
import { statusColor, statusLabel } from "@/data/project-details";
import { projectDesc } from "@/data/project-translations";
import { projects, type Project } from "@/data/projects";
import type { Locale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
import { withLocale } from "@/i18n/withLocale";

const platforms = ["web", "mobile", "desktop"] as const;
const platformIcons = { web: Globe, mobile: Smartphone, desktop: Monitor };

const copy = {
  tr: {
    title: "Projeler",
    intro: "Web, mobil ve masaüstünde geliştirdiğim işler.",
    all: "Tümü",
    open: "Projeyi aç",
    live: "Canlı",
    private: "Özel depo",
    mockup: "Tasarım taslağı",
  },
  en: {
    title: "Projects",
    intro: "Work I have built for web, mobile and desktop.",
    all: "All",
    open: "Open project",
    live: "Live",
    private: "Private repository",
    mockup: "Design mockup",
  },
  de: {
    title: "Projekte",
    intro: "Meine Arbeiten für Web, Mobil und Desktop.",
    all: "Alle",
    open: "Projekt öffnen",
    live: "Live",
    private: "Privates Repository",
    mockup: "Designentwurf",
  },
  ja: {
    title: "プロジェクト",
    intro: "Web、モバイル、デスクトップで開発したものです。",
    all: "すべて",
    open: "詳しく見る",
    live: "公開サイト",
    private: "非公開リポジトリ",
    mockup: "デザイン案",
  },
};

const pill = "inline-flex items-center gap-2 rounded-full border border-foreground/20 px-4 py-2 text-sm font-medium transition-colors hover:border-foreground/60";

function ProjectRow({ project, index, locale }: { project: Project; index: number; locale: Locale }) {
  const c = copy[locale];
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setShown(true);
        io.disconnect();
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const title = (locale !== "tr" ? PROJECT_EN[project.id]?.title : undefined) ?? project.title;
  const desc = projectDesc[locale]?.[project.id] ?? (locale !== "tr" ? PROJECT_EN[project.id]?.shortDesc : undefined) ?? project.shortDesc;
  const href = withLocale(`/projects/${project.id}`, locale);
  const liveLinks = project.liveUrls ?? (project.liveUrl ? [project.liveUrl] : []);
  const PlatformIcon = platformIcons[project.platform];
  const flip = index % 2 === 1;
  const { from, to } = project.accent;

  return (
    <article ref={ref} className="grid items-center gap-6 lg:grid-cols-12 lg:gap-12">
      {/* görsel: perde gibi açılır, arkasında projenin rengi */}
      <Link href={href} tabIndex={-1} aria-hidden className={`group relative block lg:col-span-7 ${flip ? "lg:order-2" : ""}`}>
        <span className="absolute -inset-4 -z-10 rounded-[2rem] opacity-60 blur-2xl transition-opacity duration-500 group-hover:opacity-100" style={{ background: `${from}26` }} />
        <span
          className="relative block aspect-[16/10] overflow-hidden rounded-2xl border transition-[clip-path] duration-1000 ease-[cubic-bezier(.7,0,.2,1)] motion-reduce:transition-none"
          style={{ borderColor: `${from}40`, clipPath: shown ? "inset(0 0 0 0 round 1rem)" : flip ? "inset(0 0 0 100% round 1rem)" : "inset(0 100% 0 0 round 1rem)" }}
        >
          {project.preview ? (
            <Image
              src={project.preview.src}
              alt=""
              fill
              sizes="(min-width: 1024px) 640px, 100vw"
              loading={index === 0 ? "eager" : "lazy"}
              className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
            />
          ) : (
            // görseli olmayan projeler için renkli kapak
            <span className="grid size-full place-items-center" style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}>
              <project.icon className="size-20 !text-white" strokeWidth={1.25} />
            </span>
          )}
          {project.preview?.mockup && (
            <span className="absolute bottom-3 left-3 rounded-full bg-[#000000b3] px-3 py-1 text-xs font-medium text-[#ffffff]">{c.mockup}</span>
          )}
        </span>
      </Link>

      <div className="lg:col-span-5">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-foreground/55">
          <span className="font-mono tabular-nums" style={{ color: from }}>
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="flex items-center gap-1.5">
            <PlatformIcon className="size-4" aria-hidden />
            {dictionaries[locale].hero.platforms[project.platform]}
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="size-2 rounded-full" style={{ background: statusColor[project.status] }} />
            {statusLabel[locale][project.status]}
          </span>
          {project.year && <span className="tabular-nums">{project.year}</span>}
        </p>

        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          <Link href={href} className="underline-offset-8 hover:underline">
            {title}
          </Link>
        </h2>
        <p className="mt-3 leading-relaxed text-foreground/65">{desc}</p>

        <ul className="mt-5 flex flex-wrap gap-2">
          {project.techs.map((t) => (
            <li key={t.name} className="rounded-md border px-2.5 py-1 text-xs font-medium text-foreground/70" style={{ borderColor: `${from}40`, background: `${from}0d` }}>
              {t.name}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link href={href} className="group inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-85">
            {c.open}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
          {liveLinks.map((url, i) => (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer" className={pill}>
              {c.live}
              {liveLinks.length > 1 && ` ${i + 1}`}
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
          ))}
          {project.visibility === "public" && project.githubUrl ? (
            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className={pill}>
              <Github className="size-4" />
              GitHub
            </a>
          ) : (
            project.visibility === "private" && (
              <span className="inline-flex items-center gap-1.5 text-sm text-foreground/45">
                <Lock className="size-4" aria-hidden />
                {c.private}
              </span>
            )
          )}
        </div>
      </div>
    </article>
  );
}

export default function ProjectsPage() {
  const { locale } = useI18n();
  const c = copy[locale];
  const [filter, setFilter] = useState<Project["platform"] | null>(null);
  const filtered = filter ? projects.filter((p) => p.platform === filter) : projects;

  const filterButton = (value: Project["platform"] | null, label: string, count: number) => {
    const Icon = value ? platformIcons[value] : null;
    const on = filter === value;
    return (
      <button
        key={label}
        type="button"
        onClick={() => setFilter(value)}
        aria-pressed={on}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
          on ? "border-foreground bg-foreground text-background" : "border-foreground/20 text-foreground/70 hover:border-foreground/60"
        }`}
      >
        {Icon && <Icon className="size-4" aria-hidden />}
        {label}
        <span className="tabular-nums opacity-60">{count}</span>
      </button>
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 overflow-x-clip px-5 pb-24 pt-12 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 aria-label={c.title} className="text-5xl font-semibold tracking-tight sm:text-6xl">
              <AnimatedTitle key={locale} text={c.title} />
            </h1>
            <p className="mt-3 text-foreground/60">{c.intro}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {filterButton(null, c.all, projects.length)}
            {platforms.map((p) => filterButton(p, dictionaries[locale].hero.platforms[p], projects.filter((x) => x.platform === p).length))}
          </div>
        </div>

        <div className="mt-14 space-y-20 lg:space-y-28">
          {filtered.map((project, i) => (
            <ProjectRow key={`${filter}-${project.id}`} project={project} index={i} locale={locale} />
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
