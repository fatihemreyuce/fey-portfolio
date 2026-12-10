"use client";

import {
  Fragment,
  useCallback,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { ArrowDown, ArrowRight, Globe, Monitor, Smartphone } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useI18n } from "@/components/I18nProvider";
import { PROJECT_EN } from "@/components/ProjectsSection";
import { projects } from "@/data/projects";
import { projectDesc } from "@/data/project-translations";
import { withLocale } from "@/i18n/withLocale";

const StackGraph = dynamic(() => import("./StackGraph"), {
  ssr: false,
  loading: () => <div className="absolute inset-0" aria-hidden />,
});

const charColors = [
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#f97316",
  "#10b981",
  "#0ea5e9",
];

/** Japonca boşluk kullanmaz: kelimelere ayır, noktalama öncekine yapışsın ki satır başına düşmesin. */
function splitWords(text: string): { words: string[]; space: string } {
  if (!/[\u3040-\u30ff\u4e00-\u9fff]/.test(text)) return { words: text.split(" "), space: " " };
  const words: string[] = [];
  for (const part of new Intl.Segmenter("ja", { granularity: "word" }).segment(text)) {
    if (!part.isWordLike && words.length) words[words.length - 1] += part.segment;
    else words.push(part.segment);
  }
  return { words, space: "" };
}

/** Başlık: kelimeler yukarı süzülerek gelir; imleç harflerin üstünden geçince harfler zıplar ve renklenir. */
export function AnimatedTitle({ text }: { text: string }) {
  let n = 0;
  const { words, space } = splitWords(text);
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span
            className="hero-rise inline-block whitespace-nowrap"
            style={{ "--d": `${180 + i * 90}ms` } as CSSProperties}
            aria-hidden
          >
            {Array.from(w).map((c, j) => (
              <span
                key={j}
                className="hero-char"
                style={
                  {
                    "--c": charColors[n++ % charColors.length],
                  } as CSSProperties
                }
              >
                {c}
              </span>
            ))}
          </span>
          {space}
        </Fragment>
      ))}
    </>
  );
}

/** CTA: imleci hafifçe takip eder, üstünde renkli ışık gezer, ok kayar, aralıklarla parlama geçer. */
function CtaButton({ href, children }: { href: string; children: ReactNode }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const move = (e: MouseEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    el.style.transform = `translate(${(x / r.width - 0.5) * 12}px, ${(y / r.height - 0.5) * 8}px)`;
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = "";
  };
  return (
    <Link
      ref={ref}
      href={href}
      onMouseMove={move}
      onMouseLeave={leave}
      className="hero-cta"
    >
      <span className="hero-cta-fill" aria-hidden />
      <span className="hero-cta-label">{children}</span>
      <span className="hero-cta-circle" aria-hidden>
        <ArrowRight className="size-[18px]" strokeWidth={2} />
      </span>
    </Link>
  );
}

const platformKeys = ["web", "mobile", "desktop"] as const;
type Platform = (typeof platformKeys)[number];
const platformIcons = { web: Globe, mobile: Smartphone, desktop: Monitor };

export function HeroSection() {
  const { locale, dict } = useI18n();
  const router = useRouter();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [lastId, setLastId] = useState(projects[0].id);
  const handleActive = useCallback((id: string | null) => {
    setActiveId(id);
    if (id && !id.startsWith("tech:")) setLastId(id);
  }, []);
  const [unsupported, setUnsupported] = useState(false);
  const handleUnsupported = useCallback(() => setUnsupported(true), []);
  const active = projects.find((p) => p.id === lastId) ?? projects[0];
  const h = dict.hero;
  // platform filtresi: üstüne gelince önizler, tıklayınca sabitlenir
  const [hoverPlatform, setHoverPlatform] = useState<Platform | null>(null);
  const [pinnedPlatform, setPinnedPlatform] = useState<Platform | null>(null);
  const platform = hoverPlatform ?? pinnedPlatform;
  const platformProjects = platform ? projects.filter((p) => p.platform === platform) : [];
  const techName = activeId?.startsWith("tech:") ? activeId.slice(5) : null;
  const usedIn = techName ? projects.filter((p) => p.techs.some((t) => t.name.toLowerCase() === techName)) : [];
  const techLabel = usedIn[0]?.techs.find((t) => t.name.toLowerCase() === techName)?.name;
  const showCard = activeId !== null && !techName;
  const graphActive = activeId ?? (platform ? `platform:${platform}` : null);

  return (
    <section id="hero" className="relative">
      <div className="mx-auto grid min-h-[calc(100svh-4rem)] w-full max-w-6xl content-center items-center lg:content-start lg:items-start gap-8 px-5 py-6 sm:px-8 lg:pt-14 lg:pb-6 lg:grid-cols-[6fr_6fr] lg:gap-6">
        <div>
          <p
            className="hero-rise text-sm text-foreground/50"
            style={{ "--d": "0ms" } as CSSProperties}
          >
            {h.eyebrow}
          </p>
          <h1
            aria-label={h.title}
            className="mt-5 text-balance text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-[clamp(3rem,min(5vw,8svh),4.25rem)]"
          >
            <AnimatedTitle text={h.title} />
          </h1>
          <p
            className="hero-rise mt-6 max-w-md text-pretty text-base leading-relaxed lg:max-w-lg lg:text-lg text-foreground/60"
            style={{ "--d": "800ms" } as CSSProperties}
          >
            {h.body}
          </p>
          <div
            role="group"
            aria-label={h.platformLabel}
            className="hero-rise mt-8 flex flex-wrap gap-2"
            style={{ "--d": "890ms" } as CSSProperties}
          >
            {platformKeys.map((key) => {
              const Icon = platformIcons[key];
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={pinnedPlatform === key}
                  onClick={() => {
                    setPinnedPlatform((v) => (v === key ? null : key));
                    setHoverPlatform(null);
                  }}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setHoverPlatform(key)}
                  onPointerLeave={() => setHoverPlatform(null)}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                    platform === key
                      ? "border-foreground bg-foreground text-background"
                      : "border-foreground/20 text-foreground/70 hover:text-foreground"
                  }`}
                >
                  <Icon aria-hidden className="size-4" />
                  {h.platforms[key]}
                </button>
              );
            })}
          </div>
          <div
            className="hero-rise mt-10 flex flex-wrap items-center gap-x-8 gap-y-4"
            style={{ "--d": "980ms" } as CSSProperties}
          >
            <CtaButton href={withLocale("/projects", locale)}>
              {h.projectsCta}
            </CtaButton>
            <Link
              href={withLocale("/#contact", locale)}
              className="text-sm text-foreground underline decoration-foreground/30 underline-offset-[6px] transition-colors hover:decoration-foreground"
            >
              {h.contactCta}
            </Link>
          </div>
        </div>

        <div className="relative lg:h-[clamp(34rem,calc(100svh-10rem),48rem)]">
          {unsupported ? (
            <ul
              aria-label={h.listLabel}
              className="flex flex-col lg:h-full justify-center divide-y divide-foreground/10 border-y border-foreground/10"
            >
              {projects.slice(0, 6).map((p) => (
                <li key={p.id}>
                  <Link
                    href={withLocale(`/projects/${p.id}`, locale)}
                    className="flex items-baseline justify-between gap-4 py-3 text-sm transition-colors hover:text-foreground/60"
                  >
                    <span className="font-medium">{p.title}</span>
                    <span className="truncate text-xs text-foreground/40">
                      {p.techs
                        .slice(0, 4)
                        .map((t) => t.name)
                        .join(" · ")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <>
              <div data-graph className="relative h-[22rem] sm:h-[30rem] lg:h-full">
                <StackGraph
                  activeId={graphActive}
                  onActive={handleActive}
                  onSelect={(id) =>
                    router.push(withLocale(`/projects/${id}`, locale))
                  }
                  onUnsupported={handleUnsupported}
                />
                <p className="pointer-events-none absolute bottom-1 left-0 text-xs text-foreground/40">
                  {techLabel ? (
                    <span className="text-foreground">
                      {techLabel}: {usedIn.map((p) => p.title).join(", ")}
                    </span>
                  ) : platform && !activeId ? (
                    <span className="text-foreground">
                      {h.platforms[platform]}: {platformProjects.map((p) => p.title).join(", ")}
                    </span>
                  ) : (
                    h.hint
                  )}
                </p>
              </div>
              <div
                aria-live="polite"
                className={`pointer-events-none mt-4 w-full max-w-[15.5rem] transition-opacity duration-200 ${showCard ? "opacity-100" : "opacity-0"} border lg:absolute lg:bottom-0 lg:right-0 lg:mt-0 border-foreground/10 bg-background/90 p-3 backdrop-blur-sm`}
              >
                {active.preview ? (
                  <div className="relative aspect-[16/10] w-full overflow-hidden border border-foreground/10">
                    <Image
                      src={active.preview.src}
                      alt=""
                      fill
                      sizes="248px"
                      className="object-cover object-top"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[16/10] w-full items-end border border-dashed border-foreground/15 p-3">
                    <span className="text-lg font-medium tracking-tight text-foreground/80">
                      {active.title}
                    </span>
                  </div>
                )}
                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <span className="text-sm font-medium">{active.title}</span>
                  <span className="text-xs tabular-nums text-foreground/35">
                    {active.year}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-foreground/55">
                  {projectDesc[locale]?.[active.id] ?? (locale !== "tr" ? PROJECT_EN[active.id]?.shortDesc : undefined) ?? active.shortDesc}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-6 mx-auto hidden w-full max-w-6xl px-8 lg:block">
        <a
          href="#projects"
          className="pointer-events-auto inline-flex items-center gap-2 text-xs font-medium text-foreground/50 transition-colors hover:text-foreground"
        >
          <ArrowDown aria-hidden className="size-4 motion-safe:animate-bounce" />
          {dict.header.projects}
        </a>
      </div>
    </section>
  );
}
