import { AnimatePresence, LayoutGroup, MotionConfig } from 'framer-motion'
import { useCallback, useState } from 'react'
import { Cursor } from './components/Cursor'
import { Nav } from './components/Nav'
import { Preloader } from './components/Preloader'
import { SmoothScroll } from './lib/scroll'
import { About } from './sections/About'
import { Contact } from './sections/Contact'
import { Footer } from './sections/Footer'
import { Hero } from './sections/Hero'
import { Philosophy } from './sections/Philosophy'
import { Process } from './sections/Process'
import { Services } from './sections/Services'
import { Work } from './sections/Work'

export default function App() {
  const [ready, setReady] = useState(false)
  const begin = useCallback(() => setReady(true), [])

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <LayoutGroup>
          <AnimatePresence>{!ready && <Preloader key="preloader" onDone={begin} />}</AnimatePresence>
          <Nav ready={ready} />
        </LayoutGroup>
        <main>
          <Hero ready={ready} />
          <About />
          <Services />
          <Work />
          <Philosophy />
          <Process />
          <Contact />
        </main>
        <Footer />
        <Cursor />
      </SmoothScroll>
    </MotionConfig>
  )
}
