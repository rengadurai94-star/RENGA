import ScrollProvider from "@/components/ScrollProvider";
import SiteHeader from "@/components/SiteHeader";
import SectionIndicator, { SectionCounter } from "@/components/SectionIndicator";
import Showcase from "@/components/Showcase";
import About from "@/components/About";
import Projects from "@/components/Projects";
import Services from "@/components/Services";
import Contact from "@/components/Contact";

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
        {/* 01–08: the entrance and the house, room by room, as one scroll-driven film */}
        <Showcase />
        {/* 09–12 */}
        <About />
        <Projects />
        <Services />
        <Contact />
      </main>
    </ScrollProvider>
  );
}
