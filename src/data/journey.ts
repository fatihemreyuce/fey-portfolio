export type JourneyText = {
  commit: string;
  title: string;
  organization: string;
  period: string;
  description: string;
  tags: string[];
};

export type JourneyItem = {
  id: "highschool" | "internship" | "university" | "collbrai";
  /** Git grafiğindeki dal. "main" eğitim hattıdır. */
  branch: "main" | "internship" | "collbrai";
  /** Ondalık yıl: 2022.45 ≈ Haziran 2022. */
  start: number;
  end?: number;
  /** Grafikteki kısa etiket. */
  organization: string;
  color: string;
  current?: boolean;
  tr: JourneyText;
  en: JourneyText;
  de: JourneyText;
  ja: JourneyText;
};

export const GRADUATION = 2028.45;

/** Tarih sırasıyla. */
export const journey: JourneyItem[] = [
  {
    id: "highschool",
    organization: "Meslek Lisesi",
    branch: "main",
    start: 2020.67,
    end: 2024.45,
    color: "#14b8a6",
    tr: {
      commit: "init: bilişim teknolojileri",
      title: "Bilişim Teknolojileri, Meslek Lisesi",
      organization: "Özel Adem Ceylan Final Teknik Koleji · Kocaeli",
      period: "2020 – 2024",
      description: "Yazılım odaklı bilişim eğitimi aldım. Programlama temelleri ve web geliştirme alanlarında kendimi geliştirdim.",
      tags: ["Yazılım Temelleri", "Web Geliştirme", "HTML/CSS", "JavaScript"],
    },
    en: {
      commit: "init: information technologies",
      title: "Information Technologies, Vocational High School",
      organization: "Adem Ceylan Final Technical College · Kocaeli",
      period: "2020 – 2024",
      description: "Software-focused IT education where I built my foundations in programming and web development.",
      tags: ["Programming Basics", "Web Development", "HTML/CSS", "JavaScript"],
    },
    de: {"commit": "init: informationstechnik", "title": "Informationstechnik, Berufsfachschule", "organization": "Adem Ceylan Final Technical College · Kocaeli", "period": "2020 – 2024", "description": "Softwareorientierte IT-Ausbildung, in der ich die Grundlagen der Programmierung und Webentwicklung gelegt habe.", "tags": ["Programmiergrundlagen", "Webentwicklung", "HTML/CSS", "JavaScript"]},
    ja: {"commit": "init: 情報技術", "title": "情報技術科（職業高校）", "organization": "Adem Ceylan Final Technical College · コジャエリ", "period": "2020 – 2024", "description": "ソフトウェアを中心とした情報教育を受け、プログラミングとWeb開発の基礎を身につけました。", "tags": ["プログラミング基礎", "Web開発", "HTML/CSS", "JavaScript"]},
  },
  {
    id: "internship",
    organization: "Albilgi",
    branch: "internship",
    start: 2022.45,
    end: 2024.62,
    color: "#10b981",
    tr: {
      commit: "branch: donanım stajı",
      title: "Donanım Stajyeri",
      organization: "Albilgi",
      period: "Haziran 2022 – Ağustos 2024",
      description: "Bilgisayar donanımı kurulumu, arıza tespiti, bakım ve teknik destek süreçlerinde aktif rol aldım.",
      tags: ["Bilgisayar Donanımı", "Arıza Tespiti", "Bakım", "Teknik Destek"],
    },
    en: {
      commit: "branch: hardware internship",
      title: "Hardware Intern",
      organization: "Albilgi",
      period: "June 2022 – August 2024",
      description: "Worked on computer hardware setup, troubleshooting, maintenance and technical support.",
      tags: ["Computer Hardware", "Troubleshooting", "Maintenance", "Technical Support"],
    },
    de: {"commit": "branch: hardware-praktikum", "title": "Hardware-Praktikant", "organization": "Albilgi", "period": "Juni 2022 – August 2024", "description": "Mitarbeit bei Einrichtung, Fehlersuche, Wartung und technischem Support von Computerhardware.", "tags": ["Computerhardware", "Fehlersuche", "Wartung", "Technischer Support"]},
    ja: {"commit": "branch: ハードウェア実習", "title": "ハードウェア研修生", "organization": "Albilgi", "period": "2022年6月 – 2024年8月", "description": "コンピュータ機器のセットアップ、故障診断、保守、技術サポートに携わりました。", "tags": ["ハードウェア", "故障診断", "保守", "技術サポート"]},
  },
  {
    id: "university",
    organization: "Gedik Üniversitesi",
    branch: "main",
    start: 2024.7,
    end: GRADUATION,
    color: "#f59e0b",
    current: true,
    tr: {
      commit: "feat: yazılım mühendisliği",
      title: "Yazılım Mühendisliği, Lisans",
      organization: "İstanbul Gedik Üniversitesi",
      period: "2024 – 2028",
      description: "Veri yapıları, algoritmalar, nesne yönelimli programlama ve yazılım mimarisi üzerine eğitimime devam ediyorum.",
      tags: ["Algoritmalar", "Veri Yapıları", "Yazılım Mimarisi", "OOP"],
    },
    en: {
      commit: "feat: software engineering",
      title: "Software Engineering, BSc",
      organization: "Istanbul Gedik University",
      period: "2024 – 2028",
      description: "Studying data structures, algorithms, object-oriented programming and software architecture.",
      tags: ["Algorithms", "Data Structures", "Architecture", "OOP"],
    },
    de: {"commit": "feat: softwaretechnik", "title": "Softwaretechnik, Bachelor", "organization": "Gedik-Universität Istanbul", "period": "2024 – 2028", "description": "Studium von Datenstrukturen, Algorithmen, objektorientierter Programmierung und Softwarearchitektur.", "tags": ["Algorithmen", "Datenstrukturen", "Architektur", "OOP"]},
    ja: {"commit": "feat: ソフトウェア工学", "title": "ソフトウェア工学（学士）", "organization": "イスタンブール・ゲディク大学", "period": "2024 – 2028", "description": "データ構造、アルゴリズム、オブジェクト指向プログラミング、ソフトウェア設計を学んでいます。", "tags": ["アルゴリズム", "データ構造", "設計", "OOP"]},
  },
  {
    id: "collbrai",
    organization: "CollbrAİ",
    branch: "collbrai",
    start: 2026.0,
    color: "#8b5cf6",
    current: true,
    tr: {
      commit: "HEAD → full-stack developer",
      title: "Full-Stack Developer",
      organization: "CollbrAİ · İstanbul",
      period: "Ocak 2026 – Günümüz",
      description: "Ürün odaklı web uygulamalarının frontend ve backend geliştirme süreçlerinde çalışıyorum.",
      tags: ["Full-Stack", "Web Uygulamaları", "API Entegrasyonu", "Ekip Çalışması"],
    },
    en: {
      commit: "HEAD → full-stack developer",
      title: "Full-Stack Developer",
      organization: "CollbrAİ · Istanbul",
      period: "January 2026 – Present",
      description: "Working on the frontend and backend of product-focused web applications.",
      tags: ["Full-Stack", "Web Applications", "API Integration", "Teamwork"],
    },
    de: {"commit": "HEAD → full-stack developer", "title": "Full-Stack-Entwickler", "organization": "CollbrAİ · Istanbul", "period": "Januar 2026 – heute", "description": "Ich arbeite am Frontend und Backend produktorientierter Webanwendungen.", "tags": ["Full-Stack", "Webanwendungen", "API-Integration", "Teamarbeit"]},
    ja: {"commit": "HEAD → full-stack developer", "title": "フルスタック開発者", "organization": "CollbrAİ · イスタンブール", "period": "2026年1月 – 現在", "description": "プロダクト志向のWebアプリケーションのフロントエンドとバックエンドを開発しています。", "tags": ["フルスタック", "Webアプリ", "API連携", "チーム開発"]},
  },
];
