import type { Locale } from "@/i18n/config";

/** Hakkımda sayfasının metinleri. Tarihler `data/journey.ts` ile uyumlu olmalı. */
type Story = {
  title: string;
  intro: string;
  howTitle: string;
  how: { title: string; text: string; color: string }[];
  chapters: { year: string; short: string; place: string; title: string; text: string[]; tags: string[]; color: string; showProjects?: boolean }[];
};

const colors = ["#14b8a6", "#10b981", "#8b5cf6", "#3b82f6"];

type Chapter = [short: string, place: string, title: string, text: string[], tags: string[]];

function build(title: string, intro: string, chapters: Chapter[], howTitle: string, how: [string, string][]): Story {
  const years = ["2020", "2022", "2024", "2026"];
  return {
    title,
    intro,
    howTitle,
    how: how.map(([t, text], i) => ({ title: t, text, color: colors[i] })),
    chapters: chapters.map(([short, place, t, text, tags], i) => ({ year: years[i], short, place, title: t, text, tags, color: colors[i], showProjects: i === 3 })),
  };
}

export const story: Record<Locale, Story> = {
  tr: build(
    "Hakkımda",
    "Ben Fatih Emre Yüce. İstanbul'da yazılım mühendisliği okuyorum ve CollbrAİ'de full-stack developer olarak çalışıyorum. Buraya nasıl geldiğimi dört bölümde anlattım.",
    [
      ["Lise", "Özel Adem Ceylan Final Teknik Koleji · Kocaeli", "Temeller", ["Yazılım odaklı bir bilişim eğitimiyle başladım. Programlamanın temellerini ve web geliştirmeyi burada öğrendim.", "Algoritmik düşünme ve düzenli çalışma alışkanlığı da bu dönemden kaldı."], ["HTML/CSS", "JavaScript", "Web Geliştirme"]],
      ["Staj", "Albilgi · Haziran 2022 – Ağustos 2024", "Makinenin içi", ["Lise yıllarımda donanım tarafında staj yaptım: bilgisayar kurulumu, arıza tespiti, bakım ve teknik destek.", "Bir sorunu adım adım daraltarak çözmeyi burada pekiştirdim."], ["Donanım", "Arıza Tespiti", "Teknik Destek"]],
      ["Üniversite", "İstanbul Gedik Üniversitesi · 2024 – 2028", "Mühendislik tarafı", ["Yazılım mühendisliği eğitimine başladım. Veri yapıları, algoritmalar, nesne yönelimli programlama ve yazılım mimarisi üzerine çalışıyorum.", "Arayüzün yanında backend ve veritabanı tarafında da derinleşiyorum."], ["Algoritmalar", "Veri Yapıları", "Mimari", "OOP"]],
      ["CollbrAİ", "CollbrAİ · Ocak 2026 – devam ediyor", "Fikirden ürüne", ["CollbrAİ'de web uygulamalarının frontend ve backend tarafında çalışıyorum.", "Bunun yanında web, mobil ve masaüstü için kendi ürünlerimi geliştiriyorum:"], ["React", "Next.js", "NestJS", "PostgreSQL", "React Native", "Flutter"]],
    ],
    "Nasıl çalışırım",
    [["Kullanıcıdan başlarım", "Her ekranı onu kullanacak kişinin gözünden değerlendiririm."], ["Okunur kod yazarım", "Yarın bu kodu açacak ekip arkadaşım rahatça anlayabilmeli."], ["Öğrenmeyi sürdürürüm", "Yeni bir aracı küçük bir projede deneyerek öğrenirim."]],
  ),
  en: build(
    "About me",
    "I'm Fatih Emre Yüce. I study software engineering in Istanbul and work as a full-stack developer at CollbrAİ. Here is how I got here, in four chapters.",
    [
      ["High school", "Adem Ceylan Final Technical College · Kocaeli", "Foundations", ["I started with a software-focused IT education, where I learned the basics of programming and web development.", "Algorithmic thinking and steady work habits also come from those years."], ["HTML/CSS", "JavaScript", "Web Development"]],
      ["Internship", "Albilgi · June 2022 – August 2024", "Inside the machine", ["During high school I interned on the hardware side: computer setup, fault diagnosis, maintenance and technical support.", "It is where I got used to narrowing a problem down step by step."], ["Hardware", "Diagnostics", "Technical Support"]],
      ["University", "Istanbul Gedik University · 2024 – 2028", "The engineering side", ["I began studying software engineering: data structures, algorithms, object-oriented programming and software architecture.", "Alongside interfaces, I am going deeper into backend and databases."], ["Algorithms", "Data Structures", "Architecture", "OOP"]],
      ["CollbrAİ", "CollbrAİ · January 2026 – present", "From idea to product", ["At CollbrAİ I work on the frontend and backend of web applications.", "I also build my own products for web, mobile and desktop:"], ["React", "Next.js", "NestJS", "PostgreSQL", "React Native", "Flutter"]],
    ],
    "How I work",
    [["I start with the user", "I judge every screen through the eyes of the person who will use it."], ["I write readable code", "A teammate opening it tomorrow should understand it easily."], ["I keep learning", "I learn a new tool by trying it on a small project."]],
  ),
  de: build(
    "Über mich",
    "Ich bin Fatih Emre Yüce. Ich studiere Softwaretechnik in Istanbul und arbeite als Full-Stack-Entwickler bei CollbrAİ. Mein Weg dorthin in vier Kapiteln.",
    [
      ["Schule", "Adem Ceylan Final Technical College · Kocaeli", "Grundlagen", ["Angefangen habe ich mit einer softwareorientierten IT-Ausbildung, in der ich Programmierung und Webentwicklung gelernt habe.", "Auch algorithmisches Denken und regelmäßiges Arbeiten stammen aus dieser Zeit."], ["HTML/CSS", "JavaScript", "Webentwicklung"]],
      ["Praktikum", "Albilgi · Juni 2022 – August 2024", "Im Inneren der Maschine", ["Während der Schulzeit habe ich ein Hardware-Praktikum gemacht: Einrichtung, Fehlersuche, Wartung und technischer Support.", "Dort habe ich geübt, ein Problem Schritt für Schritt einzugrenzen."], ["Hardware", "Fehlersuche", "Technischer Support"]],
      ["Studium", "Gedik-Universität Istanbul · 2024 – 2028", "Die Ingenieursseite", ["Ich studiere Softwaretechnik: Datenstrukturen, Algorithmen, objektorientierte Programmierung und Softwarearchitektur.", "Neben Oberflächen vertiefe ich mich in Backend und Datenbanken."], ["Algorithmen", "Datenstrukturen", "Architektur", "OOP"]],
      ["CollbrAİ", "CollbrAİ · Januar 2026 – heute", "Von der Idee zum Produkt", ["Bei CollbrAİ arbeite ich am Frontend und Backend von Webanwendungen.", "Außerdem baue ich eigene Produkte für Web, Mobil und Desktop:"], ["React", "Next.js", "NestJS", "PostgreSQL", "React Native", "Flutter"]],
    ],
    "So arbeite ich",
    [["Ich beginne beim Nutzer", "Jeden Bildschirm beurteile ich aus Sicht der Person, die ihn nutzt."], ["Ich schreibe lesbaren Code", "Wer ihn morgen öffnet, soll ihn leicht verstehen."], ["Ich lerne weiter", "Neue Werkzeuge lerne ich an kleinen Projekten."]],
  ),
  ja: build(
    "自己紹介",
    "Fatih Emre Yüceです。イスタンブールでソフトウェア工学を学びながら、CollbrAİでフルスタック開発者として働いています。これまでの歩みを4つの章で紹介します。",
    [
      ["高校", "Adem Ceylan Final Technical College · コジャエリ", "基礎づくり", ["ソフトウェアを中心とした情報教育から始め、プログラミングとWeb開発の基礎を学びました。", "論理的に考える力と、こつこつ取り組む習慣もこの時期に身につきました。"], ["HTML/CSS", "JavaScript", "Web開発"]],
      ["実習", "Albilgi · 2022年6月 – 2024年8月", "機械の中身", ["高校時代にハードウェアの実習を行い、セットアップ、故障診断、保守、技術サポートを担当しました。", "問題を一つずつ絞り込んで解決する姿勢が身につきました。"], ["ハードウェア", "故障診断", "技術サポート"]],
      ["大学", "イスタンブール・ゲディク大学 · 2024 – 2028", "工学としての開発", ["ソフトウェア工学を専攻し、データ構造、アルゴリズム、オブジェクト指向、ソフトウェア設計を学んでいます。", "画面だけでなく、バックエンドとデータベースの理解も深めています。"], ["アルゴリズム", "データ構造", "設計", "OOP"]],
      ["CollbrAİ", "CollbrAİ · 2026年1月 – 現在", "アイデアから製品へ", ["CollbrAİでWebアプリのフロントエンドとバックエンドを開発しています。", "あわせて、Web、モバイル、デスクトップ向けの自分の製品も作っています。"], ["React", "Next.js", "NestJS", "PostgreSQL", "React Native", "Flutter"]],
    ],
    "仕事の進め方",
    [["使う人から考える", "すべての画面を、使う人の目線で確かめます。"], ["読みやすいコードを書く", "明日それを開く仲間が、すぐ理解できるようにします。"], ["学び続ける", "新しい道具は、小さなプロジェクトで試して覚えます。"]],
  ),
};
