"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import dynamic from "next/dynamic";
import { AnimatedTitle } from "@/components/hero/HeroSection";
import { useI18n } from "@/components/I18nProvider";
import { journey } from "@/data/journey";
import type { Locale } from "@/i18n/config";

const GitScene = dynamic(() => import("./GitScene"), { ssr: false });

const QUERY = "(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)";
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(QUERY);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

const copy = {
  tr: { title: "Deneyim ve Eğitim", graduation: "Mezuniyet 2028", jump: "Bu döneme git" },
  de: { title: "Erfahrung und Ausbildung", graduation: "Abschluss 2028", jump: "Zu diesem Zeitraum" },
  ja: { title: "経歴と学歴", graduation: "2028年卒業予定", jump: "この時期へ移動" },
  en: { title: "Experience and Education", graduation: "Graduation 2028", jump: "Jump to this period" },
};

const now = new Date();
const nowYear = now.getFullYear() + now.getMonth() / 12;

function Commit({ id, locale }: { id: string; locale: Locale }) {
  const item = journey.find((j) => j.id === id)!;
  const t = item[locale];
  return (
    <>
      <p className="font-mono text-xs" style={{ color: item.color }}>
        {t.commit}
      </p>
      <h3 className="mt-2 text-xl font-semibold tracking-tight">{t.title}</h3>
      <p className="mt-1 text-sm text-foreground/60">{t.organization}</p>
      <p className="text-sm tabular-nums text-foreground/45">{t.period}</p>
      <p className="mt-3 text-sm leading-relaxed text-foreground/70">{t.description}</p>
      <p className="mt-3 text-xs text-foreground/45">{t.tags.join(" · ")}</p>
    </>
  );
}

/**
 * Deneyim ve eğitim, bir git geçmişi olarak. Geniş ekranda bölüm sabitlenir ve
 * kaydırma kamerayı commit'ler arasında yürütür; diğer durumlarda düz bir listedir.
 */
export function JourneySection() {
  const { locale } = useI18n();
  const c = copy[locale];
  const wide = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
  const [unsupported, setUnsupported] = useState(false);
  const handleUnsupported = useCallback(() => setUnsupported(true), []);
  const immersive = wide && !unsupported;

  const trackRef = useRef<HTMLDivElement>(null);
  const stepRef = useRef(0);
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(false);
  const steps = journey.length; // son adım genel görünüm

  useEffect(() => {
    if (!immersive) return;
    const onScroll = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const range = rect.height - (window.innerHeight - 64);
      const progress = Math.min(1, Math.max(0, (64 - rect.top) / range));
      stepRef.current = progress * steps;
      setActive(Math.min(journey.length - 1, Math.round(stepRef.current)));
      setShown(rect.top < window.innerHeight * 0.6);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [immersive, steps]);

  const jump = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const range = rect.height - (window.innerHeight - 64);
    window.scrollTo({ top: window.scrollY + rect.top - 64 + (i / steps) * range, behavior: "smooth" });
  };

  return (
    <section id="experience" className="relative scroll-mt-16 border-b border-foreground/10">
      {immersive ? (
        <div ref={trackRef} style={{ height: `${(steps + 1) * 80}svh` }}>
          <div className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden">
            <GitScene stepRef={stepRef} nowYear={nowYear} graduationLabel={c.graduation} onUnsupported={handleUnsupported} />
            <div className={`pointer-events-none relative mx-auto flex h-full w-full max-w-6xl flex-col justify-between px-8 py-10 ${shown ? "" : "reveal-wait"}`}>
              <h2 aria-label={c.title} className="text-4xl font-semibold tracking-tight">
                <span className="pointer-events-auto">
                  <AnimatedTitle text={c.title} />
                </span>
              </h2>
              <div className="flex items-end justify-between gap-8">
                <div className="grid w-full max-w-md">
                  {journey.map((item, i) => (
                    <article
                      key={item.id}
                      aria-hidden={active !== i}
                      className={`border-l-2 bg-background/85 py-1 pl-5 backdrop-blur-sm transition-[opacity,translate] duration-500 [grid-area:1/1] ${
                        active === i ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
                      }`}
                      style={{ borderColor: item.color }}
                    >
                      <Commit id={item.id} locale={locale} />
                    </article>
                  ))}
                </div>
                <div className="pointer-events-auto flex gap-1">
                  {journey.map((item, i) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => jump(i)}
                      aria-label={`${c.jump}: ${item[locale].title}`}
                      aria-current={active === i}
                      className="group p-2"
                    >
                      <span
                        className={`block h-1.5 rounded-full transition-all ${active === i ? "w-8" : "w-4 opacity-35 group-hover:opacity-80"}`}
                        style={{ background: item.color } as CSSProperties}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mx-auto w-full max-w-2xl px-5 py-20 sm:px-8">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{c.title}</h2>
          {/* en yeni üstte, git log gibi */}
          <ol className="mt-10 border-l border-foreground/20">
            {[...journey].reverse().map((item) => (
              <li key={item.id} className="relative pb-10 pl-7 last:pb-0">
                <span
                  aria-hidden
                  className="absolute -left-[6px] top-1 size-[11px] rounded-full ring-4 ring-background"
                  style={{ background: item.color }}
                />
                <Commit id={item.id} locale={locale} />
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
