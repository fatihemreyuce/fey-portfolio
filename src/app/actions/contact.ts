"use server";

import { Resend } from "resend";
import { saveContactMessage } from "@/lib/firebase-admin";

const resend = new Resend(process.env.RESEND_API_KEY);

export interface ContactResult {
  success: boolean;
  error?: string;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#39;",
    '"': "&quot;",
  })[character] ?? character);
}

const errors = {
  tr: { fill: "Lütfen tüm alanları doldurun.", email: "Geçerli bir e-posta adresi girin.", short: "Mesaj en az 10 karakter olmalıdır.", long: "Lütfen alanlardaki karakter sınırlarına uyun.", failed: "Mesaj gönderilemedi. Lütfen daha sonra tekrar deneyin." },
  en: { fill: "Please fill in all fields.", email: "Enter a valid email address.", short: "The message must be at least 10 characters.", long: "Please respect the character limits.", failed: "The message could not be sent. Please try again later." },
  de: { fill: "Bitte fülle alle Felder aus.", email: "Gib eine gültige E-Mail-Adresse ein.", short: "Die Nachricht muss mindestens 10 Zeichen haben.", long: "Bitte beachte die Zeichenbegrenzungen.", failed: "Die Nachricht konnte nicht gesendet werden. Bitte versuche es später erneut." },
  ja: { fill: "すべての項目を入力してください。", email: "正しいメールアドレスを入力してください。", short: "メッセージは10文字以上で入力してください。", long: "文字数の上限を守ってください。", failed: "送信できませんでした。しばらくしてからもう一度お試しください。" },
};

export async function sendContactEmail(
  _prev: ContactResult,
  formData: FormData,
): Promise<ContactResult> {
  const name = (formData.get("name") as string | null)?.trim() ?? "";
  const email = (formData.get("email") as string | null)?.trim() ?? "";
  const subject = (formData.get("subject") as string | null)?.trim() ?? "";
  const message = (formData.get("message") as string | null)?.trim() ?? "";
  const website = (formData.get("website") as string | null)?.trim() ?? "";

  const lang = formData.get("locale");
  const t = errors[lang === "en" || lang === "de" || lang === "ja" ? lang : "tr"];
  if (website) return { success: true };
  if (!name || !email || !subject || !message) return { success: false, error: t.fill };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { success: false, error: t.email };
  if (message.length < 10) return { success: false, error: t.short };
  if (name.length > 100 || email.length > 254 || subject.length > 160 || message.length > 5000) {
    return { success: false, error: t.long };
  }

  try {
    await saveContactMessage({ name, email, subject, message });
    await resend.emails.send({
      from: "Portfolio İletişim <onboarding@resend.dev>",
      to: "fatihemreyuce@gmail.com",
      replyTo: email,
      subject: `[Portfolio] ${subject}`,
      html: `<div style="font-family:sans-serif;max-width:560px;margin:0 auto;background:#09090b;color:#e4e4e7;padding:32px;border-radius:12px;border:1px solid rgba(255,255,255,0.08)">
        <h2 style="margin:0 0 24px;font-size:20px;color:#60a5fa">Yeni Mesaj — Portfolio</h2>
        <table style="width:100%;border-collapse:collapse;margin-bottom:24px">
          <tr><td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.06);color:#71717a;width:100px;font-size:13px">Ad Soyad</td><td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:14px">${escapeHtml(name)}</td></tr>
          <tr><td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.06);color:#71717a;font-size:13px">E-posta</td><td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:14px"><a href="mailto:${escapeHtml(email)}" style="color:#60a5fa">${escapeHtml(email)}</a></td></tr>
          <tr><td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.06);color:#71717a;font-size:13px">Konu</td><td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:14px">${escapeHtml(subject)}</td></tr>
        </table>
        <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:8px;padding:16px;font-size:14px;line-height:1.7;white-space:pre-wrap">${escapeHtml(message)}</div>
      </div>`,
    });
    return { success: true };
  } catch {
    return { success: false, error: t.failed };
  }
}
