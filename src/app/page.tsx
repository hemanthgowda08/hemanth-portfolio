"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Github, Linkedin, Mail, Copy, Check, FileText, UserCheck, ExternalLink, X } from "lucide-react";
import { profile, projects } from "@/data/profile";
import { S } from "@/lib/state";
import Terminal from "@/components/Terminal";
const Hero3D = dynamic(() => import("@/components/Hero3D"), { ssr: false });
const btn = "inline-flex items-center gap-2 border border-current px-5 py-3 text-sm font-medium transition hover:border-[#FF4A1C] hover:bg-[#FF4A1C] hover:text-black";
const link = { target: "_blank", rel: "noopener noreferrer" } as const;
const short: Record<string, string> = { folio: "Folio", shelter: "Shelter", saathi: "Saathi", mediai: "MediAI" };
const Split = ({ t }: { t: string }) => <>{t.split("").map((c, i) => <span key={i} className="inline-block overflow-hidden pb-[0.06em]"><span className="ch inline-block">{c === " " ? "\u00a0" : c}</span></span>)}</>;

function Boot({ done }: { done: () => void }) {
  const steps = ["INITIALIZING SYSTEM", "LOADING DIGITAL ENVIRONMENT", "SYSTEM ONLINE"];
  const [n, setN] = useState(1);
  useEffect(() => {
    const t = setInterval(() => setN((x) => x + 1), 550);
    return () => clearInterval(t);
  }, []);
  useEffect(() => { if (n > 4) done(); }, [n, done]);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-obsidian font-mono" role="status">
      <div className="text-silver">
        {steps.slice(0, n).map((s) => <p key={s}>{s}</p>)}
        {n > 3 && <p className="mt-4 text-3xl tracking-[0.3em] text-white">HEMANTH A S</p>}
      </div>
      <button onClick={done} className="absolute bottom-8 right-8 text-sm text-silver underline">Skip intro</button>
    </div>
  );
}

function Recruiter({ exit }: { exit: () => void }) {
  return (
    <main className="min-h-screen bg-[#ECE7DE] text-[#0A0A0A]"><div className="mx-auto max-w-3xl space-y-10 px-6 py-12">
      <header className="flex items-center gap-6">
                <div><h1 className="text-3xl font-semibold">{profile.name}</h1><p className="text-black/70">{profile.roles}</p><p className="text-sm text-black/70">{profile.location}</p></div>
      </header>
      <p>{profile.status} {profile.summary}</p>
      <section><h2 className="mb-2 text-xl font-semibold">Education</h2><p>{profile.education.degree}, {profile.education.school}, {profile.education.years}.</p></section>
      <section><h2 className="mb-2 text-xl font-semibold">Skills</h2>{Object.entries(profile.skills).map(([k, v]) => <p key={k} className="text-black/70"><b className="text-white">{k}:</b> {v.join(", ")}</p>)}</section>
      <section><h2 className="mb-2 text-xl font-semibold">Projects</h2><ul className="space-y-3">{projects.map((p) => <li key={p.id}><b>{p.title}</b> - {p.kind}. <a className="text-[#C2330C] underline" href={p.code} {...link}>Code</a>{p.demo && <> · <a className="text-[#C2330C] underline" href={p.demo} {...link}>Live demo</a></>}</li>)}</ul></section>
      <section><h2 className="mb-2 text-xl font-semibold">Resume and contact</h2>
        <div className="flex flex-wrap gap-3">{profile.resumes.map((r) => <a key={r.file} className={btn} href={r.file} download>{r.label} (PDF)</a>)}</div>
        <p className="mt-4 text-black/70">{profile.email}{profile.phone && ` · ${profile.phone}`}</p>
        <p><a className="text-[#C2330C] underline" href={profile.linkedin} {...link}>LinkedIn</a> · <a className="text-[#C2330C] underline" href={profile.github} {...link}>GitHub</a></p></section>
      <button onClick={exit} className={btn}>Back to immersive site</button>
    </div></main>
  );
}


function HUD() {
  const [p, setP] = useState(0), [sec, setSec] = useState("HOME");
  useEffect(() => {
    const f = () => { const m = document.documentElement.scrollHeight - innerHeight; setP(m > 0 ? scrollY / m : 0); let n = "HOME"; document.querySelectorAll<HTMLElement>("[data-name]").forEach((e) => { if (scrollY >= e.offsetTop - innerHeight / 2) n = e.dataset.name ?? n; }); setSec(n); };
    f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f);
  }, []);
  const c = "absolute h-5 w-5 border-white ";
  return (
    <div aria-hidden className="pointer-events-none fixed inset-3 z-30 font-mono text-[10px] text-white mix-blend-difference">
      <i className={c + "left-0 top-0 border-l border-t"} /><i className={c + "right-0 top-0 border-r border-t"} /><i className={c + "bottom-0 left-0 border-b border-l"} /><i className={c + "bottom-0 right-0 border-b border-r"} />
      <div className="absolute right-1 top-1/2 h-40 w-px -translate-y-1/2 bg-white/30"><div className="w-px bg-white" style={{ height: `${p * 100}%` }} /></div>
      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap">SYS ONLINE · SECTOR: {sec} · {Math.round(p * 100)}%</div>
    </div>
  );
}

export default function Page() {
  const [boot, setBoot] = useState(false), [recruiter, setRecruiter] = useState(false), [active, setActive] = useState("");
  const [res, setRes] = useState(0), [copied, setCopied] = useState(false), [time, setTime] = useState(""), [hover, setHover] = useState("");
  const panel = useRef<HTMLElement>(null);
  useEffect(() => { if (!sessionStorage.getItem("booted")) setBoot(true); }, []);
  useEffect(() => { S.open = setActive; return () => { S.open = () => {}; S.active = ""; }; }, []);
  useEffect(() => { S.active = active; if (active && panel.current) gsap.fromTo(panel.current, { xPercent: 100 }, { xPercent: 0, duration: 0.7, ease: "power3.out" }); }, [active]);
  useEffect(() => { const f = () => setTime(new Date().toLocaleTimeString()); f(); const t = setInterval(f, 1000); return () => clearInterval(t); }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive("");
      if (/input|textarea/i.test((e.target as HTMLElement).tagName) || e.metaKey || e.ctrlKey) return;
      if (e.key === "r") setRecruiter((v) => !v);
      if (e.key === "t") { document.getElementById("terminal")?.scrollIntoView(); setTimeout(() => document.getElementById("term-input")?.focus(), 300); }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, []);
  useEffect(() => {
    if (recruiter || boot) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from(".ch", { yPercent: 115, stagger: 0.05, duration: 1.2, ease: "expo.out" });
      const sc = (trigger: string, start: string, end: string) => ({ trigger, start, end, scrub: true });
      gsap.to("#bigname", { yPercent: -35, opacity: 0, ease: "none", scrollTrigger: sc("#about", "top bottom", "top 30%") });
      gsap.utils.toArray<HTMLElement>(".ptitle").forEach((el, i) => gsap.fromTo(el, { xPercent: i % 2 ? 22 : -22 }, { xPercent: 0, ease: "none", scrollTrigger: sc(el as unknown as string, "top bottom", "top 35%") }));
    });
    return () => ctx.revert();
  }, [boot, recruiter]);
  const finish = () => { sessionStorage.setItem("booted", "1"); setBoot(false); };
  const copy = async () => { try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { window.prompt("Copy email:", profile.email); } };
  if (recruiter) return <Recruiter exit={() => setRecruiter(false)} />;
  const ap = projects.find((p) => p.id === active);
  return (
    <>
      {boot && <Boot done={finish} />}
      <nav className="fixed inset-x-0 top-0 z-30 flex items-center justify-between px-10 py-6 font-mono text-xs text-white mix-blend-difference" aria-label="Main">
        <a href="#top">HEMANTH A S</a>
        <div className="flex items-center gap-5">
          {["about", "work", "skills", "terminal", "resume", "contact"].map((s) => <a key={s} href={`#${s}`} className="hidden hover:underline md:inline">{s}</a>)}
          <button onClick={() => setRecruiter(true)} className="flex items-center gap-1 border border-white px-3 py-1"><UserCheck size={14} />Recruiter mode</button>
          <span className="hidden lg:inline" aria-label="Local time">{time}</span>
        </div>
      </nav>
      <HUD />
      <div id="bigname" className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center whitespace-nowrap px-2 text-[clamp(2.4rem,12vw,15rem)] font-black leading-none tracking-tighter" aria-hidden><Split t="HEMANTH A S" /></div>
      <div className="pointer-events-none fixed inset-0 z-10"><Hero3D onHover={setHover} /></div>
      <main id="top" className="relative z-20 overflow-x-hidden">
        <h1 className="sr-only">{profile.name}: {profile.tagline}</h1>
        <section data-st data-name="HOME" className="flex min-h-screen items-end px-6 pb-12 md:px-12"><div className="w-full">
          <p className="whitespace-nowrap text-[clamp(0.95rem,3.1vw,2.4rem)] font-medium">{profile.tagline}</p>
          <p className="mt-2 whitespace-nowrap font-mono text-[clamp(0.55rem,1.8vw,0.75rem)]">{profile.roles}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#work" className={btn}>Explore My Work</a><a href="#resume" className={btn}><FileText size={16} />View Resume</a><a href={profile.github} {...link} className={btn}><Github size={16} />GitHub</a>
          </div>
          <p className="mt-4 font-mono text-xs opacity-70">Move the cursor. Click the core.</p>
        </div></section>
        <section id="about" data-st data-name="ABOUT" className="flex min-h-screen flex-col justify-center gap-8 px-6 md:px-12">
          <p className="max-w-4xl text-[clamp(2rem,5.2vw,4.8rem)] font-black leading-[0.95] tracking-tighter">I build the whole thing, then learn how to make it sturdier.</p>
          <div className="grid max-w-3xl gap-6 text-sm md:grid-cols-2">
            <p>{profile.status} {profile.summary}</p>
            <p>Pursuing a {profile.education.degree} at {profile.education.school} ({profile.education.years}), based in {profile.location}. Open to {profile.openTo}.</p>
          </div>
          <div className="max-w-3xl font-mono text-xs"><b>Currently going deeper on</b>
            <ul className="mt-2 grid gap-1 sm:grid-cols-2">{profile.learning.map((x) => <li key={x}>+ {x}</li>)}</ul></div>
        </section>
        <section id="hobbies" data-st data-name="OFF THE CLOCK" className="flex min-h-screen flex-col justify-center px-6 md:items-end md:px-12">
          <p className="mb-4 font-mono text-xs">Off the clock. Hover a word.</p>
          <ul className="md:text-right">{profile.hobbies.map((h) => (
            <li key={h.name}><button onMouseEnter={() => (S.hue = h.color)} onFocus={() => (S.hue = h.color)} onMouseLeave={() => (S.hue = "#00D9FF")} onBlur={() => (S.hue = "#00D9FF")}
              style={{ "--c": h.color } as React.CSSProperties} className="block text-[clamp(2.8rem,9vw,8rem)] font-black leading-[0.95] tracking-tighter transition-colors hover:text-[var(--c)] focus:text-[var(--c)]">
              {h.name}<span className="ml-4 hidden font-mono text-xs font-normal tracking-normal md:inline">{h.line}</span></button></li>))}</ul>
        </section>
        {projects.map((p, i) => (
          <section key={p.id} id={i === 0 ? "work" : undefined} data-st data-name={short[p.id].toUpperCase()} className="flex min-h-screen flex-col justify-between px-6 py-24 md:px-12">
            <p className="font-mono text-xs font-bold" style={{ color: p.color }}>0{i + 1} / 0{projects.length}. Click the sculpture to open it.</p>
            <h2 className={`ptitle text-[clamp(3.5rem,14vw,13rem)] font-black leading-[0.85] tracking-tighter text-white mix-blend-difference ${i % 2 ? "text-right" : ""}`}>{short[p.id]}</h2>
            <div className={`flex flex-wrap items-center gap-4 ${i % 2 ? "justify-end" : ""}`}><p className="max-w-xs text-sm">{p.kind}</p><button className={btn} style={{ borderColor: p.color }} onClick={() => setActive(p.id)}>Open project</button></div>
          </section>
        ))}
        <section id="skills" data-st data-name="SKILLS" className="flex min-h-screen flex-col justify-end px-6 pb-12 md:px-12">
          <h2 className="text-[clamp(2.5rem,8vw,7rem)] font-black leading-none tracking-tighter">Skills <span className="font-mono text-base font-normal text-[#FF4A1C]" aria-live="polite">{hover}</span></h2>
          <p className="mb-4 font-mono text-xs">Hover a node in the constellation.</p>
          <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">{Object.entries(profile.skills).map(([k, v]) => <div key={k}><dt className="font-mono text-xs text-[#FF4A1C]">{k}</dt><dd>{v.join(" · ")}</dd></div>)}</dl>
        </section>
        <div data-st data-name="CONTACT" id="contact">
          <section className="mx-auto max-w-4xl px-6 pb-16 pt-32">
            <h2 className="text-[clamp(3rem,10vw,9rem)] font-black leading-[0.85] tracking-tighter">Let&apos;s talk.</h2>
            <p className="mt-4">{profile.email}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a className={btn} href={`mailto:${profile.email}`}><Mail size={16} />Send email</a>
              <button className={btn} onClick={copy}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? "Copied" : "Copy email"}</button>
              <a className={btn} href={profile.linkedin} {...link}><Linkedin size={16} />LinkedIn</a><a className={btn} href={profile.github} {...link}><Github size={16} />GitHub</a>
            </div>
          </section>
          <section id="terminal" className="mx-auto max-w-4xl px-6 py-16"><p className="mb-4 font-mono text-xs">Terminal. Press t to focus, try help.</p><Terminal /></section>
          <section id="resume" className="mx-auto max-w-5xl px-6 py-16">
            <div className="noprint flex flex-wrap gap-3"><a className={btn} href={profile.resumes[0].file} download>Download resume (PDF)</a><button className={btn} onClick={() => window.print()}>Print page</button></div>
            <iframe title={`${profile.resumes[res].label} resume`} src={profile.resumes[res].file} className="mt-6 h-[80vh] w-full bg-white" />
          </section>
          <footer className="px-6 py-8 text-center font-mono text-xs">© {new Date().getFullYear()} {profile.name}</footer>
        </div>
      </main>
      {ap && (
        <aside ref={panel} role="dialog" aria-label={ap.title} className="fixed inset-x-0 bottom-0 z-40 max-h-[70vh] overflow-y-auto bg-[#0A0A0A] p-8 text-[#ECE7DE] md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[520px]">
          <button onClick={() => setActive("")} className="mb-6 flex items-center gap-2 font-mono text-xs" aria-label="Close project (Esc)"><X size={16} />Close</button>
          <h3 className="text-5xl font-black tracking-tighter">{ap.title}</h3><p className="mt-2 font-bold" style={{ color: ap.color }}>{ap.kind}</p>
          <ul className="mt-6 list-disc space-y-3 pl-5 text-sm">{ap.points.map((x) => <li key={x}>{x}</li>)}</ul>
          <p className="mt-6 font-mono text-xs opacity-70">{ap.stack.join(" · ")}</p>
          <div className="mt-6 flex flex-wrap gap-3"><a className={btn} href={ap.code} {...link}><Github size={16} />Code</a>{ap.demo && <a className={btn} href={ap.demo} {...link}><ExternalLink size={16} />Live demo</a>}</div>
        </aside>
      )}
    </>
  );
}
