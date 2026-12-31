import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "../components/Button";
import { MaskLines, ease } from "../components/Reveal";
import { site } from "../data/site";

type Form = { name: string; email: string; company: string; brief: string };
const EMPTY: Form = { name: "", email: "", company: "", brief: "" };
const KEY = "brand-forge-enquiry";

const load = (): Form => { try { return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(KEY) ?? "{}") }; } catch { return EMPTY; } };

function check(f: Form) {
  const e: Partial<Form> = {};
  if (!f.name.trim()) e.name = "Tell us who to reply to.";
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = "Enter an email address like name@company.com.";
  if (f.brief.trim().length < 10) e.brief = "Add a sentence or two about the project.";
  return e;
}

export function Contact() {
  const [f, setF] = useState<Form>(load);
  const [err, setErr] = useState<Partial<Form>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "preview" | "failed">("idle");

  useEffect(() => { try { sessionStorage.setItem(KEY, JSON.stringify(f)); } catch { /* drafts are a convenience */ } }, [f]);

  const set = (k: keyof Form, v: string) => { setF((o) => ({ ...o, [k]: v })); setErr((o) => ({ ...o, [k]: undefined })); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const bad = check(f);
    setErr(bad);
    const first = Object.keys(bad)[0];
    if (first) return document.getElementById(`f-${first}`)?.focus();
    if (!site.formEndpoint) return setState("preview");
    setState("sending");
    try {
      const r = await fetch(site.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(f) });
      if (!r.ok) throw new Error(String(r.status));
      setState("sent"); setF(EMPTY);
    } catch { setState("failed"); }
  };

  const field = (k: keyof Form, label: string, opt: { type?: string; auto?: string; area?: boolean; optional?: boolean } = {}) => {
    const props = {
      id: `f-${k}`, name: k, value: f[k], autoComplete: opt.auto, "aria-invalid": !!err[k], "aria-describedby": err[k] ? `e-${k}` : undefined, placeholder: " ",
      onChange: (e: { target: { value: string } }) => set(k, e.target.value),
      className: "peer block w-full resize-none border-0 border-b-2 border-white/45 bg-transparent pb-3 pt-9 !text-[clamp(20px,1.7vw,28px)] font-medium tracking-[-0.035em] outline-none transition-colors focus:border-white aria-[invalid=true]:border-ink",
    };
    return (
      <div className={`relative ${opt.area ? "md:col-span-2" : ""}`}>
        {opt.area ? <textarea rows={3} {...props} /> : <input type={opt.type ?? "text"} {...props} />}
        <label htmlFor={`f-${k}`} className="pointer-events-none absolute left-0 top-9 origin-left text-[clamp(20px,1.7vw,28px)] font-medium tracking-[-0.035em] transition-transform duration-500 ease-forge peer-focus:-translate-y-8 peer-focus:scale-[0.62] peer-[:not(:placeholder-shown)]:-translate-y-8 peer-[:not(:placeholder-shown)]:scale-[0.62]">
          {label}{opt.optional && " (optional)"}
        </label>
        {err[k] && <p id={`e-${k}`} className="mt-2 text-[15px] font-medium">{err[k]}</p>}
      </div>
    );
  };

  const done = state === "sent" || state === "preview";

  return (
    <section id="contact" tabIndex={-1} className="gutter relative bg-volt pb-[clamp(80px,8vw,140px)] pt-[clamp(100px,11vw,190px)] outline-none">
      <MaskLines className="display text-[12vw] md:text-[12.6vw]" lines={["Let's build", "something", "unforgettable."]} lineClass={(i) => (i === 1 ? "text-right" : "")} />
      <div className="mt-[16vw] grid gap-14 md:mt-[8vw] md:grid-cols-12 md:gap-6">
        <div className="flex flex-col justify-between gap-10 md:col-span-4">
          <p className="body-lg max-w-[22em]">Tell us what you are making and what should happen when people see it. We'll come back with questions, a first thought and a time to talk.</p>
          <div>
            <a href={`mailto:${site.email}`} className="group inline-flex items-center gap-2 text-[clamp(20px,1.8vw,30px)] font-medium tracking-[-0.045em]">
              <span className="bg-[linear-gradient(#fff,#fff)] bg-[length:100%_2px] bg-[position:0_100%] bg-no-repeat pb-1 transition-[background-size] duration-500 ease-forge group-hover:bg-[length:0%_2px]">{site.email}</span>
            </a>
            <ul className="mt-6 flex flex-wrap gap-x-7 gap-y-1">
              {site.socials.map((s) => (
                <li key={s.label}><a href={s.href} target="_blank" rel="noreferrer" className="group flex min-h-11 items-center gap-1 text-[17px] tracking-[-0.02em]">{s.label}<ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-forge group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden /></a></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="md:col-span-7 md:col-start-6" aria-live="polite">
          {done ? (
            <motion.div className="flex min-h-[30rem] flex-col items-start justify-between bg-ink p-8 md:p-12" initial={{ clipPath: "inset(0% 0% 100% 0%)" }} animate={{ clipPath: "inset(0% 0% 0% 0%)" }} transition={{ duration: 0.9, ease }}>
              <h3 className="display text-[clamp(44px,5.6vw,100px)]">{state === "sent" ? "Message sent." : "Looks good."}</h3>
              <p className="body-lg mb-8 mt-6 max-w-[30em] text-[#c4c4c4]">{state === "sent" ? "Thank you. We'll reply to the address you gave us." : "Your enquiry is complete, but this is a prototype and the form isn't connected to an inbox yet, so nothing was sent."}</p>
              <Button tone="white" onClick={() => setState("idle")}>{state === "sent" ? "Send another" : "Back to the form"}</Button>
            </motion.div>
          ) : (
            <form onSubmit={submit} noValidate className="grid gap-x-6 gap-y-7 md:grid-cols-2">
              {field("name", "Name", { auto: "name" })}
              {field("email", "Email", { type: "email", auto: "email" })}
              <div className="md:col-span-2">{field("company", "Company", { auto: "organization", optional: true })}</div>
              {field("brief", "Project requirements", { area: true })}
              <div className="mt-3 md:col-span-2">
                <Button type="submit" tone="ink" disabled={state === "sending"}>{state === "sending" ? "Sending" : "Send enquiry"}</Button>
                {state === "failed" && <p className="mt-4 text-[16px] font-medium">That didn't go through. Your message is still here, so try again or email us at {site.email}.</p>}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
