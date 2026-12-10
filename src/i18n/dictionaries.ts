import type { Locale } from "@/i18n/config";

type Dictionary = {
  common: {
    language: string;
    tr: string;
    en: string;
  };
  header: {
    about: string;
    experience: string;
    projects: string;
    skills: string;
    hobbies: string;
    contact: string;
    contactCta: string;
    mobileMenuLabel: string;
    allProjects: string;
    designPreview: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    body: string;
    hint: string;
    openProject: string;
    projectsCta: string;
    contactCta: string;
    listLabel: string;
    platformLabel: string;
    platforms: { web: string; mobile: string; desktop: string };
  };
  about: {
    badge: string;
    titleTop: string;
    titleBottom: string;
    bio: string;
    stackTitle: string;
    frontend: string;
    backend: string;
    contactCta: string;
    moreCta: string;
    cvCta: string;
    phrases: readonly string[];
  };
  projects: {
    badge: string;
    titleTop: string;
    titleGradient: string;
    description: string;
    moreOnGithub: string;
  };
  skills: {
    badge: string;
    titleTop: string;
    titleGradient: string;
    description: string;
    cardFooter: string;
    discover: string;
  };
};

const base: Record<"tr" | "en", Dictionary> = {
  tr: {
    common: {
      language: "Dil",
      tr: "TR",
      en: "EN",
    },
    header: {
      about: "Hakkımda",
      experience: "Deneyim",
      projects: "Projeler",
      skills: "Beceriler",
      hobbies: "Hobiler",
      contact: "İletişim",
      contactCta: "İletişime Geç",
      mobileMenuLabel: "Menüyü aç",
      allProjects: "Tüm projeler",
      designPreview: "Tasarım önizlemesi",
    },
    hero: {
      eyebrow: "Fatih Emre Yüce",
      title: "Fikirden yayına, ürünleri uçtan uca geliştiririm.",
      body: "İstanbul'da yazılım mühendisliği okuyorum; CollbrAİ'de full-stack developer olarak çalışıyorum. Web, mobil ve masaüstü ürünler yapıyorum.",
      hint: "Bir projenin ya da teknolojinin üstüne gel. Sürükleyip döndür.",
      openProject: "Projeyi aç",
      projectsCta: "Tüm projeler",
      contactCta: "İletişime geç",
      listLabel: "Projeler ve kullandığım teknolojiler",
      platformLabel: "Platforma göre filtrele",
      platforms: { web: "Web", mobile: "Mobil", desktop: "Masaüstü" },
    },
    about: {
      badge: "Frontend · Backend · Mobile Developer",
      titleTop: "Web ve mobilde,",
      titleBottom: "ürün geliştiriyorum.",
      bio: "Frontend arayüzleri, güvenli backend servisleri ve mobil uygulamalar geliştirerek ürün fikirlerini kullanılabilir deneyimlere dönüştürüyorum.",
      stackTitle: "Çekirdek teknoloji seti",
      frontend: "Frontend",
      backend: "Backend",
      contactCta: "İletişime Geç",
      moreCta: "Hakkımda Daha Fazla",
      cvCta: "CV İndir",
      phrases: [
        "Gerçek Ürünler",
        "Güçlü API’ler",
        "Mobil Deneyimler",
      ] as const,
    },
    projects: {
      badge: "Projeler",
      titleTop: "Üzerinde Çalıştığım",
      titleGradient: "Seçkin Projeler",
      description:
        "Frontend'den backend'e, full-stack uygulamalardan API servislerine uzanan geniş bir yelpazede geliştirdiğim projeler.",
      moreOnGithub: "Daha fazla proje GitHub'da",
    },
    skills: {
      badge: "Beceriler",
      titleTop: "Kullandığım",
      titleGradient: "Teknolojiler",
      description:
        "teknoloji ve araçta deneyim — frontend'den backend'e, geliştirme araçlarından metodolojilere kadar geniş bir yelpaze.",
      cardFooter: "Tüm becerileri gör",
      discover: "Karta tıklayarak detayları keşfedin",
    },
  },
  en: {
    common: {
      language: "Language",
      tr: "TR",
      en: "EN",
    },
    header: {
      about: "About",
      experience: "Experience",
      projects: "Projects",
      skills: "Skills",
      hobbies: "Hobbies",
      contact: "Contact",
      contactCta: "Contact Me",
      mobileMenuLabel: "Open menu",
      allProjects: "All projects",
      designPreview: "Design preview",
    },
    hero: {
      eyebrow: "Fatih Emre Yüce",
      title: "From idea to launch, I build products end to end.",
      body: "I study software engineering in Istanbul and work as a full-stack developer at CollbrAİ. I build web, mobile and desktop products.",
      hint: "Hover a project or a technology. Drag to rotate.",
      openProject: "Open project",
      projectsCta: "All projects",
      contactCta: "Get in touch",
      listLabel: "Projects and the technologies I used",
      platformLabel: "Filter by platform",
      platforms: { web: "Web", mobile: "Mobile", desktop: "Desktop" },
    },
    about: {
      badge: "Frontend · Backend · Mobile Developer",
      titleTop: "For web and mobile,",
      titleBottom: "I build products.",
      bio: "I build frontend interfaces, secure backend services, and mobile applications that turn product ideas into usable experiences.",
      stackTitle: "Core stack",
      frontend: "Frontend",
      backend: "Backend",
      contactCta: "Contact Me",
      moreCta: "Learn More About Me",
      cvCta: "Download CV",
      phrases: [
        "Real Products",
        "Reliable APIs",
        "Mobile Experiences",
      ] as const,
    },
    projects: {
      badge: "Projects",
      titleTop: "What I Have Built",
      titleGradient: "Featured Projects",
      description:
        "Projects across frontend, backend, and full-stack development, ranging from product interfaces to API services.",
      moreOnGithub: "See more projects on GitHub",
    },
    skills: {
      badge: "Skills",
      titleTop: "Technologies",
      titleGradient: "I Use",
      description:
        "technologies and tools with hands-on experience — from frontend and backend stacks to workflows and methodologies.",
      cardFooter: "View all skills",
      discover: "Click a card to explore details",
    },
  },
};

const { en } = base;

/** de ve ja yalnızca ana sayfada kullanılan blokları çevirir; kalanı İngilizce gelir. */
export const dictionaries: Record<Locale, Dictionary> = {
  ...base,
  de: {
    ...en,
    common: {"language": "Sprache", "tr": "TR", "en": "EN"},
    header: {"about": "Über mich", "experience": "Erfahrung", "projects": "Projekte", "skills": "Kenntnisse", "hobbies": "Hobbys", "contact": "Kontakt", "contactCta": "Kontakt aufnehmen", "mobileMenuLabel": "Menü öffnen", "allProjects": "Alle Projekte", "designPreview": "Design-Vorschau"},
    hero: {"eyebrow": "Fatih Emre Yüce", "title": "Von der Idee bis zum Launch baue ich Produkte komplett.", "body": "Ich studiere Softwaretechnik in Istanbul und arbeite als Full-Stack-Entwickler bei CollbrAİ. Ich baue Web-, Mobil- und Desktop-Produkte.", "hint": "Fahre über ein Projekt oder eine Technologie. Zum Drehen ziehen.", "openProject": "Projekt öffnen", "projectsCta": "Alle Projekte", "contactCta": "Kontakt aufnehmen", "listLabel": "Projekte und verwendete Technologien", "platformLabel": "Nach Plattform filtern", "platforms": {"web": "Web", "mobile": "Mobil", "desktop": "Desktop"}},
  },
  ja: {
    ...en,
    common: {"language": "言語", "tr": "TR", "en": "EN"},
    header: {"about": "自己紹介", "experience": "経歴", "projects": "プロジェクト", "skills": "スキル", "hobbies": "趣味", "contact": "お問い合わせ", "contactCta": "お問い合わせ", "mobileMenuLabel": "メニューを開く", "allProjects": "すべてのプロジェクト", "designPreview": "デザインプレビュー"},
    hero: {"eyebrow": "Fatih Emre Yüce", "title": "アイデアから公開まで、製品を一貫して開発します。", "body": "イスタンブールでソフトウェア工学を学びながら、CollbrAİでフルスタック開発者として働いています。Web、モバイル、デスクトップの製品を作っています。", "hint": "プロジェクトや技術にカーソルを合わせてください。ドラッグで回転できます。", "openProject": "プロジェクトを開く", "projectsCta": "すべてのプロジェクト", "contactCta": "お問い合わせ", "listLabel": "プロジェクトと使用した技術", "platformLabel": "プラットフォームで絞り込む", "platforms": {"web": "Web", "mobile": "モバイル", "desktop": "デスクトップ"}},
  },
};
