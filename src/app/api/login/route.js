import { NextResponse } from "next/server";
import { isAdmin, login } from "@/lib/auth";
export async function GET() { return NextResponse.json({ ok: await isAdmin() }); }
export async function POST(req) {
  const { email = "", password = "" } = await req.json();
  const t = await login(String(email).trim(), String(password));
  if (!t) return NextResponse.json({ ok: false }, { status: 401 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set("owner", t, { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 3600 });
  return res;
}
export async function DELETE() { const res = NextResponse.json({ ok: true }); res.cookies.delete("owner"); return res; }
