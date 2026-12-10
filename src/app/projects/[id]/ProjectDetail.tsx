"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Lock } from "lucide-react";
import { Github } from "@/components/icons/social";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { AnimatedTitle } from "@/components/hero/HeroSection";
import { useI18n } from "@/components/I18nProvider";
import { PROJECT_EN } from "@/components/ProjectsSection";
import { projectDetail, statusColor, statusLabel } from "@/data/project-details";
import { projectDesc } from "@/data/project-translations";
import { getProjectById, projects, type Project } from "@/data/projects";
import type { Locale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
import { withLocale } from "@/i18n/withLocale";

const copy = {
  tr: { back: "Tüm projeler", about: "Proje hakkında", features: "Özellikler", tech: "Teknolojiler", platform: "Platform", status: "Durum", year: "Yıl", access: "Erişim", open: "Açık kaynak", private: "Özel depo", live: "Canlı siteyi aç", code: "Kaynak kodu", mockup: "Tasarım taslağı", prev: "Önceki proje", next: "Sonraki proje" },
  en: { back: "All projects", about: "About the project", features: "Features", tech: "Technologies", platform: "Platform", status: "Status", year: "Year", access: "Access", open: "Open source", private: "Private repository", live: "Open live site", code: "Source code", mockup: "Design mockup", prev: "Previous project", next: "Next project" },
  de: { back: "Alle Projekte", about: "Über das Projekt", features: "Funktionen", tech: "Technologien", platform: "Plattform", status: "Status", year: "Jahr", access: "Zugang", open: "Open Source", private: "Privates Repository", live: "Live-Seite öffnen", code: "Quellcode", mockup: "Designentwurf", prev: "Vorheriges Projekt", next: "Nächstes Projekt" },
  ja: { back: "すべてのプロジェクト", about: "プロジェクト概要", features: "主な機能", tech: "使用技術", platform: "プラットフォーム", status: "状況", year: "年", access: "公開範囲", open: "オープンソース", private: "非公開リポジトリ", live: "公開サイトを開く", code: "ソースコード", mockup: "デザイン案", prev: "前のプロジェクト", next: "次のプロジェクト" },
};

const titleOf = (p: Project, locale: Locale) => (locale !== "tr" ? PROJECT_EN[p.id]?.title : undefined) ?? p.title;

const pill = "inline-flex items-center gap-2 rounded-full border border-foreground/20 px-5 py-2.5 text-sm font-semibold transition-colors hover:border-foreground/60";

export function ProjectDetail({ id }: { id: string }) {
  const { locale } = useI18n();
  const project = getProjectById(id)!;
  const c = copy[locale];
  const { from, to } = project.accent;

  const index = projects.findIndex((p) => p.id === id);
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];

  const title = titleOf(project, locale);
  const desc = projectDesc[locale]?.[id] ?? (locale !== "tr" ? PROJECT_EN[id]?.shortDesc : undefined) ?? project.shortDesc;
  const detail = projectDetail[id]?.[locale] ?? project;
  const liveLinks = project.liveUrls ?? (project.liveUrl ? [project.liveUrl] : []);
  const githubUrl = project.visibility === "public" ? project.githubUrl : undefined;

  const facts = [
    [c.platform, dictionaries[locale].hero.platforms[project.platform]],
    [c.status, statusLabel[locale][project.status]],
    ...(project.year ? [[c.year, String(project.year)]] : []),
    [c.access, project.visibility === "private" ? c.private : c.open],
  ];

  const heading = (text: string) => (
    <h2 className="flex items-center gap-3 text-2xl font-semibold tracking-tight">
      <span aria-hidden className="h-6 w-1 rounded-full" style={{ background: from }} />
      {text}
    </h2>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 overflow-x-clip px-5 pb-24 pt-8 sm:px-8">
        <Link href={withLocale("/projects", locale)} className="group inline-flex items-center gap-2 text-sm font-medium text-foreground/60 transition-colors hover:text-foreground">
          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" aria-hidden />
          {c.back}
        </Link>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h1 aria-label={title} className="text-5xl font-semibold tracking-tight sm:text-6xl">
              <AnimatedTitle key={locale} text={title} />
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-foreground/65">{desc}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {liveLinks.map((url, i) => (
              <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-85">
                {c.live}
                {liveLinks.length > 1 && ` ${i + 1}`}
                <ArrowUpRight className="size-4" aria-hidden />
              </a>
            ))}
            {githubUrl && (
              <a href={githubUrl} target="_blank" rel="noopener noreferrer" className={pill}>
                <Github className="size-4" />
                {c.code}
              </a>
            )}
            {project.visibility === "private" && (
              <span className="inline-flex items-center gap-1.5 text-sm text-foreground/50">
                <Lock className="size-4" aria-hidden />
                {c.private}
              </span>
            )}
          </div>
        </div>

        {/* büyük görsel */}
        <figure className="relative mt-10">
          <span aria-hidden className="absolute -inset-4 -z-10 rounded-[2rem] blur-2xl" style={{ background: `${from}26` }} />
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border" style={{ borderColor: `${from}40` }}>
            {project.preview ? (
              <Image src={project.preview.src} alt={locale === "tr" ? project.preview.alt : title} fill loading="eager" sizes="(min-width: 1152px) 1088px, 100vw" className="object-cover object-top" />
            ) : (
              <div className="grid size-full place-items-center" style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}>
                <project.icon className="size-24 !text-white" strokeWidth={1.25} aria-hidden />
              </div>
            )}
          </div>
          {project.preview?.mockup && <figcaption className="mt-3 text-sm text-foreground/50">{c.mockup}</figcaption>}
        </figure>

        <div className="mt-16 grid gap-12 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <dl className="divide-y divide-foreground/10 border-y border-foreground/10 text-sm">
                {facts.map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-foreground/50">{label}</dt>
                    <dd className="flex items-center gap-2 text-right font-medium">
                      {label === c.status && <span aria-hidden className="size-2 rounded-full" style={{ background: statusColor[project.status] }} />}
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <h2 className="mt-8 text-sm text-foreground/50">{c.tech}</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {project.techs.map((t) => (
                  <li key={t.name} className="rounded-md border px-2.5 py-1 text-xs font-medium text-foreground/75" style={{ borderColor: `${from}40`, background: `${from}0d` }}>
                    {t.name}
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <div className="space-y-14 lg:col-span-8">
            <section>
              {heading(c.about)}
              <p className="mt-5 text-lg leading-loose text-foreground/70">{detail.longDesc}</p>
            </section>
            <section>
              {heading(c.features)}
              <ul className="mt-5 grid gap-x-8 sm:grid-cols-2">
                {detail.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 border-b border-foreground/10 py-4">
                    <Check className="mt-0.5 size-4 shrink-0" style={{ color: from }} aria-hidden />
                    <span className="leading-snug text-foreground/75">{f}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        <nav className="mt-24 grid gap-4 sm:grid-cols-2">
          {[
            { p: prev, label: c.prev, isNext: false },
            { p: next, label: c.next, isNext: true },
          ].map(({ p, label, isNext }) => (
            <Link
              key={label}
              href={withLocale(`/projects/${p.id}`, locale)}
              className={`group rounded-2xl border border-foreground/10 p-6 transition-colors hover:border-foreground/40 ${isNext ? "sm:text-right" : ""}`}
            >
              <span className={`flex items-center gap-2 text-sm text-foreground/50 ${isNext ? "sm:justify-end" : ""}`}>
                {!isNext && <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" aria-hidden />}
                {label}
                {isNext && <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />}
              </span>
              <span className="mt-2 block text-2xl font-semibold tracking-tight">{titleOf(p, locale)}</span>
              <span aria-hidden className={`mt-4 block h-1 w-10 rounded-full ${isNext ? "sm:ml-auto" : ""}`} style={{ background: p.accent.from }} />
            </Link>
          ))}
        </nav>
      </main>
      <Footer />
    </div>
  );
}
