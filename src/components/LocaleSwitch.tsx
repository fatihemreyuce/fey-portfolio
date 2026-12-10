"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { useI18n } from "@/components/I18nProvider";
import { localeNames, locales } from "@/i18n/config";
import { cn } from "@/lib/utils";

/** Dil seçici. `menu`: header'daki açılır liste. `inline`: mobil menüde yan yana düğmeler. */
export function LocaleSwitch({ variant }: { variant: "menu" | "inline" }) {
  const { locale, setLocale, dict } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (variant === "inline") {
    return (
      <div role="group" aria-label={dict.common.language} className="flex w-full rounded-full border border-foreground/15 p-1">
        {locales.map((l) => (
          <button
            key={l}
            type="button"
            lang={l}
            onClick={() => setLocale(l)}
            aria-pressed={locale === l}
            aria-label={localeNames[l]}
            className={cn("flex-1 rounded-full py-2 text-sm font-semibold uppercase", locale === l ? "bg-foreground text-background" : "text-foreground/60")}
          >
            {l}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`${dict.common.language}: ${localeNames[locale]}`}
        className="flex h-9 items-center gap-1.5 rounded-full border border-foreground/15 pl-3 pr-2.5 text-sm font-semibold uppercase transition-colors hover:border-foreground/50"
      >
        <Globe className="size-4 text-foreground/60" aria-hidden />
        {locale}
        <ChevronDown className={cn("size-3.5 text-foreground/50 transition-transform", open && "rotate-180")} aria-hidden />
      </button>

      {open && (
        <ul className="absolute right-0 top-full z-50 mt-2 w-44 rounded-2xl border border-foreground/15 bg-background p-1.5 shadow-xl">
          {locales.map((l) => (
            <li key={l}>
              <button
                type="button"
                lang={l}
                onClick={() => {
                  setLocale(l);
                  setOpen(false);
                }}
                aria-current={locale === l}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors hover:bg-foreground/10"
              >
                <span className="w-6 font-mono text-xs uppercase text-foreground/50">{l}</span>
                <span className="flex-1 font-medium">{localeNames[l]}</span>
                {locale === l && <Check className="size-4 text-[#10b981]" aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
