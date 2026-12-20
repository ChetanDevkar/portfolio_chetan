import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { ownerToken } from "@/lib/auth";
import { sb, useDb } from "@/lib/store";
const OK = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "application/pdf": "pdf" };
const bad = (error, status = 400) => NextResponse.json({ error }, { status });
export async function POST(req) {
  const t = await ownerToken();
  if (!t) return bad("Unauthorized", 401);
  const f = (await req.formData()).get("file");
  if (!f || typeof f === "string") return bad("No file");
  const ext = OK[f.type];
  if (!ext) return bad("Only PNG, JPG, WebP or PDF");
  if (f.size > 4 * 1024 * 1024) return bad("Max 4 MB");
  const buf = Buffer.from(await f.arrayBuffer());
  const h = buf.subarray(0, 4).toString("hex");
  if (!(h.startsWith("ffd8ff") || ["89504e47", "25504446", "52494646"].includes(h))) return bad("Invalid file");
  const base = f.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) || "file";
  const name = `${Date.now()}-${base}.${ext}`;
  if (!useDb) {
    const d = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(d, { recursive: true });
    await fs.writeFile(path.join(d, name), buf);
    return NextResponse.json({ url: `/uploads/${name}` });
  }
  const s = sb(t).storage.from("portfolio");
  const { error } = await s.upload(name, buf, { contentType: f.type });
  if (error) return bad("Upload failed. Did you run supabase/storage.sql?", 500);
  return NextResponse.json({ url: s.getPublicUrl(name).data.publicUrl });
}
