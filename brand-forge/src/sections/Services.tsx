import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Label } from "../components/Label";
import { MaskLines, ease } from "../components/Reveal";
import { img, services } from "../data/site";

export function Services() {
  const [on, setOn] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const s = services[on];

  // Without a mouse, the service nearest the middle of the screen is the active one.
  useEffect(() => {
    if (matchMedia("(hover: hover)").matches) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setOn(Number((e.target as HTMLElement).dataset.i))), { rootMargin: "-42% 0px -52% 0px" });
    list.current?.querySelectorAll("[data-i]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="services" tabIndex={-1} className="relative bg-volt outline-none">
      <div className="gutter py-[clamp(90px,10vw,170px)]">
        <div className="grid gap-8 md:grid-cols-12 md:gap-6">
          <Label className="md:col-span-3 md:pt-2">Services</Label>
          <MaskLines className="display text-[13vw] md:col-span-9 md:text-[6.6vw]" lines={["What we bring", "to the table."]} lineClass={(i) => (i ? "md:pl-[1.4em]" : "")} />
        </div>

        <div className="mt-[12vw] grid gap-2 md:gap-6 md:mt-[8vw] md:grid-cols-12">
          <ul ref={list} className="display md:col-span-9">
            {services.map((v, i) => (
              <li key={v.title} data-i={i}>
                <button onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)} aria-pressed={on === i}
                  className="block w-full py-[0.14em] md:py-[0.055em] text-left text-[7.7vw] uppercase leading-[0.9] tracking-[-0.065em] outline-offset-0 md:text-[5.15vw]">
                  <motion.span className="block" initial={false} animate={{ x: on === i ? "0.42em" : "0em", color: on === i ? "#ffffff" : "#050505" }} transition={{ x: { duration: 0.7, ease }, color: { duration: 0.2 } }}>{v.title}</motion.span>
                </button>
              </li>
            ))}
          </ul>
          <div className="order-first md:order-none md:col-span-3">
            <div className="md:sticky md:top-[16vh]">
              <div className="relative aspect-[16/10] overflow-hidden bg-ink md:aspect-[4/5]">
                <AnimatePresence initial={false}>
                  <motion.img key={s.title} src={img(s.image)} alt="" className={`absolute inset-0 h-full w-full bg-ink ${s.fit === "contain" ? "object-contain p-[8%]" : "object-cover"}`}
                    initial={{ clipPath: "inset(100% 0% 0% 0%)", scale: 1.25 }} animate={{ clipPath: "inset(0% 0% 0% 0%)", scale: 1 }} exit={{ scale: 0.98 }} transition={{ duration: 0.8, ease }} />
                </AnimatePresence>
              </div>
              <div className="mt-5 min-h-[6.5em]" aria-live="polite">
                <motion.p key={s.title} className="body-lg !leading-[1.3]" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>{s.text}</motion.p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div aria-hidden className="hidden">{services.map((v) => <img key={v.image} src={img(v.image)} alt="" loading="lazy" />)}</div>
    </section>
  );
}
