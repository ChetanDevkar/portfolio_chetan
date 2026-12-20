import fs from "fs/promises";
import path from "path";
import { createClient } from "@supabase/supabase-js";
const f = path.join(process.cwd(), "data", "content.json");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const useDb = !!(url && anon);
export const sb = (token) => createClient(url, anon, { auth: { persistSession: false }, global: { headers: token ? { Authorization: `Bearer ${token}` } : {} } });
export async function readContent() {
  if (useDb) { const { data } = await sb().from("site_content").select("data").eq("id", 1).maybeSingle(); if (data?.data) return data.data; }
  return JSON.parse(await fs.readFile(f, "utf8"));
}
export async function writeContent(d, token) {
  if (!useDb) return fs.writeFile(f, JSON.stringify(d, null, 2));
  const { error } = await sb(token).from("site_content").upsert({ id: 1, data: d });
  if (error) throw error;
}
