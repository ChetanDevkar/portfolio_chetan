import { NextResponse } from "next/server";
import { ownerToken } from "@/lib/auth";
import { readContent, writeContent } from "@/lib/store";
const KEYS = ["profile", "experience", "projects", "skills", "education", "certificates", "achievements"];
export async function GET() { return NextResponse.json(await readContent(), { headers: { "Cache-Control": "no-store" } }); }
export async function PUT(req) {
  const t = await ownerToken();
  if (!t) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const d = await req.json();
  if (!d || KEYS.some((k) => !(k in d))) return NextResponse.json({ error: "Bad data" }, { status: 400 });
  try { await writeContent(Object.fromEntries(KEYS.map((k) => [k, d[k]])), t); }
  catch (e) { return NextResponse.json({ error: "Save failed: " + (e?.message || "unknown error") }, { status: 500 }); }
  return NextResponse.json({ ok: true });
}
