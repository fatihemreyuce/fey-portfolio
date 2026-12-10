"use client";

import { useActionState, useRef, useState, useEffect, useCallback } from "react";
import {
  Mail,
  MapPin,
  Clock,
  Copy,
  Check,
  LoaderCircle,
  Send,
} from "lucide-react";
import { AnimatedTitle } from "@/components/hero/HeroSection";
import { Instagram, Github, Linkedin, Twitter } from "@/components/icons/social";
import { useI18n } from "@/components/I18nProvider";
import { pickLocale } from "@/i18n/config";
import { sendContactEmail, type ContactResult } from "@/app/actions/contact";
import type { ReactNode } from "react";

const EMAIL = "fatihemreyuce@gmail.com";

const socialLinks = [
  { icon: Github, href: "https://github.com/fatihemreyuce", label: "GitHub", color: "#8b5cf6" },
  {
    icon: Linkedin,
    href: "https://www.linkedin.com/in/fatih-emre-y%C3%BCce-3b0538355/",
    label: "LinkedIn", color: "#3b82f6",
  },
  { icon: Twitter, href: "https://twitter.com", label: "Twitter", color: "#14b8a6" },
  { icon: Instagram, href: "https://www.instagram.com/fatih.yc8/", label: "Instagram", color: "#f59e0b" },
];

type ContactItem = {
  icon: typeof Mail;
  label: string;
  color: string;
  content: (copy: () => void, isCopied: boolean) => ReactNode;
};

function ContactSpread() {
  const { locale } = useI18n();
  const [copied, setCopied] = useState(false);

  const copyEmail = useCallback(() => {
    void navigator.clipboard.writeText(EMAIL);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }, []);

  const contactItems: ContactItem[] = [
    {
      icon: Mail,
      label: pickLocale(locale, "E-posta", "Email", "E-Mail", "メール"),
      color: "#3b82f6",
      content: (copy: () => void, isCopied: boolean) => (
        <div className="flex flex-wrap items-center gap-2">
          <a href={`mailto:${EMAIL}`} className="min-w-0 break-all text-sm font-medium leading-snug underline-offset-4 hover:underline sm:text-base">
            {EMAIL}
          </a>
          <button
            type="button"
            onClick={copy}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-foreground/15 text-foreground/50 transition-colors hover:border-foreground/50 hover:text-foreground"
            aria-label={pickLocale(locale, "E-postayı kopyala", "Copy email", "E-Mail kopieren", "メールをコピー")}
          >
            {isCopied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
      ),
    },
    {
      icon: MapPin,
      label: pickLocale(locale, "Konum", "Location", "Standort", "所在地"),
      color: "#10b981",
      content: () => <p className="text-base font-medium sm:text-lg">{pickLocale(locale, "Türkiye", "Turkey", "Türkei", "トルコ")}</p>,
    },
    {
      icon: Clock,
      label: pickLocale(locale, "Yanıt süresi", "Response time", "Antwortzeit", "返信時間"),
      color: "#f59e0b",
      content: () => <p className="text-base font-medium sm:text-lg">{pickLocale(locale, "24 saat içinde", "Within 24 hours", "Innerhalb von 24 Stunden", "24時間以内")}</p>,
    },
  ];

  return (
    <div className="w-full">
      {/* Kimlik */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">Fatih Emre Yüce</h3>
          <p className="mt-1 text-sm text-foreground/60">Frontend Developer</p>
        </div>
        <p className="flex w-fit items-center gap-2 rounded-full border border-[#10b981]/40 bg-[#10b981]/10 px-3 py-1.5 text-xs font-semibold text-[#10b981]">
          <span aria-hidden className="size-2 rounded-full bg-emerald-500 motion-safe:animate-pulse" />
          {pickLocale(locale, "Müsait", "Available", "Verfügbar", "受付中")}
        </p>
      </div>

      <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-foreground/60">
        {pickLocale(locale, "E-posta veya sosyal hesaplardan doğrudan ulaşın, en geç 24 saat içinde dönüş yaparım.", "Reach out directly via email or social accounts. I reply within 24 hours.", "Schreib mir per E-Mail oder über soziale Netzwerke. Ich antworte innerhalb von 24 Stunden.", "メールまたはSNSから直接ご連絡ください。24時間以内に返信します。")}
      </p>

      <div className="mt-8 grid grid-cols-2 gap-3">
        {contactItems.map(({ icon: Icon, label, color, content }, i) => (
          <div
            key={label}
            className={`min-w-0 rounded-2xl border p-4 ${i === 0 ? "col-span-2" : ""}`}
            style={{ background: `${color}12`, borderColor: `${color}40` }}
          >
            <p className="mb-2 flex items-center gap-2 text-xs font-semibold" style={{ color }}>
              <Icon className="size-4" aria-hidden />
              {label}
            </p>
            {content(copyEmail, copied)}
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        {socialLinks.map(({ icon: Icon, href, label, color }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="flex size-11 items-center justify-center rounded-full border transition-transform hover:-translate-y-1"
            style={{ background: `${color}12`, borderColor: `${color}40`, color }}
          >
            <Icon className="size-5" />
          </a>
        ))}
      </div>
    </div>
  );
}

const initialContactState: ContactResult = { success: false };

function ContactForm() {
  const { locale } = useI18n();
  const [state, formAction, isPending] = useActionState(sendContactEmail, initialContactState);
  const inputClass = "mt-2 w-full rounded-xl border border-foreground/15 bg-transparent px-3.5 py-3 text-sm text-foreground outline-none transition placeholder:text-foreground/35 focus:border-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/15";

  return (
    <div className="overflow-hidden rounded-2xl border border-[#3b82f6]/30 bg-[#3b82f6]/[0.05]">
      {/* deneyim bölümündeki dört dalın renkleri */}
      <div aria-hidden className="grid h-1.5 grid-cols-4">
        {["#14b8a6", "#10b981", "#f59e0b", "#8b5cf6"].map((color) => (
          <span key={color} style={{ background: color }} />
        ))}
      </div>
      <div className="p-5 sm:p-7">
      <div className="mb-6">
        <h3 className="text-lg font-semibold tracking-tight">{pickLocale(locale, "Mesajınızı gönderin", "Start a conversation", "Schreib mir", "メッセージを送る")}</h3>
        <p className="mt-1 text-sm text-foreground/60">{pickLocale(locale, "En geç 24 saat içinde dönüş yaparım.", "I will get back to you within 24 hours.", "Ich melde mich innerhalb von 24 Stunden.", "24時間以内に返信します。")}</p>
      </div>

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="locale" value={locale} />
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            {pickLocale(locale, "Ad soyad", "Name", "Name", "お名前")}
            <input className={inputClass} name="name" required maxLength={100} autoComplete="name" placeholder={pickLocale(locale, "Adınız", "Your name", "Dein Name", "お名前を入力")} />
          </label>
          <label className="block text-sm font-medium">
            {pickLocale(locale, "E-posta", "Email", "E-Mail", "メール")}
            <input className={inputClass} name="email" type="email" required maxLength={254} autoComplete="email" placeholder="ornek@email.com" />
          </label>
        </div>
        <label className="block text-sm font-medium">
          {pickLocale(locale, "Konu", "Subject", "Betreff", "件名")}
          <input className={inputClass} name="subject" required maxLength={160} placeholder={pickLocale(locale, "Size nasıl yardımcı olabilirim?", "How can I help?", "Wie kann ich helfen?", "ご用件をどうぞ")} />
        </label>
        <label className="block text-sm font-medium">
          {pickLocale(locale, "Mesaj", "Message", "Nachricht", "メッセージ")}
          <textarea className={`${inputClass} min-h-32 resize-y`} name="message" required minLength={10} maxLength={5000} placeholder={pickLocale(locale, "Projenizden kısaca bahsedin...", "Tell me a little about your project...", "Erzähl mir kurz von deinem Projekt...", "プロジェクトについて簡単に教えてください")} />
        </label>
        <label className="sr-only" aria-hidden="true">
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>

        {state.error && <p role="alert" className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300">{state.error}</p>}
        {state.success && <p role="status" className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300">{pickLocale(locale, "Teşekkürler — mesajınız gönderildi.", "Thanks — your message has been sent.", "Danke, deine Nachricht wurde gesendet.", "ありがとうございます。メッセージを送信しました。")}</p>}

        <button type="submit" disabled={isPending} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#2563eb] px-5 py-3 text-sm font-semibold text-white! [&_*]:text-white! transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-60">
          {isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          {isPending ? (pickLocale(locale, "Gönderiliyor...", "Sending...", "Wird gesendet...", "送信中...")) : (pickLocale(locale, "Mesajı gönder", "Send message", "Nachricht senden", "送信する"))}
        </button>
      </form>
      </div>
    </div>
  );
}

export function ContactSection() {
  const { locale } = useI18n();
  const ref = useRef<HTMLElement>(null);
  const [visible, setVis] = useState(false);
  const title = pickLocale(locale, "Birlikte İnşa Edelim", "Let's Build Together", "Lass uns bauen", "一緒に作りましょう");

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
      { threshold: 0.08 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section ref={ref} id="contact" className="relative scroll-mt-16 py-20">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className={`mb-12 ${visible ? "" : "reveal-wait"}`}>
          <h2 aria-label={title} className="text-4xl font-semibold tracking-tight sm:text-5xl">
            <AnimatedTitle text={title} />
          </h2>
          <p className="mt-4 max-w-xl leading-relaxed text-foreground/60">
            {pickLocale(locale, "Yeni bir proje, iş birliği ya da tanışmak için hangi kanalı tercih ederseniz oradan devam edelim.", "For a new project, collaboration, or just to say hi: choose any channel and we can continue there.", "Für ein neues Projekt, eine Zusammenarbeit oder einfach ein Hallo: Wähle einen Kanal, dort machen wir weiter.", "新しいプロジェクト、協業、ご挨拶など、お好きな方法でご連絡ください。")}
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
          <ContactSpread />
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
