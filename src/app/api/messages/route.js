import { NextResponse } from "next/server";
import { ownerToken } from "@/lib/auth";
import { sb, useDb } from "@/lib/store";
const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
export async function POST(req) {
  if (!useDb) return NextResponse.json({ error: "Contact form needs Supabase configured." }, { status: 503 });
  const b = await req.json();
  if (b.website) return NextResponse.json({ ok: true }); // honeypot
  const m = { name: str(b.name, 100), email: str(b.email, 200), subject: str(b.subject, 150), message: str(b.message, 4000) };
  if (!m.name || m.message.length < 5 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.email)) return NextResponse.json({ error: "Please fill name, a valid email and a message." }, { status: 400 });
  const { error } = await sb().from("contact_messages").insert(m);
  return error ? NextResponse.json({ error: "Could not send." }, { status: 500 }) : NextResponse.json({ ok: true });
}
export async function GET() {
  const t = await ownerToken();
  if (!t) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data } = await sb(t).from("contact_messages").select("*").order("created_at", { ascending: false });
  return NextResponse.json(data || []);
}
export async function PATCH(req) {
  const t = await ownerToken(); if (!t) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id, read } = await req.json();
  await sb(t).from("contact_messages").update({ is_read: !!read }).eq("id", id);
  return NextResponse.json({ ok: true });
}
export async function DELETE(req) {
  const t = await ownerToken(); if (!t) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await req.json();
  await sb(t).from("contact_messages").delete().eq("id", id);
  return NextResponse.json({ ok: true });
}
