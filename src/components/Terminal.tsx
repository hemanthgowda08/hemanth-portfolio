"use client";
import { useRef, useState } from "react";
import { profile, projects } from "@/data/profile";

const open = (u: string) => window.open(u, "_blank", "noopener");
const COMMANDS: Record<string, (a: string[]) => string[] | null> = {
  help: () => ["Commands: " + Object.keys(COMMANDS).join(", "), "Tab autocompletes, arrow keys browse history."],
  about: () => [profile.status, profile.summary],
  whoami: () => [`${profile.name} - ${profile.roles}`, `${profile.education.degree}, ${profile.education.school}`],
  skills: () => Object.entries(profile.skills).map(([k, v]) => `${k}: ${v.join(", ")}`),
  projects: () => projects.map((p) => `${p.title} - ${p.kind}\n  code: ${p.code}${p.demo ? "\n  demo: " + p.demo : ""}`),
  resume: () => { profile.resumes.forEach((r) => open(r.file)); return ["Opening resumes: " + profile.resumes.map((r) => r.label).join(" / ")]; },
  github: () => { open(profile.github); return ["Opening " + profile.github]; },
  linkedin: () => { open(profile.linkedin); return ["Opening " + profile.linkedin]; },
  contact: () => ["Email: " + profile.email, "LinkedIn: " + profile.linkedin, "GitHub: " + profile.github],
  theme: () => {
    const r = document.documentElement, cyan = r.style.getPropertyValue("--accent") !== "#C0C0C0";
    r.style.setProperty("--accent", cyan ? "#C0C0C0" : "#00D9FF");
    return ["Accent switched to " + (cyan ? "silver" : "cyan") + "."];
  },
  clear: () => null,
};

export default function Terminal() {
  const [lines, setLines] = useState<string[]>(["Type 'help' to begin."]);
  const [val, setVal] = useState("");
  const hist = useRef<string[]>([]), idx = useRef(0);
  const run = (raw: string) => {
    const [cmd, ...args] = raw.trim().split(/\s+/);
    if (!cmd) return;
    hist.current.push(raw); idx.current = hist.current.length;
    const out = COMMANDS[cmd.toLowerCase()]?.(args);
    if (out === null) return setLines([]);
    setLines((l) => [...l, "> " + raw, ...(out ?? [`Unknown command '${cmd}'. Try 'help'.`])]);
  };
  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") { run(val); setVal(""); }
    else if (e.key === "Tab") { e.preventDefault(); const m = Object.keys(COMMANDS).filter((c) => c.startsWith(val.toLowerCase())); if (val && m.length) setVal(m[0]); }
    else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault(); idx.current = Math.max(0, Math.min(hist.current.length, idx.current + (e.key === "ArrowUp" ? -1 : 1)));
      setVal(hist.current[idx.current] ?? "");
    }
  };
  return (
    <div className="border border-silver/30 bg-black/70 p-4 font-mono text-sm" role="region" aria-label="Command terminal">
      <div className="h-64 overflow-y-auto whitespace-pre-wrap text-silver" aria-live="polite">{lines.map((l, i) => <div key={i}>{l}</div>)}</div>
      <label className="mt-3 flex gap-2 text-accent"><span aria-hidden>{">"}</span>
        <input id="term-input" value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={onKey} aria-label="Terminal command" autoComplete="off" spellCheck={false} className="flex-1 bg-transparent text-white outline-none" />
      </label>
    </div>
  );
}
