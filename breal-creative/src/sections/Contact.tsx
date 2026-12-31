import { AnimatePresence, motion } from 'framer-motion'
import { useState, type FormEvent } from 'react'
import { Dot } from '../components/Dot'
import { Line, Rise } from '../components/Headline'
import { Magnetic } from '../components/Magnetic'
import { CONTACT, SERVICES } from '../data/site'
import { emptyEnquiry, loadDraft, saveDraft, sendEnquiry, type Enquiry } from '../lib/enquiry'
import { FORGE, useDesktop } from '../lib/motion'

type Errors = Partial<Record<keyof Enquiry, string>>
type Status = 'idle' | 'sending' | 'sent' | 'prototype' | 'failed'

const OPTIONS = SERVICES.map((s) => s.lines.join(' '))
const validEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())

function check(e: Enquiry): Errors {
  const errors: Errors = {}
  if (!e.name.trim()) errors.name = 'Tell us what to call you.'
  if (!validEmail(e.email)) errors.email = 'Enter an email address we can reply to.'
  if (!e.services.length) errors.services = 'Pick at least one. Best guess is fine.'
  if (e.project.trim().length < 10) errors.project = 'Give us a sentence or two about the project.'
  return errors
}

const label = 'block text-[1.0625rem] font-semibold text-ash transition-colors group-focus-within:text-gold'
const input = 'block w-full border-b-[3px] border-white/25 bg-transparent py-3 text-[clamp(1.5rem,2.7vw,2.6rem)] leading-tight font-semibold tracking-[-0.03em] text-white outline-none transition-colors placeholder:text-white/22 focus:border-gold aria-invalid:border-white'

function Problem({ id, children }: { id: string; children?: string }) {
  return children ? (
    <p id={id} className="barred pt-3 font-semibold">
      {children}
    </p>
  ) : null
}

/** The dot is the button. It gains weight with every answer until the idea is big enough to send. */
export function Contact() {
  const desktop = useDesktop()
  const [form, setForm] = useState(loadDraft)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>('idle')

  const done = [form.name.trim(), validEmail(form.email), form.company.trim(), form.services.length, form.project.trim().length >= 10].filter(Boolean).length
  const size = desktop ? 132 + done * 46 : 116 + done * 20

  const update = (patch: Partial<Enquiry>) => {
    const next = { ...form, ...patch }
    setForm(next)
    saveDraft(next)
    const key = Object.keys(patch)[0] as keyof Enquiry
    if (errors[key]) setErrors({ ...errors, [key]: undefined })
  }
  const toggle = (option: string) => update({ services: form.services.includes(option) ? form.services.filter((s) => s !== option) : [...form.services, option] })

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const found = check(form)
    setErrors(found)
    const first = (['name', 'email', 'services', 'project'] as const).find((key) => found[key])
    if (first) return document.getElementById(`field-${first}`)?.focus()
    const trap = String(new FormData(event.currentTarget).get('_gotcha') ?? '')
    setStatus('sending')
    try {
      setStatus(await sendEnquiry(form, trap))
      setForm(emptyEnquiry)
      saveDraft(null)
    } catch {
      setStatus('failed')
    }
  }

  const finished = status === 'sent' || status === 'prototype'
  const text = (key: 'name' | 'email' | 'company') => ({ id: `field-${key}`, name: key, value: form[key], onChange: (e: React.ChangeEvent<HTMLInputElement>) => update({ [key]: e.target.value }), 'aria-invalid': Boolean(errors[key]), 'aria-describedby': errors[key] ? `error-${key}` : undefined, className: input })

  return (
    <section id="contact" data-surface="black" className="relative overflow-x-clip bg-black px-gutter pt-[20vh] pb-[16vh]" aria-labelledby="contact-title">
      <h2 id="contact-title" className="display text-[13.6vw] lg:text-[11.9vw]">
        <span className="sr-only">Your next big idea starts here.</span>
        <span aria-hidden>
          <Line>Your next</Line>
          <Line delay={0.08} className="lg:ml-[7.5vw]">
            big idea
          </Line>
          {desktop ? (
            <Line delay={0.16}>
              starts here
              <Dot />
            </Line>
          ) : (
            <>
              <Line delay={0.16}>starts</Line>
              <Line delay={0.24}>
                here
                <Dot />
              </Line>
            </>
          )}
        </span>
      </h2>

      <div className="mt-[12vh] lg:grid lg:grid-cols-12 lg:gap-x-6">
        <AnimatePresence mode="wait" initial={false}>
          {finished ? (
            <motion.div key="done" role="status" className="min-h-[60vh] lg:col-span-12" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="bg-gold p-[clamp(1.5rem,5vw,5rem)] text-black" data-surface="gold" data-ignore-nav>
                <p className="display text-[clamp(2.6rem,9vw,9rem)]">
                  <Line play>That’s a start</Line>
                </p>
                <p className="mt-8 max-w-[44ch] text-xl leading-snug font-medium">
                  {status === 'sent' ? 'Your idea has landed. We will read it properly and write back.' : 'The form works, but this prototype is not connected to an inbox yet, so nothing was sent. Add a form endpoint and messages will arrive for real.'}
                </p>
                <button type="button" onClick={() => setStatus('idle')} className="mt-10 bg-black px-6 py-4 font-bold text-white uppercase">
                  Write another
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.form key="form" noValidate onSubmit={submit} className="contents" exit={{ opacity: 0 }}>
              <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
              <div className="space-y-12 lg:col-span-8">
                <div className="grid gap-12 lg:grid-cols-2 lg:gap-6">
                  <Rise className="group">
                    <label htmlFor="field-name" className={label}>Name</label>
                    <input type="text" autoComplete="name" placeholder="Your name" {...text('name')} />
                    <Problem id="error-name">{errors.name}</Problem>
                  </Rise>
                  <Rise className="group" delay={0.06}>
                    <label htmlFor="field-email" className={label}>Email</label>
                    <input type="email" autoComplete="email" inputMode="email" placeholder="you@company.com" {...text('email')} />
                    <Problem id="error-email">{errors.email}</Problem>
                  </Rise>
                </div>
                <Rise className="group">
                  <label htmlFor="field-company" className={label}>
                    Company <span className="font-normal">(optional)</span>
                  </label>
                  <input type="text" autoComplete="organization" placeholder="Where the idea lives" {...text('company')} />
                </Rise>
                <Rise>
                  <fieldset aria-describedby={errors.services ? 'error-services' : undefined}>
                    <legend className="text-[1.0625rem] font-semibold text-ash">Service required</legend>
                    <div className="mt-5 flex flex-wrap gap-x-7 gap-y-1">
                      {OPTIONS.map((option, i) => {
                        const on = form.services.includes(option)
                        return (
                          <label key={option} className={`flex min-h-11 cursor-pointer items-center gap-3 text-[clamp(1.15rem,1.75vw,1.65rem)] font-semibold tracking-[-0.02em] transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-gold ${on ? 'text-gold' : 'text-white hover:text-gold'}`}>
                            <input id={i === 0 ? 'field-services' : undefined} type="checkbox" className="sr-only" checked={on} onChange={() => toggle(option)} />
                            <span aria-hidden className="relative size-4 rounded-full border-2 border-current">
                              <motion.span className="absolute -inset-0.5 rounded-full bg-gold" initial={false} animate={{ scale: on ? 1 : 0 }} transition={{ type: 'spring', stiffness: 500, damping: 22 }} />
                            </span>
                            {option}
                          </label>
                        )
                      })}
                    </div>
                    <Problem id="error-services">{errors.services}</Problem>
                  </fieldset>
                </Rise>
                <Rise className="group">
                  <label htmlFor="field-project" className={label}>Project description</label>
                  <textarea id="field-project" name="project" rows={4} placeholder="What are you making, and what should it change?" value={form.project} onChange={(e) => update({ project: e.target.value })} aria-invalid={Boolean(errors.project)} aria-describedby={errors.project ? 'error-project' : undefined} className={`${input} resize-y`} />
                  <Problem id="error-project">{errors.project}</Problem>
                </Rise>
              </div>

              <div className="mt-14 lg:col-span-4 lg:mt-0">
                <div className="flex min-h-[15rem] flex-col items-center justify-center lg:sticky lg:top-[18svh] lg:min-h-[24rem]">
                  <Magnetic strength={0.22}>
                    <motion.button type="submit" disabled={status === 'sending'} className="grid place-items-center rounded-full bg-gold text-center text-black uppercase" initial={false} animate={{ width: size, height: size }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.94 }} transition={{ type: 'spring', stiffness: 260, damping: 17 }}>
                      <motion.span className="display" initial={false} animate={{ fontSize: desktop ? 24 + done * 8 : 22 + done * 3.4 }} transition={{ duration: 0.6, ease: FORGE }}>
                        {status === 'sending' ? 'Sending' : 'Send it'}
                      </motion.span>
                    </motion.button>
                  </Magnetic>
                  <p role="status" className="mt-6 min-h-12 text-center text-ash">
                    {status === 'failed' ? `That did not send. Try again, or email ${CONTACT.email}.` : done === 5 ? 'Now that is a big idea.' : 'It grows as you fill it in.'}
                  </p>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
