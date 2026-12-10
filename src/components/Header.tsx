"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useI18n } from "@/components/I18nProvider";
import { projects } from "@/data/projects";
import { LocaleSwitch } from "@/components/LocaleSwitch";
import { PROJECT_EN } from "@/components/ProjectsSection";
import { projectDesc } from "@/data/project-translations";
import { withLocale } from "@/i18n/withLocale";

const plainLinks = [
  { key: "about", id: "about" },
  { key: "contact", id: "contact" },
] as const;

const menuProjects = projects.slice(0, 6);

export function Header() {
  const { locale, dict } = useI18n();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProjectsOpen, setIsProjectsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [hoveredId, setHoveredId] = useState(menuProjects[0].id);
  const projectsRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const openProjects = () => {
    clearTimeout(closeTimer.current);
    setIsProjectsOpen(true);
  };
  const closeProjectsSoon = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setIsProjectsOpen(false), 300);
  };

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 8);
      if (Math.abs(y - lastY) > 6) {
        setIsHidden(y > lastY && y > 160);
        if (y > lastY) setIsProjectsOpen(false);
        lastY = y;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        }
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    for (const id of ["projects", "about", "contact"]) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  // Dropdown: outside click + Escape
  useEffect(() => {
    if (!isProjectsOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!projectsRef.current?.contains(e.target as Node)) setIsProjectsOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsProjectsOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [isProjectsOpen]);

  // Mobile menu: lock scroll + Escape
  useEffect(() => {
    if (!isMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isMenuOpen]);

  const linkClass = (active: boolean) =>
    cn(
      "text-[15px] font-medium transition-colors hover:text-foreground",
      active ? "text-foreground" : "text-foreground/70",
    );

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 transition-[transform,background-color,border-color] duration-300",
          "border-b",
          "border-foreground/15 bg-background/85 backdrop-blur-md",
          isScrolled && "shadow-[0_8px_24px_-16px_rgba(0,0,0,0.35)]",
          isHidden && !isMenuOpen && !isProjectsOpen && "-translate-y-full",
        )}
      >
        <div className="relative mx-auto grid h-16 w-full max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-6 px-5 sm:px-8">
          <Link
            href={withLocale("/", locale)}
            onClick={() => setIsMenuOpen(false)}
            className="justify-self-start text-base font-semibold tracking-tight text-foreground"
          >
            Fatih Emre Yüce
          </Link>

          <nav aria-label="Main" className="col-start-2 hidden items-center gap-8 md:flex">
              <div
                ref={projectsRef}
                onMouseEnter={openProjects}
                onMouseLeave={closeProjectsSoon}
              >
                <button
                  type="button"
                  aria-expanded={isProjectsOpen}
                  aria-controls="projects-menu"
                  onClick={() => setIsProjectsOpen((v) => !v)}
                  className={cn(linkClass(activeSection === "projects" || isProjectsOpen), "-mx-5 flex items-center gap-1.5 px-5 py-4")}
                >
                  {dict.header.projects}
                  <ChevronDown
                    aria-hidden
                    strokeWidth={2}
                    className={cn("size-3.5 transition-transform duration-200", isProjectsOpen && "rotate-180")}
                  />
                </button>

                <div
                  id="projects-menu"
                  inert={!isProjectsOpen}
                  className={cn(
                    "absolute inset-x-0 top-[3.75rem] mx-auto w-[42rem] max-w-[calc(100vw-2.5rem)] pt-3 transition-[opacity,translate] duration-150",
                    isProjectsOpen ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-1 opacity-0",
                  )}
                >
                  <div className="grid grid-cols-[15rem_1fr] border border-foreground/10 bg-background">
                    <div className="flex flex-col border-r border-foreground/10 p-1.5">
                      <ul>
                        {menuProjects.map((p) => (
                          <li key={p.id}>
                            <Link
                              href={withLocale(`/projects/${p.id}`, locale)}
                              onClick={() => setIsProjectsOpen(false)}
                              onMouseEnter={() => setHoveredId(p.id)}
                              onFocus={() => setHoveredId(p.id)}
                              className={cn(
                                "flex items-baseline justify-between gap-4 px-3 py-2.5 text-sm transition-colors",
                                hoveredId === p.id ? "bg-foreground/5 text-foreground" : "text-foreground/60",
                              )}
                            >
                              <span>{p.title}</span>
                              <span className="text-xs tabular-nums text-foreground/35">{p.year}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <Link
                        href={withLocale("/projects", locale)}
                        onClick={() => setIsProjectsOpen(false)}
                        className="mt-auto flex items-center justify-between border-t border-foreground/10 px-3 pb-2 pt-3 text-sm text-foreground transition-colors hover:text-foreground/60"
                      >
                        {dict.header.allProjects}
                        <ArrowRight aria-hidden className="size-4" />
                      </Link>
                    </div>

                    <div className="relative min-h-[23rem] p-4">
                      {menuProjects.map((p) => (
                        <div
                          key={p.id}
                          aria-hidden={hoveredId !== p.id}
                          className={cn(
                            "absolute inset-4 flex flex-col gap-3 transition-opacity duration-200",
                            hoveredId === p.id ? "opacity-100" : "pointer-events-none opacity-0",
                          )}
                        >
                          {p.preview ? (
                            <div className="relative aspect-[16/10] w-full overflow-hidden border border-foreground/10">
                              <Image src={p.preview.src} alt={p.preview.alt} fill sizes="400px" className="object-cover object-top" />
                              {p.preview.mockup && (
                                <span className="absolute bottom-2 right-2 bg-background/80 px-2 py-0.5 text-[10px] text-foreground/60 backdrop-blur-sm">
                                  {dict.header.designPreview}
                                </span>
                              )}
                            </div>
                          ) : (
                            <div className="flex aspect-[16/10] w-full items-end border border-dashed border-foreground/15 p-4">
                              <span className="text-2xl font-medium tracking-tight text-foreground/80">{p.title}</span>
                            </div>
                          )}
                          <p className="line-clamp-2 text-sm text-foreground/60">{projectDesc[locale]?.[p.id] ?? (locale !== "tr" ? PROJECT_EN[p.id]?.shortDesc : undefined) ?? p.shortDesc}</p>
                          <p className="mt-auto text-xs text-foreground/40">
                            {p.techs.slice(0, 4).map((t) => t.name).join(" · ")}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {plainLinks.map(({ key, id }) => (
                <Link
                  key={id}
                  href={withLocale(id === "about" ? "/about" : `/#${id}`, locale)}
                  className={linkClass(activeSection === id)}
                >
                  {dict.header[key]}
                </Link>
              ))}
          </nav>

          <div className="col-start-3 flex items-center justify-end gap-5">
            <div className="hidden md:block">
              <LocaleSwitch variant="menu" />
            </div>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setIsMenuOpen((v) => !v)}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              aria-label={dict.header.mobileMenuLabel}
              className="relative -mr-2 flex h-9 w-9 items-center justify-center md:hidden"
            >
              <span
                className={cn(
                  "absolute h-px w-5 bg-foreground transition-transform duration-300",
                  isMenuOpen ? "rotate-45" : "-translate-y-1",
                )}
              />
              <span
                className={cn(
                  "absolute h-px w-5 bg-foreground transition-transform duration-300",
                  isMenuOpen ? "-rotate-45" : "translate-y-1",
                )}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        inert={!isMenuOpen}
        className={cn(
          "fixed inset-0 z-30 flex flex-col overflow-y-auto bg-background px-5 pb-8 pt-20 transition-opacity duration-300 sm:px-8 md:hidden",
          isMenuOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <div className="border-b border-foreground/10 pb-4">
          <Link
            href={withLocale("/projects", locale)}
            onClick={() => setIsMenuOpen(false)}
            className="block py-4 text-3xl font-medium tracking-tight text-foreground"
          >
            {dict.header.projects}
          </Link>
          <ul className="flex flex-col">
            {menuProjects.map((p) => (
              <li key={p.id}>
                <Link
                  href={withLocale(`/projects/${p.id}`, locale)}
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-baseline justify-between py-2 text-base text-foreground/60"
                >
                  <span>{p.title}</span>
                  <span className="text-xs tabular-nums text-foreground/35">{p.year}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {plainLinks.map(({ key, id }) => (
          <Link
            key={id}
            href={withLocale(id === "about" ? "/about" : `/#${id}`, locale)}
            onClick={() => setIsMenuOpen(false)}
            className="block border-b border-foreground/10 py-4 text-3xl font-medium tracking-tight text-foreground"
          >
            {dict.header[key]}
          </Link>
        ))}
        <div className="mt-auto flex flex-col items-center gap-4 pt-10">
          <a
            href="mailto:fatihemreyuce@gmail.com"
            className="text-sm text-foreground/60 transition-colors hover:text-foreground"
          >
            fatihemreyuce@gmail.com
          </a>
          <LocaleSwitch variant="inline" />
        </div>
      </div>

      <div className="h-16" />
    </>
  );
}
