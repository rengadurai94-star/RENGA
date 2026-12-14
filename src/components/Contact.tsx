"use client";

import { useRef, useState } from "react";
import ArtImage from "./ArtImage";
import { brand, contact } from "@/content/site";
import { validateEnquiry, type FieldErrors } from "@/lib/enquiry";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { buildReveal, showRevealed } from "@/lib/reveal";
import { useScrollState } from "./ScrollProvider";

type Status = "idle" | "sending" | "sent" | "error" | "preview";

/** Static prototype build (no server): the form validates but never sends. */
const STATIC_PREVIEW = process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1";

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [projectType, setProjectType] = useState<string>("");
  const [timeline, setTimeline] = useState<string>("");
  const { scrollTo } = useScrollState();

  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
        (ctx) => {
          if (!ctx.conditions?.motion) {
            showRevealed(el);
            return;
          }
          el.querySelectorAll<HTMLElement>("[data-reveal-group]").forEach((g) => {
            const tl = buildReveal(g);
            ScrollTrigger.create({ trigger: g, start: "top 85%", onEnter: () => tl.play(), onLeaveBack: () => tl.reverse() });
          });
          gsap.fromTo(
            el.querySelector(".contact-photo"),
            { yPercent: -12, scale: 1.15 },
            { yPercent: 0, scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top top", scrub: true } },
          );
        },
      );
    },
    { scope: root },
  );

  // Drop a field's error as soon as the visitor edits it.
  function clearError(e: React.FormEvent<HTMLFormElement>) {
    const name = (e.target as HTMLInputElement).name as keyof FieldErrors;
    if (!name || !errors[name]) return;
    setErrors((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const fd = new FormData(e.currentTarget);
    const payload = { ...Object.fromEntries(fd.entries()), projectType, timeline };
    const { errors: errs } = validateEnquiry(payload);
    setErrors(errs);
    setServerError("");
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (STATIC_PREVIEW) {
      setStatus("preview");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        setStatus("sent");
        form.current?.reset();
        setProjectType("");
        setTimeline("");
      } else {
        if (json.errors) {
          setErrors(json.errors);
          setServerError("Please check the highlighted fields.");
        } else {
          setServerError(`We couldn't send your enquiry just now. Please email ${contact.email}.`);
        }
        setStatus("error");
      }
    } catch {
      setServerError(`We couldn't send your enquiry just now. Please email ${contact.email}.`);
      setStatus("error");
    }
  }

  const err = (k: keyof FieldErrors) =>
    errors[k] ? (
      <span id={`${k}-error`} className="mt-2 block text-[0.8rem] text-[#e9b6a3]">
        {errors[k]}
      </span>
    ) : null;

  return (
    <section
      ref={root}
      id={contact.id}
      aria-label={contact.title}
      data-theme="dark"
      className="relative z-10 flex min-h-screen flex-col overflow-hidden bg-ink text-bone"
    >
      <div aria-hidden className="absolute inset-0 overflow-hidden">
        <div className="contact-photo grain absolute inset-0">
          <ArtImage image={contact.image} />
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, rgba(18,16,14,.86) 0%, rgba(18,16,14,.66) 48%, rgba(18,16,14,.4) 100%), linear-gradient(to top, rgba(18,16,14,.7) 0%, rgba(18,16,14,0) 40%)",
          }}
        />
      </div>

      <div className="relative grid flex-1 grid-cols-1 gap-14 pb-16 pl-[var(--gutter)] pr-[var(--gutter)] lg:pr-[calc(var(--gutter)+4.25rem)] pt-[calc(4.5rem+10vh)] lg:grid-cols-12 lg:gap-8 lg:pt-[calc(4.5rem+12vh)]">
        <div data-reveal-group className="flex flex-col lg:col-span-6">
          <div className="mb-8 flex items-center gap-4">
            <span data-reveal="fade" className="eyebrow num">
              {contact.index}
            </span>
            <span data-reveal="rule" className="block h-px w-16 bg-bone/60 md:w-24" />
            <span data-reveal="fade" className="eyebrow">
              Contact
            </span>
          </div>
          <h2 data-reveal="lines" className="display text-[clamp(3.4rem,8.6vw,9.6rem)]">
            {contact.lines.map((l) => (
              <span key={l} className="line-mask">
                <span>{l}</span>
              </span>
            ))}
          </h2>
          <p data-reveal="fade" className="mt-8 max-w-[38ch] text-[1.05rem] leading-relaxed text-bone/80">
            {contact.intro}
          </p>
          <dl data-reveal="fade" className="mt-10 grid max-w-md grid-cols-1 gap-5 text-[0.95rem] sm:grid-cols-2">
            <div>
              <dt className="micro mb-2 text-bone/50">Email</dt>
              <dd>
                <a className="border-b border-bone/30 pb-0.5 transition-colors hover:border-bone" href={`mailto:${contact.email}`}>
                  {contact.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="micro mb-2 text-bone/50">Telephone</dt>
              <dd>
                <a className="border-b border-bone/30 pb-0.5 transition-colors hover:border-bone" href={`tel:${contact.phone.replace(/\s/g, "")}`}>
                  {contact.phone}
                </a>
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="micro mb-2 text-bone/50">Studio</dt>
              <dd className="text-bone/80">{contact.studio}</dd>
            </div>
          </dl>
        </div>

        <div data-reveal-group className="lg:col-span-5 lg:col-start-8">
          {status === "sent" || status === "preview" ? (
            <div role="status" className="flex h-full flex-col justify-center gap-6 py-10">
              <span className="block h-px w-16 bg-bone/60" />
              {status === "sent" ? (
                <>
                  <p className="text-[clamp(1.8rem,3vw,2.8rem)] font-extralight leading-tight tracking-[-0.03em]">
                    Thank you. Your enquiry is with the studio.
                  </p>
                  <p className="max-w-[40ch] text-bone/75">We&rsquo;ll be in touch within two working days to arrange a first conversation.</p>
                </>
              ) : (
                <>
                  <p className="text-[clamp(1.8rem,3vw,2.8rem)] font-extralight leading-tight tracking-[-0.03em]">
                    Your enquiry is complete, but it has not been sent.
                  </p>
                  <p className="max-w-[40ch] text-bone/75">
                    This prototype link can&rsquo;t send messages. On the live site, the enquiry goes straight to the studio.
                  </p>
                </>
              )}
              <button type="button" onClick={() => setStatus("idle")} className="eyebrow self-start border-b border-bone/40 pb-1">
                {status === "sent" ? "Send another enquiry" : "Back to the form"}
              </button>
            </div>
          ) : (
            <form ref={form} noValidate onSubmit={onSubmit} onInput={clearError} data-reveal="fade" className="flex flex-col gap-7" aria-describedby="form-status">
              <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
                <label className="block">
                  <span className="micro text-bone/60">Name *</span>
                  <input name="name" autoComplete="name" className="field" placeholder="Your name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} />
                  {err("name")}
                </label>
                <label className="block">
                  <span className="micro text-bone/60">Email *</span>
                  <input name="email" type="email" autoComplete="email" inputMode="email" className="field" placeholder="you@example.com" aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} />
                  {err("email")}
                </label>
                <label className="block">
                  <span className="micro text-bone/60">Phone</span>
                  <input name="phone" type="tel" autoComplete="tel" className="field" placeholder="Optional" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "phone-error" : undefined} />
                  {err("phone")}
                </label>
                <label className="block">
                  <span className="micro text-bone/60">Location</span>
                  <input name="location" autoComplete="address-level2" className="field" placeholder="City / site" />
                </label>
              </div>

              <fieldset>
                <legend className="micro mb-3 text-bone/60">Project</legend>
                <div className="flex flex-wrap gap-2">
                  {contact.projectTypes.map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={projectType === t}
                      onClick={() => setProjectType((v) => (v === t ? "" : t))}
                      className={`rounded-full border px-4 py-2 text-[0.85rem] transition-colors duration-300 ${
                        projectType === t ? "border-bone bg-bone text-ink" : "border-bone/30 text-bone/85 hover:border-bone/70"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="micro mb-3 text-bone/60">Timeline</legend>
                <div className="flex flex-wrap gap-2">
                  {contact.timelines.map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={timeline === t}
                      onClick={() => setTimeline((v) => (v === t ? "" : t))}
                      className={`rounded-full border px-4 py-2 text-[0.85rem] transition-colors duration-300 ${
                        timeline === t ? "border-bone bg-bone text-ink" : "border-bone/30 text-bone/85 hover:border-bone/70"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="block">
                <span className="micro text-bone/60">About the project *</span>
                <textarea name="message" rows={3} className="field" placeholder="The space, the way you live, what you hope it becomes." aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-error" : undefined} />
                {err("message")}
              </label>

              {/* honeypot */}
              <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
                <label>
                  Company
                  <input name="company" tabIndex={-1} autoComplete="off" />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-6 pt-2">
                <p id="form-status" aria-live="polite" className="text-[0.85rem] text-[#e9b6a3]">
                  {serverError}
                </p>
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="group ml-auto flex items-center gap-4 rounded-full bg-bone py-4 pl-7 pr-5 text-[0.8rem] font-medium uppercase tracking-[0.2em] text-ink transition-colors duration-300 hover:bg-sand disabled:opacity-60"
                >
                  {status === "sending" ? "Sending…" : "Send enquiry"}
                  <span aria-hidden className="relative block h-px w-8 overflow-hidden bg-ink/30">
                    <span className="absolute inset-0 -translate-x-full bg-ink transition-transform duration-700 ease-[var(--ease-out)] group-hover:translate-x-0" />
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      <footer className="relative flex flex-col gap-4 border-t border-bone/15 py-6 pl-[var(--gutter)] pr-[var(--gutter)] lg:pr-[calc(var(--gutter)+4.25rem)] text-bone/60 sm:flex-row sm:items-center sm:justify-between">
        <span className="micro">
          © {new Date().getFullYear()} {brand.name} {brand.descriptor}
        </span>
        <span className="micro hidden md:inline">{brand.tagline}</span>
        <button type="button" onClick={() => scrollTo("home")} className="micro group flex items-center gap-3 self-start hover:text-bone sm:self-auto">
          Back to the entrance
          <span aria-hidden className="transition-transform duration-500 group-hover:-translate-y-0.5">↑</span>
        </button>
      </footer>
    </section>
  );
}
