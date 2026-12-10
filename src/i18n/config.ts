export const locales = ["tr", "en", "de", "ja"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "tr";

export const localeNames: Record<Locale, string> = { tr: "Türkçe", en: "English", de: "Deutsch", ja: "日本語" };

export function pickLocale<T>(locale: Locale, tr: T, en: T, de: T, ja: T): T {
  return { tr, en, de, ja }[locale];
}

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}
