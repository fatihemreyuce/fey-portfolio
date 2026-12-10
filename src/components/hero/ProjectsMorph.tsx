"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useI18n } from "@/components/I18nProvider";
import { AnimatedTitle } from "@/components/hero/HeroSection";
import { PROJECT_EN } from "@/components/ProjectsSection";
import { projectDesc } from "@/data/project-translations";
import { projects } from "@/data/projects";
import { withLocale } from "@/i18n/withLocale";

const DOT = 9; // başlangıç noktasının yarıçapı (px)

/**
 * Hero'daki ağın devamı: sayfa kaydırıldıkça her proje düğümü kendi yerinden
 * kopup büyüyerek bu ızgaradaki karta dönüşür. Küçük ekranda ve
 * azaltılmış harekette düz bir ızgaradır.
 */
export function ProjectsMorph() {
  const { locale, dict } = useI18n();
  const gridRef = useRef<HTMLUListElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  // başlık ekrana girince hero'daki yazı animasyonu oynar; yukarı dönünce sıfırlanır
  useEffect(() => {
    const head = headRef.current;
    if (!head) return;
    const io = new IntersectionObserver(
      ([e]) => setShown(e.isIntersecting || e.boundingClientRect.top < 0),
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(head);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const media = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    const slots = Array.from(grid.children) as HTMLElement[];
    let raf = 0;

    const reset = () => {
      for (const slot of slots) {
        const card = slot.firstElementChild as HTMLElement;
        card.style.cssText = "";
        (card.lastElementChild as HTMLElement).style.opacity = "0";
      }
      const graph = document.querySelector<HTMLElement>("#hero [data-graph]");
      if (graph) graph.style.opacity = "";
    };

    const update = () => {
      raf = 0;
      if (!media.matches) return reset();
      const graph = document.querySelector<HTMLElement>("#hero [data-graph]");
      // ızgara ekrana yerleştiğinde dönüşüm tamamlanmış olur
      const end = Math.max(1, grid.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.22);
      const progress = Math.min(1, window.scrollY / end);
      if (graph) graph.style.opacity = String(Math.max(0, 1 - progress * 1.6));

      slots.forEach((slot, i) => {
        const card = slot.firstElementChild as HTMLElement;
        const dot = card.lastElementChild as HTMLElement;
        const local = Math.min(1, Math.max(0, (progress - i * 0.025) / (1 - slots.length * 0.025)));
        const e = local * local * (3 - 2 * local);
        if (e >= 1) {
          card.style.cssText = "";
          dot.style.opacity = "0";
          return;
        }
        const box = slot.getBoundingClientRect();
        const label = document.querySelector<HTMLElement>(`#hero [data-node="${slot.dataset.id}"]`);
        const from = label?.getBoundingClientRect();
        // etiket düğümün 14px sağında durur
        const dx = from ? from.left - 14 - (box.left + box.width / 2) : 0;
        const dy = from ? from.top + from.height / 2 - (box.top + box.height / 2) : -200;
        const ix = Math.max(0, box.width / 2 - DOT) * (1 - e);
        const iy = Math.max(0, box.height / 2 - DOT) * (1 - e);
        card.style.transform = `translate3d(${dx * (1 - e)}px, ${dy * (1 - e)}px, 0)`;
        card.style.clipPath = `inset(${iy}px ${ix}px round ${(1 - e) * 400}px)`;
        card.style.opacity = String(Math.min(1, progress * 8));
        card.style.pointerEvents = e > 0.9 ? "" : "none";
        dot.style.opacity = String(Math.max(0, 1 - e * 1.5));
      });
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    media.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      media.removeEventListener("change", schedule);
      reset();
    };
  }, []);

  return (
    <section id="projects" className="relative scroll-mt-16 border-b border-foreground/10 py-20">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div ref={headRef} className={`flex items-end justify-between gap-6 ${shown ? "" : "reveal-wait"}`}>
          <h2 aria-label={dict.header.projects} className="text-4xl font-semibold tracking-tight sm:text-5xl">
            <AnimatedTitle text={dict.header.projects} />
          </h2>
          <Link
            href={withLocale("/projects", locale)}
            className="hero-rise group inline-flex items-center gap-2 text-sm font-medium text-foreground"
            style={{ "--d": "500ms" } as CSSProperties}
          >
            {dict.header.allProjects}
            <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <ul ref={gridRef} className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {projects.map((p) => {
            const desc = projectDesc[locale]?.[p.id] ?? (locale !== "tr" ? PROJECT_EN[p.id]?.shortDesc : undefined) ?? p.shortDesc;
            const title = (locale !== "tr" ? PROJECT_EN[p.id]?.title : undefined) ?? p.title;
            return (
              <li key={p.id} data-id={p.id}>
                <Link
                  href={withLocale(`/projects/${p.id}`, locale)}
                  className="group relative z-10 flex h-full flex-col border border-foreground/15 bg-background transition-colors hover:border-foreground/50"
                >
                  <div className="relative aspect-[16/10] overflow-hidden border-b border-foreground/10">
                    {p.preview ? (
                      <Image
                        src={p.preview.src}
                        alt={p.preview.alt}
                        fill
                        sizes="(min-width: 1024px) 270px, (min-width: 640px) 50vw, 100vw"
                        className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center" style={{ background: `${p.accent.from}1f` }}>
                        <p.icon aria-hidden className="size-8" style={{ color: p.accent.from }} />
                      </div>
                    )}
                    {p.preview?.mockup && (
                      <span className="absolute bottom-2 right-2 bg-background/80 px-2 py-0.5 text-[10px] text-foreground/60">
                        {dict.header.designPreview}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-sm font-semibold">{title}</h3>
                      <span className="text-xs tabular-nums text-foreground/40">{p.year}</span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-foreground/60">{desc}</p>
                    <p className="mt-auto truncate pt-3 text-[11px] text-foreground/40">
                      {p.techs.slice(0, 3).map((t) => t.name).join(" · ")}
                    </p>
                  </div>
                  {/* dönüşümün başındaki renkli nokta */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 opacity-0"
                    style={{ background: p.accent.from }}
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
