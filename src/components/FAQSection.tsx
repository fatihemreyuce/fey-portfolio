"use client";

import { useRef, useState, useEffect } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { AnimatedTitle } from "@/components/hero/HeroSection";
import { useI18n } from "@/components/I18nProvider";
import { pickLocale } from "@/i18n/config";

/* ─── data ──────────────────────────────────────────── */

interface FAQItem {
  q: string;
  a: string;
  accent: string;
}

const faqs: FAQItem[] = [
  {
    q: "Freelance proje kabul ediyor musunuz?",
    a: "Evet, aktif olarak freelance projeler alıyorum. Web uygulaması geliştirme, mevcut projeye katkı ya da danışmanlık gibi farklı formatlarda çalışabilirim. İletişim formu üzerinden ulaşabilirsiniz.",
    accent: "#3b82f6",
  },
  {
    q: "Hangi teknolojilerle çalışmaktan en çok keyif alıyorsunuz?",
    a: "Frontend tarafında React + Next.js + TypeScript + Tailwind CSS kombinasyonu benim için ideal. Backend'de Kotlin + Spring Boot ile çalışmaktan da keyif alıyorum. Yeni teknolojileri denemekten çekinmem.",
    accent: "#8b5cf6",
  },
  {
    q: "Uzaktan çalışmaya uygun musunuz?",
    a: "Kesinlikle. Uzaktan çalışma konusunda deneyimliyim; asenkron iletişim, Jira/Linear ile görev takibi ve düzenli video toplantılarla verimli bir süreç yönetebiliyorum.",
    accent: "#10b981",
  },
  {
    q: "Bir projenin süresi genellikle ne kadar tutar?",
    a: "Proje kapsamına bağlı olarak değişir. Basit bir landing page 1–2 hafta, orta ölçekli bir web uygulaması 4–8 hafta, büyük bir full-stack proje ise 2–4 ay sürebilir. Kesin süre için proje detaylarını paylaşmanız yeterli.",
    accent: "#f59e0b",
  },
  {
    q: "Tasarım da yapıyor musunuz yoksa sadece geliştirme mi?",
    a: "Figma'da UI tasarımı yapabiliyorum ve sıfırdan arayüz kurabiliyorum. Ancak asıl güçlü olduğum alan geliştirme. Hazır bir tasarım dosyanız varsa daha hızlı ilerleyebiliriz; yoksa da tasarım + geliştirme sürecini birlikte yürütebiliriz.",
    accent: "#14b8a6",
  },
  {
    q: "Tam zamanlı iş tekliflerine açık mısınız?",
    a: "Evet, uygun pozisyonlar için değerlendirmeye açığım. Hibrit veya uzaktan çalışma modelini destekleyen, modern teknolojiler kullanan takımlarla çalışmayı tercih ediyorum.",
    accent: "#3b82f6",
  },
  {
    q: "Açık kaynak projelere katkı sağlıyor musunuz?",
    a: "Evet, kullandığım araçların açık kaynak gelişimine katkı sağlamayı önemli buluyorum. GitHub profilimde katkıda bulunduğum projeleri ve kendi geliştirdiğim açık kaynak araçları inceleyebilirsiniz.",
    accent: "#8b5cf6",
  },
  {
    q: "İletişim için en hızlı yöntem hangisi?",
    a: "Bu sayfadaki iletişim formu veya doğrudan e-posta (fatihemreyuce@gmail.com) en hızlı yol. Genellikle 24 saat içinde yanıt veriyorum. LinkedIn üzerinden de ulaşabilirsiniz.",
    accent: "#10b981",
  },
];

const faqsEn: FAQItem[] = [
  {
    q: "Do you accept freelance projects?",
    a: "Yes, I actively take freelance projects including web app development, contribution to existing products, and technical consulting.",
    accent: "#3b82f6",
  },
  {
    q: "Which technologies do you enjoy the most?",
    a: "On frontend, I enjoy React + Next.js + TypeScript + Tailwind CSS. On backend, I also enjoy working with Kotlin + Spring Boot.",
    accent: "#8b5cf6",
  },
  {
    q: "Are you comfortable with remote work?",
    a: "Absolutely. I am experienced in async communication, issue tracking tools, and regular sync meetings for efficient delivery.",
    accent: "#10b981",
  },
  {
    q: "How long does a project usually take?",
    a: "It depends on scope: simple landing pages can take 1-2 weeks, mid-size apps 4-8 weeks, and larger full-stack projects 2-4 months.",
    accent: "#f59e0b",
  },
  {
    q: "Do you also do design, or only development?",
    a: "I can handle UI design in Figma, but my strongest area is development. If needed, I can support both design and implementation.",
    accent: "#14b8a6",
  },
  {
    q: "Are you open to full-time opportunities?",
    a: "Yes. I am open to suitable roles, especially teams using modern technologies with hybrid or remote-friendly culture.",
    accent: "#3b82f6",
  },
  {
    q: "Do you contribute to open source?",
    a: "Yes. I care about contributing back to tools I use and sharing useful projects publicly on GitHub.",
    accent: "#8b5cf6",
  },
  {
    q: "What's the fastest way to reach you?",
    a: "The contact form on this page or direct email is the fastest way. I usually respond within 24 hours.",
    accent: "#10b981",
  },
];

const faqsDe: FAQItem[] = [
  { q: "Nimmst du Freelance-Projekte an?", a: "Ja, ich übernehme aktiv Freelance-Projekte: Webanwendungen, Mitarbeit an bestehenden Produkten oder technische Beratung. Du erreichst mich über das Kontaktformular.", accent: "#3b82f6" },
  { q: "Mit welchen Technologien arbeitest du am liebsten?", a: "Im Frontend ist React + Next.js + TypeScript + Tailwind CSS für mich ideal. Im Backend arbeite ich auch gern mit Kotlin + Spring Boot.", accent: "#8b5cf6" },
  { q: "Kannst du remote arbeiten?", a: "Auf jeden Fall. Ich bin mit asynchroner Kommunikation, Issue-Tracking und regelmäßigen Videocalls vertraut.", accent: "#10b981" },
  { q: "Wie lange dauert ein Projekt normalerweise?", a: "Das hängt vom Umfang ab: eine einfache Landingpage 1–2 Wochen, eine mittlere Webanwendung 4–8 Wochen, ein großes Full-Stack-Projekt 2–4 Monate.", accent: "#f59e0b" },
  { q: "Machst du auch Design oder nur Entwicklung?", a: "UI-Design in Figma kann ich übernehmen, meine Stärke ist aber die Entwicklung. Bei Bedarf begleite ich Design und Umsetzung.", accent: "#14b8a6" },
  { q: "Bist du offen für eine Festanstellung?", a: "Ja, für passende Stellen, besonders in Teams mit modernen Technologien und hybrider oder Remote-Kultur.", accent: "#3b82f6" },
  { q: "Trägst du zu Open Source bei?", a: "Ja. Mir ist wichtig, zu den Werkzeugen beizutragen, die ich nutze, und eigene Projekte auf GitHub zu teilen.", accent: "#8b5cf6" },
  { q: "Wie erreiche ich dich am schnellsten?", a: "Über das Kontaktformular auf dieser Seite oder direkt per E-Mail. Ich antworte meist innerhalb von 24 Stunden.", accent: "#10b981" },
];

const faqsJa: FAQItem[] = [
  { q: "フリーランスの案件は受けていますか？", a: "はい、積極的に受けています。Webアプリ開発、既存プロダクトへの参加、技術相談に対応できます。お問い合わせフォームからご連絡ください。", accent: "#3b82f6" },
  { q: "一番使っていて楽しい技術は何ですか？", a: "フロントエンドでは React + Next.js + TypeScript + Tailwind CSS の組み合わせが理想です。バックエンドでは Kotlin + Spring Boot も楽しんで使っています。", accent: "#8b5cf6" },
  { q: "リモートワークは可能ですか？", a: "もちろんです。非同期コミュニケーション、タスク管理ツール、定期的なオンライン会議に慣れています。", accent: "#10b981" },
  { q: "プロジェクトの期間はどのくらいですか？", a: "規模によります。簡単なランディングページは1〜2週間、中規模のWebアプリは4〜8週間、大規模なフルスタック開発は2〜4か月が目安です。", accent: "#f59e0b" },
  { q: "デザインもしますか、開発のみですか？", a: "FigmaでのUIデザインもできますが、得意なのは開発です。必要に応じて両方を担当します。", accent: "#14b8a6" },
  { q: "正社員のオファーは検討していますか？", a: "はい。特にモダンな技術を使い、ハイブリッドやリモートに対応したチームに関心があります。", accent: "#3b82f6" },
  { q: "オープンソースに貢献していますか？", a: "はい。使っているツールへの貢献を大切にしており、自分のプロジェクトもGitHubで公開しています。", accent: "#8b5cf6" },
  { q: "一番早い連絡方法は何ですか？", a: "このページのフォームか、直接メールが一番早いです。通常24時間以内に返信します。", accent: "#10b981" },
];

/* ─── FAQItem ─────────────────────────────────────────── */

function FAQAccordion({ item, index }: { item: FAQItem; index: number }) {
  const [open, setOpen] = useState(false);
  const panelId = `faq-${index}`;

  return (
    <div
      className="rounded-2xl border border-foreground/10 transition-colors duration-300 hover:border-foreground/25"
      style={open ? { borderColor: `${item.accent}66` } : undefined}
    >
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full items-center gap-4 px-5 py-4 text-left"
      >
        <span className="w-6 shrink-0 font-mono text-xs tabular-nums text-foreground/45" style={open ? { color: item.accent } : undefined}>
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="flex-1 text-[15px] font-semibold tracking-tight">{item.q}</span>
        <Plus
          aria-hidden
          className={`size-4 shrink-0 text-foreground/45 transition-transform duration-300 ${open ? "rotate-45" : ""}`}
          style={open ? { color: item.accent } : undefined}
        />
      </button>

      <div id={panelId} inert={!open} className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
          <p className="pb-5 pl-15 pr-5 text-sm leading-relaxed text-foreground/60">{item.a}</p>
        </div>
      </div>
    </div>
  );
}

/* ─── FAQSection ─────────────────────────────────────── */

export function FAQSection() {
  const { locale } = useI18n();
  const ref = useRef<HTMLElement>(null);
  const [visible, setVis] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVis(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const data = { tr: faqs, en: faqsEn, de: faqsDe, ja: faqsJa }[locale];
  const half = Math.ceil(data.length / 2);
  const title = pickLocale(locale, "Sıkça Sorulanlar", "Frequently Asked Questions", "Häufige Fragen", "よくある質問");

  return (
    <section ref={ref} id="faq" className="relative scroll-mt-16 border-b border-foreground/10 py-20">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className={`mb-12 ${visible ? "" : "reveal-wait"}`}>
          <h2 aria-label={title} className="text-4xl font-semibold tracking-tight sm:text-5xl">
            <AnimatedTitle text={title} />
          </h2>
          <p className="mt-4 max-w-xl leading-relaxed text-foreground/60">
            {pickLocale(locale, "Aklınızdaki soruyu burada bulamazsanız iletişim formu üzerinden sorabilirsiniz.", "If you cannot find your question here, feel free to use the contact form.", "Falls deine Frage fehlt, nutze gern das Kontaktformular.", "ここにない質問は、お問い合わせフォームからどうぞ。")}
          </p>
        </div>

        <div className="grid items-start gap-3 lg:grid-cols-2 lg:gap-4">
          {[data.slice(0, half), data.slice(half)].map((column, c) => (
            <div key={c} className="space-y-3">
              {column.map((item, i) => (
                <FAQAccordion key={item.q} item={item} index={c * half + i} />
              ))}
            </div>
          ))}
        </div>

        <p className="mt-10 text-sm text-foreground/60">
          {pickLocale(locale, "Başka sorunuz var mı?", "Still have a question?", "Noch eine Frage?", "ほかにご質問はありますか？")}{" "}
          <a href="#contact" className="group inline-flex items-center gap-1 font-semibold text-foreground underline underline-offset-4">
            {pickLocale(locale, "İletişime geçin", "Contact me", "Schreib mir", "お問い合わせ")}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </a>
        </p>
      </div>
    </section>
  );
}
