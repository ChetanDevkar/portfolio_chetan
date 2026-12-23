"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
const Sec = ({ id, title, children }) => (
  <section id={id} className="mx-auto max-w-6xl px-5 py-20">
    <h2 className="mb-10 text-3xl font-bold tracking-tight md:text-4xl"><span className="grad">{title}</span></h2>
    {children}
  </section>
);
export default function Portfolio({ data }) {
  const { profile: p, experience, projects, skills, education, certificates, achievements } = data;
  const groups = skills.reduce((a, s) => ((a[s.category] ||= []).push(s.name), a), {});
  const toggle = () => { const t = document.documentElement.dataset.theme === "light" ? "dark" : "light"; document.documentElement.dataset.theme = t; try { localStorage.setItem("theme", t); } catch {} };
  const subject = "Data Engineer opportunity";
  const mail = `mailto:${p.email}?subject=${encodeURIComponent(subject)}`;
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${p.email}&su=${encodeURIComponent(subject)}`;
  const nav = ["about", "experience", "projects", "skills", "education", "achievements", "contact"];
  return (
    <main>
      <header className="sticky top-0 z-30 nav-bar border-b border-[var(--line)] backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <a href="#" className="font-bold"><span className="grad">{p.name.split(" ")[0]}</span>.dev</a>
          <div className="hidden gap-6 text-sm text-[var(--muted)] md:flex">
            {nav.map((n) => <a key={n} href={`#${n}`} className="capitalize hover:text-[var(--fg)]">{n}</a>)}
          </div>
          <button onClick={toggle} aria-label="Switch light or dark theme" className="chip">◐ Theme</button>
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl gap-4 px-5 pb-6 pt-16 md:grid-cols-3">
        <div className="card reveal p-8 md:col-span-2">
          <span className="chip mb-4 inline-flex items-center gap-2 !text-emerald-300"><i className="h-2 w-2 rounded-full bg-emerald-400" />{p.availability}</span>
          <h1 className="text-4xl font-extrabold tracking-tight md:text-6xl">Hi, I'm <span className="grad">{p.name}</span></h1>
          <h2 className="mt-3 font-mono text-sm text-[var(--b)] md:text-base">{p.title}</h2>
          <p className="mt-5 max-w-2xl text-[var(--muted)]">{p.tagline}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={mail} className="btn btn-p">Contact me</a>
            <a href={p.resume} download className="btn btn-o">Download résumé</a>
          </div>
          <div className="mt-6 flex gap-5 text-sm text-[var(--muted)]">
            {[["GitHub", p.github], ["LinkedIn", p.linkedin], ["LeetCode", p.leetcode]].map(([n, u]) => u && <a key={n} href={u} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--b)]">{n} ↗</a>)}
          </div>
        </div>
        <div className="card reveal overflow-hidden" style={{ animationDelay: ".1s" }}>
          <img src={p.photo} alt={p.name} className="h-full min-h-72 w-full object-cover" />
        </div>
        {(p.stats || []).map((x, i) => (
          <div key={i} className="card reveal p-6" style={{ animationDelay: `${0.15 + i * 0.05}s` }}>
            <div className="grad text-3xl font-extrabold">{x.v}</div>
            <div className="mt-1 text-sm text-[var(--muted)]">{x.l}</div>
          </div>
        ))}
      </section>

      <Sec id="about" title="About">
        <p className="max-w-3xl text-lg leading-relaxed text-[var(--muted)]">{p.about}</p>
      </Sec>

      <Sec id="experience" title="Experience">
        <ol className="relative space-y-8 border-l border-[var(--line)] pl-6">
          {experience.map((e) => (
            <li key={e.id} className="card p-6">
              <span className="absolute -left-[7px] mt-2 h-3 w-3 rounded-full bg-[var(--b)] shadow-[0_0_12px_var(--b)]" />
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-xl font-semibold">{e.role} <span className="font-normal text-[var(--b)]">· {e.company}</span></h3>
                <span className="font-mono text-xs text-[var(--muted)]">{e.period}</span>
              </div>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-[var(--muted)]">{e.points.map((x, i) => <li key={i}>{x}</li>)}</ul>
              {e.certificate && <div className="mt-3"><SeeCert src={e.certificate} name={e.role} /></div>}
            </li>
          ))}
        </ol>
      </Sec>

      <Sec id="projects" title="Projects">
        <div className="grid gap-6 md:grid-cols-2">
          {projects.map((x) => (
            <article key={x.id} className="card flex flex-col overflow-hidden">
              {x.image && <img src={x.image} alt={x.title} className="h-48 w-full object-cover" />}
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-xl font-semibold">{x.title}</h3>
                <p className="mt-2 text-[var(--muted)]">{x.desc}</p>
                {x.points?.length > 0 && <ul className="mt-3 flex-1 list-disc space-y-1 pl-5 text-sm text-[var(--muted)]">{x.points.map((q, i) => <li key={i}>{q}</li>)}</ul>}
                <div className="mt-4 flex flex-wrap gap-2">{x.tech.map((t) => <span key={t} className="chip">{t}</span>)}</div>
                <div className="mt-4 flex gap-5 text-sm">
                  {x.github && <a href={x.github} target="_blank" rel="noopener noreferrer" className="text-[var(--b)] hover:underline">GitHub ↗</a>}
                  {x.demo && <a href={x.demo} target="_blank" rel="noopener noreferrer" className="text-[var(--b)] hover:underline">Live demo ↗</a>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </Sec>

      <Sec id="skills" title="Skills">
        <div className="grid gap-6 md:grid-cols-2">
          {Object.entries(groups).map(([g, items]) => (
            <div key={g} className="card p-6">
              <h3 className="mb-3 font-semibold">{g}</h3>
              <div className="flex flex-wrap gap-2">{items.map((s) => <span key={s} className="chip">{s}</span>)}</div>
            </div>
          ))}
        </div>
      </Sec>

      <Sec id="education" title="Education & Certificates">
        <div className="grid gap-6 md:grid-cols-2">
          <Certs label="View document" items={education.map((d) => ({ id: d.id, name: d.degree, issuer: d.school, date: d.period, note: d.note, image: d.image }))} />
          <Certs items={certificates} />
        </div>
      </Sec>

      <Sec id="achievements" title="Research & Achievements">
        <div className="grid gap-4 md:grid-cols-3">
          {achievements.map((x) => (
            <div key={x.id} className="card p-6">
              <h3 className="font-semibold">{x.title}</h3>
              <p className="mt-2 text-sm text-[var(--muted)]">{x.detail}</p>
              {x.date && <p className="mt-2 font-mono text-xs text-[var(--b)]">{x.date}</p>}
            </div>
          ))}
        </div>
      </Sec>

      <Sec id="contact" title="Get in touch">
        <div className="card p-8 text-center">
          <p className="mx-auto max-w-xl text-lg text-[var(--muted)]">Open to Data Engineer opportunities. The quickest way to reach me is email.</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a href={mail} className="btn btn-p">✉️ Send me an email</a>
            <a href={gmail} target="_blank" rel="noopener noreferrer" className="btn btn-o">Open in Gmail</a>
          </div>
          <p className="mt-5 text-sm text-[var(--muted)]">{p.email}{p.location ? ` · ${p.location}` : ""}</p>
        </div>
      </Sec>

      <footer className="border-t border-white/5 py-8 text-center text-sm text-[var(--muted)]">
        © {new Date().getFullYear()} {p.name} · <a href="/admin" className="opacity-40 hover:opacity-100">Owner</a>
      </footer>
    </main>
  );
}

function Certs({ items, label = "View certificate" }) {
  const [open, setOpen] = useState(null);
  useEffect(() => {
    const k = (e) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  const isPdf = (u) => /\.pdf($|\?)/i.test(u || "");
  return (
    <div className="space-y-4">
      {items.map((c) => (
        <div key={c.id} className="card p-5">
          {c.image && !isPdf(c.image) && (
            <button type="button" onClick={() => setOpen(c)} aria-label={`View ${c.name} certificate`} className="mb-3 block w-full cursor-zoom-in overflow-hidden rounded-lg border border-[var(--line)]">
              <img src={c.image} alt={`${c.name} certificate`} loading="lazy" className="h-36 w-full object-cover object-top" />
            </button>
          )}
          <h3 className="font-semibold">{c.name}</h3>
          <p className="text-sm text-[var(--muted)]">{c.issuer}{c.date ? ` · ${c.date}` : ""}</p>
          {c.note && <p className="mt-1 text-sm text-[var(--muted)]">{c.note}</p>}
          <div className="mt-2 flex gap-4 text-sm">
            {c.image && !isPdf(c.image) && <button type="button" onClick={() => setOpen(c)} className="text-[var(--b)] hover:underline">{label}</button>}
            {c.image && isPdf(c.image) && <a href={c.image} target="_blank" rel="noopener noreferrer" className="text-[var(--b)] hover:underline">View certificate (PDF) ↗</a>}
            {c.url && <a href={c.url} target="_blank" rel="noopener noreferrer" className="text-[var(--b)] hover:underline">Verify ↗</a>}
          </div>
        </div>
      ))}
      {open && (
        <div role="dialog" aria-modal="true" aria-label={open.name} className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4" onClick={() => setOpen(null)}>
          <button type="button" aria-label="Close" onClick={() => setOpen(null)} className="absolute right-4 top-4 rounded-full bg-white/15 px-3 py-1 text-white">✕</button>
          <img src={open.image} alt={`${open.name} certificate`} className="max-h-[90vh] max-w-full rounded-lg object-contain" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}

function SeeCert({ src, name }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);
  if (!src) return null;
  if (/\.pdf($|\?)/i.test(src)) return <a href={src} target="_blank" rel="noopener noreferrer" className="text-sm text-[var(--b)] hover:underline">See certificate (PDF) ↗</a>;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="text-sm text-[var(--b)] hover:underline">See certificate</button>
      {open && createPortal(
        <div role="dialog" aria-modal="true" aria-label={`${name} certificate`} className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4" onClick={() => setOpen(false)}>
          <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="absolute right-4 top-4 rounded-full bg-white/15 px-3 py-1 text-white">✕</button>
          <img src={src} alt={`${name} certificate`} className="max-h-[90vh] max-w-full rounded-lg object-contain" onClick={(e) => e.stopPropagation()} />
        </div>,
        document.body
      )}
    </>
  );
}
