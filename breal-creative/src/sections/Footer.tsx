import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { Logo } from '../brand/Logo'
import { Magnetic } from '../components/Magnetic'
import { CONTACT, NAV, TAGLINE_TEXT } from '../data/site'
import { scrollToSection } from '../lib/scroll'

const link = 'group relative inline-flex min-h-9 items-center'
const Underline = ({ children }: { children: ReactNode }) => (
  <span className="bg-[linear-gradient(#ffc43d,#ffc43d)] bg-[length:0%_3px] bg-[position:0_100%] bg-no-repeat pb-0.5 transition-[background-size] duration-500 ease-forge group-hover:bg-[length:100%_3px]">{children}</span>
)

export function Footer() {
  return (
    <footer data-surface="black" className="overflow-hidden bg-coal px-gutter pt-[14vh] pb-8">
      <Magnetic strength={0.08} className="max-w-full">
        <a href={`mailto:${CONTACT.email}`} className="block text-[clamp(1.55rem,5.6vw,6rem)] leading-none font-bold tracking-[-0.05em] break-words transition-colors duration-300 hover:text-gold">
          {CONTACT.email}
        </a>
      </Magnetic>

      <div className="mt-[9vh] grid grid-cols-2 gap-x-6 gap-y-10 font-semibold lg:grid-cols-12">
        <p className="col-span-2 text-[1.25rem] leading-snug tracking-[-0.01em] lg:col-span-5">
          {TAGLINE_TEXT.split('. ').map((part) => (
            <span key={part} className="block">
              {part.replace('.', '')}.
            </span>
          ))}
        </p>
        <nav aria-label="Footer" className="lg:col-span-2">
          <ul>
            {NAV.map(({ id, label }) => (
              <li key={id}>
                <a href={`#${id}`} onClick={(e) => (e.preventDefault(), scrollToSection(id))} className={link}>
                  <Underline>{label}</Underline>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="lg:col-span-2">
          {CONTACT.socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noreferrer" className={link}>
                <Underline>{s.label}</Underline>
              </a>
            </li>
          ))}
        </ul>
        <address className="col-span-2 text-ash not-italic lg:col-span-3">
          <span className="block py-1.5">{CONTACT.phone}</span>
          <span className="block py-1.5">{CONTACT.location}</span>
        </address>
      </div>

      <div className="mt-[10vh]">
        <Logo animate="view" playful className="w-full" />
      </div>

      <motion.div className="mt-10 flex flex-wrap items-center justify-between gap-4 text-ash">
        <p>© {new Date().getFullYear()} B.REAL CREATIVE</p>
        <button type="button" onClick={() => scrollToSection('home')} className={`${link} font-semibold text-white`}>
          <Underline>Back to top</Underline>
        </button>
      </motion.div>
    </footer>
  )
}
