"use client";

import Link from "next/link";
import { ArrowRight, ArrowUp } from "lucide-react";
import { brandSocialLinksFooter } from "@/data/brand-social-links";
import { useI18n } from "@/components/I18nProvider";
import { pickLocale } from "@/i18n/config";
import { withLocale } from "@/i18n/withLocale";

const navColumns = [
  {
    title: { tr: "Gezinti", en: "Navigation", de: "Navigation", ja: "ナビ" },
    color: "#3b82f6",
    links: [
      { tr: "Hakkımda", en: "About", de: "Über mich", ja: "自己紹介", href: "/about" },
      { tr: "Deneyim", en: "Experience", de: "Erfahrung", ja: "経歴", href: "/#experience" },
      { tr: "Projeler", en: "Projects", de: "Projekte", ja: "プロジェクト", href: "/projects" },
    ],
  },
  {
    title: { tr: "Keşfet", en: "Explore", de: "Entdecken", ja: "その他" },
    color: "#10b981",
    links: [
      { tr: "Hobiler", en: "Hobbies", de: "Hobbys", ja: "趣味", href: "/hobbies" },
      { tr: "SSS", en: "FAQ", de: "FAQ", ja: "よくある質問", href: "/#faq" },
      { tr: "İletişim", en: "Contact", de: "Kontakt", ja: "お問い合わせ", href: "/#contact" },
    ],
  },
];

const stats = [
  { value: "6+", tr: "Proje", en: "Projects", de: "Projekte", ja: "プロジェクト", color: "#14b8a6" },
  { value: "1+", tr: "Yıl deneyim", en: "Years", de: "Jahre Erfahrung", ja: "年の経験", color: "#10b981" },
  { value: "10+", tr: "Teknoloji", en: "Technologies", de: "Technologien", ja: "技術", color: "#f59e0b" },
  { value: "∞", tr: "Tutkuyla", en: "Passion", de: "Leidenschaft", ja: "情熱", color: "#8b5cf6" },
];

const socialColors: Record<string, string> = { GitHub: "#8b5cf6", LinkedIn: "#3b82f6", Twitter: "#14b8a6", Instagram: "#f59e0b" };

/**
 * İki temada da koyu: sayfanın bittiği yer açıkça görünsün.
 * Renkler bilerek sabit (hex) yazıldı, tema sınıfları bunları değiştirmesin.
 */
export function Footer() {
  const { locale } = useI18n();

  return (
    <footer className="bg-[#0f1424] text-[#f4f4f5]">
      <div aria-hidden className="grid h-1.5 grid-cols-4">
        {stats.map((s) => (
          <span key={s.value} style={{ background: s.color }} />
        ))}
      </div>

      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-6 border-b border-[#ffffff1f] py-12 md:flex-row md:items-center">
          <p className="max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">
            {pickLocale(locale, "Aklında bir fikir mi var? Birlikte çalışalım.", "Got an idea? Let's work together.", "Du hast eine Idee? Lass uns zusammenarbeiten.", "アイデアはありますか？一緒に作りましょう。")}
          </p>
          <Link
            href={withLocale("/#contact", locale)}
            className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-[#2563eb] px-6 py-3 text-sm font-semibold transition-colors hover:bg-[#1d4ed8]"
          >
            <span className="text-[#ffffff]">{pickLocale(locale, "İletişime geç", "Get in touch", "Kontakt aufnehmen", "お問い合わせ")}</span>
            <ArrowRight className="size-4 text-[#ffffff] transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>

        <div className="grid gap-10 py-12 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <p className="text-lg font-semibold">Fatih Emre Yüce</p>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#b4bacb]">
              {pickLocale(locale, "Güzel, hızlı ve kullanıcı dostu arayüzler inşa etmeyi seven bir frontend geliştirici.", "A frontend developer who loves building beautiful, fast, and user-friendly interfaces.", "Ein Frontend-Entwickler, der gern schöne, schnelle und benutzerfreundliche Oberflächen baut.", "美しく、速く、使いやすいUIを作るのが好きなフロントエンド開発者です。")}
            </p>
            <div className="mt-5 flex gap-3">
              {brandSocialLinksFooter.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-11 items-center justify-center rounded-full border transition-transform hover:-translate-y-1"
                  style={{ background: `${socialColors[label]}26`, borderColor: `${socialColors[label]}80`, color: socialColors[label] }}
                >
                  <Icon className="size-5" />
                </a>
              ))}
            </div>
            <p className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-[#34d399]">
              <span aria-hidden className="size-2 rounded-full bg-[#34d399] motion-safe:animate-pulse" />
              {pickLocale(locale, "Yeni projelere açık", "Open to new projects", "Offen für neue Projekte", "新しい案件を受付中")}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6">
            {navColumns.map((column) => (
              <nav key={column.title.en} aria-label={column.title[locale]}>
                <h4 className="text-sm font-semibold" style={{ color: column.color }}>
                  {column.title[locale]}
                </h4>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link href={withLocale(link.href, locale)} className="text-[15px] text-[#d4d8e3] underline-offset-4 hover:text-[#ffffff] hover:underline">
                        {link[locale]}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          <dl className="grid grid-cols-2 gap-3">
            {stats.map((s) => (
              <div key={s.value} className="flex flex-col-reverse rounded-2xl border p-4" style={{ background: `${s.color}1f`, borderColor: `${s.color}59` }}>
                <dt className="mt-1 text-xs text-[#d4d8e3]">{s[locale]}</dt>
                <dd className="text-2xl font-semibold leading-none" style={{ color: s.color }}>
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-[#ffffff1f] py-5 text-sm text-[#b4bacb]">
          <p>
            © {new Date().getFullYear()} Fatih Emre Yüce
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2 rounded-full border border-[#ffffff33] px-4 py-2 font-medium text-[#f4f4f5] transition-colors hover:border-[#ffffff99]"
          >
            {pickLocale(locale, "Yukarı çık", "Back to top", "Nach oben", "トップへ戻る")}
            <ArrowUp className="size-4" aria-hidden />
          </button>
        </div>
      </div>
    </footer>
  );
}
