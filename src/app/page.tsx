import { Header } from "@/components/Header";
import { HeroSection } from "@/components/hero/HeroSection";
import { JourneySection } from "@/components/journey/JourneySection";
import { ProjectsMorph } from "@/components/hero/ProjectsMorph";
import { HobbiesSection } from "@/components/HobbiesSection";
import { FAQSection } from "@/components/FAQSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Header />
      <main className="flex flex-1 flex-col">
        <HeroSection />
        <ProjectsMorph />
        <JourneySection />
        <HobbiesSection />
        <FAQSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
