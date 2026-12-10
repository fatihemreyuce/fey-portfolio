"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Github, Instagram, Linkedin } from "@/components/icons/social";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { AnimatedTitle } from "@/components/hero/HeroSection";
import { useI18n } from "@/components/I18nProvider";
import { PROJECT_EN } from "@/components/ProjectsSection";
import { projects } from "@/data/projects";
import { story } from "@/data/story";
import { withLocale } from "@/i18n/withLocale";

const socials = [
  { label: "GitHub", href: "https://github.com/fatihemreyuce", icon: Github },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/fatih-emre-y%C3%BCce-3b0538355/", icon: Linkedin },
  { label: "Instagram", href: "https://www.instagram.com/fatih.yc8/", icon: Instagram },
];

export default function AboutPage() {
  const { locale } = useI18n();
  const c = story[locale];
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);

  // ekranın ortasından geçen bölüm, soldaki yılı ve rengi belirler
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    for (const el of refs.current) if (el) io.observe(el);
    return () => io.disconnect();
  }, []);

  const current = c.chapters[active];
  const goTo = (i: number) => {
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    refs.current[i]?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "center" });
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="relative mx-auto w-full max-w-6xl flex-1 px-5 pb-24 pt-12 sm:px-8">
        <div className="max-w-3xl">
          <h1 aria-label={c.title} className="text-5xl font-semibold tracking-tight sm:text-6xl">
            <AnimatedTitle key={locale} text={c.title} />
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-foreground/65">{c.intro}</p>
          <ul className="mt-6 flex flex-wrap gap-3">
            {socials.map(({ label, href, icon: Icon }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-foreground/20 px-4 py-2 text-sm font-medium transition-colors hover:border-foreground/60">
                  <Icon className="size-4" />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-16 lg:grid lg:grid-cols-12 lg:gap-12">
          {/* yapışkan yıl göstergesi */}
          <aside className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-28 pt-10">
              <p
                aria-hidden
                key={current.year}
                className="hero-rise text-[9rem] font-semibold leading-none tracking-tighter tabular-nums transition-colors"
                style={{ color: current.color }}
              >
                {current.year}
              </p>
              <ol className="mt-10 space-y-1">
                {c.chapters.map((ch, i) => (
                  <li key={ch.year}>
                    <button type="button" onClick={() => goTo(i)} aria-current={i === active ? "step" : undefined} className="group flex w-full items-center gap-4 py-2 text-left">
                      <span aria-hidden className="h-1 rounded-full transition-all duration-500" style={{ width: i === active ? 48 : 20, background: i <= active ? ch.color : "color-mix(in srgb, currentColor 20%, transparent)" }} />
                      <span className={`text-sm font-medium tabular-nums transition-colors ${i === active ? "text-foreground" : "text-foreground/45 group-hover:text-foreground/80"}`}>
                        {ch.year} · {ch.short}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </aside>

          <div className="lg:col-span-7">
            {c.chapters.map((ch, i) => (
              <section
                key={ch.year}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                data-index={i}
                className={`flex flex-col justify-center border-t border-foreground/10 py-14 transition-opacity duration-500 lg:min-h-[65vh] lg:border-t-0 lg:py-10 ${i === active ? "" : "lg:opacity-35"}`}
              >
                <p className="text-5xl font-semibold tracking-tighter tabular-nums lg:hidden" style={{ color: ch.color }}>
                  {ch.year}
                </p>
                <p className="mt-3 flex items-center gap-3 text-sm text-foreground/55 lg:mt-0">
                  <span aria-hidden className="h-6 w-1 rounded-full" style={{ background: ch.color }} />
                  {ch.place}
                </p>
                <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{ch.title}</h2>
                {ch.text.map((t) => (
                  <p key={t} className="mt-4 text-lg leading-relaxed text-foreground/70">
                    {t}
                  </p>
                ))}
                <ul className="mt-6 flex flex-wrap gap-2">
                  {ch.tags.map((tag) => (
                    <li key={tag} className="rounded-md border px-2.5 py-1 text-xs font-medium text-foreground/75" style={{ borderColor: `${ch.color}55`, background: `${ch.color}12` }}>
                      {tag}
                    </li>
                  ))}
                </ul>
                {ch.showProjects && (
                  <ul className="mt-8 grid gap-x-8 sm:grid-cols-2">
                    {projects.map((p) => (
                      <li key={p.id} className="border-b border-foreground/10">
                        <Link href={withLocale(`/projects/${p.id}`, locale)} className="group flex items-center gap-3 py-3 text-sm font-medium">
                          <span aria-hidden className="size-2 rounded-full" style={{ background: p.accent.from }} />
                          <span className="flex-1">{(locale !== "tr" ? PROJECT_EN[p.id]?.title : undefined) ?? p.title}</span>
                          <ArrowUpRight className="size-4 text-foreground/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </div>

        <section className="mt-16 border-t border-foreground/10 pt-16">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{c.howTitle}</h2>
          <ul className="mt-10 grid gap-8 md:grid-cols-3">
            {c.how.map((item) => (
              <li key={item.title} className="border-t-4 pt-5" style={{ borderColor: item.color }}>
                <h3 className="text-xl font-semibold">{item.title}</h3>
                <p className="mt-3 leading-relaxed text-foreground/65">{item.text}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </div>
  );
}
