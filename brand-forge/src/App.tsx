import { MotionConfig } from "framer-motion";
import { Cursor } from "./components/Cursor";
import { Nav } from "./components/Nav";
import { SmoothScroll } from "./lib/scroll";
import { Approach } from "./sections/Approach";
import { Contact } from "./sections/Contact";
import { Footer } from "./sections/Footer";
import { Hero } from "./sections/Hero";
import { Intro } from "./sections/Intro";
import { Services } from "./sections/Services";
import { Why } from "./sections/Why";
import { Work } from "./sections/Work";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <Nav />
        <main className="isolate">
          <Hero />
          <Intro />
          <Services />
          <Work />
          <Approach />
          <Why />
          <Contact />
        </main>
        <Footer />
        <Cursor />
      </SmoothScroll>
    </MotionConfig>
  );
}
