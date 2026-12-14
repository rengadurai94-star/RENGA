import ScrollProvider from "@/components/ScrollProvider";
import SiteHeader from "@/components/SiteHeader";
import SectionIndicator, { SectionCounter } from "@/components/SectionIndicator";
import Hero from "@/components/Hero";
import SpaceChapter from "@/components/SpaceChapter";
import About from "@/components/About";
import Projects from "@/components/Projects";
import Services from "@/components/Services";
import Contact from "@/components/Contact";
import { spaces } from "@/content/site";

export default function Home() {
  return (
    <ScrollProvider>
      <a
        href="#main"
        className="micro fixed left-[var(--gutter)] top-3 z-[80] -translate-y-24 bg-bone px-4 py-3 text-ink transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <SiteHeader />
      <SectionIndicator />
      <SectionCounter />
      <main id="main" tabIndex={-1} className="outline-none">
        {/* 01 — the entrance, then 02–08: the house, room by room */}
        <Hero />
        {spaces.map((space) => (
          <SpaceChapter key={space.id} space={space} />
        ))}
        {/* 09–12 */}
        <About />
        <Projects />
        <Services />
        <Contact />
      </main>
    </ScrollProvider>
  );
}
