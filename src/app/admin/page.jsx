"use client";
import { useEffect, useState } from "react";
const C = {
  projects: { label: "Project", f: [["title", "Title"], ["desc", "Description", "area"], ["tech", "Tech (comma separated)", "list"], ["github", "GitHub URL"], ["demo", "Live demo URL"], ["points", "Key contributions (one per line)", "lines"], ["image", "Image path or URL (e.g. /images/x.png)"]], show: "title" },
  skills: { label: "Skill", f: [["category", "Category (e.g. Languages)"], ["name", "Skill name"]], show: "name" },
  education: { label: "Education", f: [["degree", "Degree"], ["school", "School"], ["period", "Period"], ["note", "Details", "area"]], show: "degree" },
  experience: { label: "Experience", f: [["role", "Role"], ["company", "Company"], ["period", "Period"], ["points", "Highlights (one per line)", "lines"]], show: "role" },
  achievements: { label: "Achievement", f: [["title", "Title"], ["detail", "Details", "area"], ["date", "Date"]], show: "title" },
  certificates: { label: "Certificate", f: [["name", "Name"], ["issuer", "Issuer"], ["date", "Date"]], show: "name" },
};
function Up({ onUrl }) {
  const [st, setSt] = useState("");
  const pick = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    setSt("Uploading…"); const fd = new FormData(); fd.append("file", file);
    const r = await fetch("/api/upload", { method: "POST", body: fd }); const j = await r.json().catch(() => ({}));
    if (r.ok) { onUrl(j.url); setSt("Uploaded ✓ (now click Save)"); } else setSt(j.error || "Upload failed");
  };
  return <label className="text-xs text-[var(--muted)]">Or upload (PNG/JPG/WebP/PDF, max 4 MB): <input type="file" accept="image/png,image/jpeg,image/webp,application/pdf" onChange={pick} className="ml-1" /> {st}</label>;
}
function Add({ cfg, initial, onAdd, onCancel }) {
  const toS = (t, x) => (t === "list" ? (x || []).join(", ") : t === "lines" ? (x || []).join("\n") : x || "");
  const [v, setV] = useState(() => Object.fromEntries(cfg.f.map(([k, , t]) => [k, initial ? toS(t, initial[k]) : ""])));
  const submit = (e) => {
    e.preventDefault();
    const item = { id: initial?.id || Date.now().toString(36) };
    cfg.f.forEach(([k, , t]) => { const x = (v[k] || "").trim(); item[k] = t === "list" ? x.split(",").map((q) => q.trim()).filter(Boolean) : t === "lines" ? x.split("\n").map((q) => q.trim()).filter(Boolean) : x; });
    onAdd(item); if (!initial) setV({});
  };
  return (
    <form onSubmit={submit} className="card grid gap-3 p-5">
      {initial && <p className="text-sm text-[var(--b)]">Editing: {initial[cfg.show]}</p>}
      {cfg.f.map(([k, l, t]) => (
        <div key={k} className="grid gap-1">
          {t === "area" || t === "lines"
            ? <textarea className="inp" rows={3} placeholder={l} value={v[k] || ""} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
            : <input className="inp" placeholder={l} value={v[k] || ""} onChange={(e) => setV({ ...v, [k]: e.target.value })} required={k === cfg.show} />}
          {k === "image" && <Up onUrl={(u) => setV({ ...v, image: u })} />}
        </div>
      ))}
      <div className="flex gap-3">
        <button className="btn btn-p">{initial ? "Save changes" : `Add ${cfg.label.toLowerCase()}`}</button>
        {initial && <button type="button" className="btn btn-o" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
export default function Admin() {
  const [auth, setAuth] = useState(null), [email, setEmail] = useState(""), [pw, setPw] = useState(""), [data, setData] = useState(null), [tab, setTab] = useState("projects"), [msg, setMsg] = useState(""), [editing, setEditing] = useState(null);
  const load = async () => setData(await (await fetch("/api/content")).json());
  useEffect(() => { fetch("/api/login").then((r) => r.json()).then((j) => { setAuth(j.ok); if (j.ok) load(); }); }, []);
  const login = async (e) => { e.preventDefault(); const r = await fetch("/api/login", { method: "POST", body: JSON.stringify({ email, password: pw }) }); if (r.ok) { setAuth(true); load(); } else setMsg("Wrong password"); };
  const save = async (next) => {
    setData(next);
    const r = await fetch("/api/content", { method: "PUT", body: JSON.stringify(next) });
    setMsg(r.ok ? "Saved ✓" : "Save failed (are you logged in?)");
  };
  if (auth === null) return null;
  if (!auth) return (
    <form onSubmit={login} className="mx-auto mt-32 grid max-w-sm gap-3 p-5">
      <h1 className="text-2xl font-bold"><span className="grad">Owner login</span></h1>
      <input type="email" className="inp" placeholder="Owner email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input type="password" className="inp" placeholder="Password" value={pw} onChange={(e) => setPw(e.target.value)} />
      <button className="btn btn-p">Log in</button><p className="text-sm text-red-400">{msg}</p>
    </form>
  );
  if (!data) return null;
  if (tab === "messages" || tab === "profile") return (
    <main className="mx-auto max-w-3xl p-5">
      <button onClick={() => setTab("projects")} className="mb-4 text-sm text-[var(--b)]">← Back to editor</button>
      {tab === "messages" ? <Messages /> : <Profile data={data} save={save} msg={msg} />}
    </main>
  );
  const cfg = C[tab], list = data[tab];
  const move = (i, to) => { const a = [...list]; const [x] = a.splice(i, 1); a.splice(to, 0, x); save({ ...data, [tab]: a }); };
  return (
    <main className="mx-auto max-w-3xl p-5">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold"><span className="grad">Edit portfolio</span></h1>
        <div className="flex gap-4 text-sm"><a href="/" className="text-[var(--b)]">View site</a>
          <button onClick={async () => { await fetch("/api/login", { method: "DELETE" }); setAuth(false); }}>Log out</button></div>
      </div>
      <div className="mb-5 flex flex-wrap gap-2">
        {[...Object.keys(C), "profile", "messages"].map((k) => <button key={k} onClick={() => { setTab(k); setEditing(null); }} className={`chip capitalize ${tab === k ? "!border-[var(--b)] !text-[var(--b)]" : ""}`}>{k}</button>)}
      </div>
      <Add key={editing?.id || tab} cfg={cfg} initial={editing} onCancel={() => setEditing(null)} onAdd={(it) => { save({ ...data, [tab]: editing ? list.map((x) => (x.id === it.id ? it : x)) : [...list, it] }); setEditing(null); }} />
      <p className="my-3 text-sm text-emerald-400">{msg}</p>
      <ul className="space-y-2">
        {list.map((it, i) => (
          <li key={it.id} className="card flex items-center justify-between px-4 py-3">
            <span>{it[cfg.show]}{it.category ? <span className="text-[var(--muted)]"> · {it.category}</span> : null}</span>
            <span className="flex items-center gap-3">
              {i > 0 && <button title="Move to top" className="text-sm text-[var(--muted)] hover:text-[var(--fg)]" onClick={() => move(i, 0)}>Top</button>}
              {i > 0 && <button title="Move up" aria-label="Move up" className="text-sm text-[var(--muted)] hover:text-[var(--fg)]" onClick={() => move(i, i - 1)}>↑</button>}
              {i < list.length - 1 && <button title="Move down" aria-label="Move down" className="text-sm text-[var(--muted)] hover:text-[var(--fg)]" onClick={() => move(i, i + 1)}>↓</button>}
              <button className="text-sm text-[var(--b)]" onClick={() => { setEditing(it); window.scrollTo(0, 0); }}>Edit</button><button className="text-sm text-red-400" onClick={() => confirm("Delete?") && save({ ...data, [tab]: list.filter((x) => x.id !== it.id) })}>Delete</button></span>
          </li>
        ))}
      </ul>
    </main>
  );
}

function Profile({ data, save, msg }) {
  const [p, setP] = useState(data.profile);
  const keys = Object.keys(p).filter((k) => typeof p[k] === "string");
  return (
    <div className="grid gap-3">
      <h2 className="text-xl font-bold">Profile</h2>
      {keys.map((k) => <label key={k} className="grid gap-1 text-sm text-[var(--muted)]">{k}<textarea rows={k === "about" || k === "tagline" ? 4 : 1} className="inp" value={p[k]} onChange={(e) => setP({ ...p, [k]: e.target.value })} />{(k === "photo" || k === "resume") && <Up onUrl={(u) => setP({ ...p, [k]: u })} />}</label>)}
      <button className="btn btn-p justify-self-start" onClick={() => save({ ...data, profile: p })}>Save profile</button>
      <p className="text-sm text-emerald-400">{msg}</p>
    </div>
  );
}
function Messages() {
  const [m, setM] = useState(null);
  const load = async () => { const r = await fetch("/api/messages"); setM(r.ok ? await r.json() : []); };
  useEffect(() => { load(); }, []);
  const act = async (method, body) => { await fetch("/api/messages", { method, body: JSON.stringify(body) }); load(); };
  if (!m) return null;
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-bold">Messages</h2>
      {m.length === 0 && <p className="text-[var(--muted)]">No messages yet.</p>}
      {m.map((x) => (
        <div key={x.id} className={`card p-4 ${x.is_read ? "opacity-60" : ""}`}>
          <div className="flex justify-between text-sm"><b>{x.name}</b><span className="text-[var(--muted)]">{new Date(x.created_at).toLocaleString()}</span></div>
          <a className="text-sm text-[var(--b)]" href={`mailto:${x.email}`}>{x.email}</a>
          {x.subject && <p className="mt-1 font-semibold">{x.subject}</p>}
          <p className="mt-1 whitespace-pre-wrap text-sm text-[var(--muted)]">{x.message}</p>
          <div className="mt-2 flex gap-4 text-sm"><button onClick={() => act("PATCH", { id: x.id, read: !x.is_read })}>{x.is_read ? "Mark unread" : "Mark read"}</button><button className="text-red-400" onClick={() => confirm("Delete?") && act("DELETE", { id: x.id })}>Delete</button></div>
        </div>
      ))}
    </div>
  );
}
