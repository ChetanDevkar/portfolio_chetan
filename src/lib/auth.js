import crypto from "crypto";
import { cookies } from "next/headers";
import { useDb, sb } from "./store";
const hmac = () => crypto.createHmac("sha256", process.env.ADMIN_PASSWORD || "").update("owner").digest("hex");
const same = (a, b) => { a = Buffer.from(a); b = Buffer.from(b); return a.length === b.length && crypto.timingSafeEqual(a, b); };
const owner = () => (process.env.OWNER_EMAIL || "").toLowerCase();
export async function login(email, password) {
  if (!useDb) return process.env.ADMIN_PASSWORD && password === process.env.ADMIN_PASSWORD ? hmac() : null;
  const { data, error } = await sb().auth.signInWithPassword({ email, password });
  if (error || !owner() || data.user.email.toLowerCase() !== owner()) return null;
  return data.session.access_token;
}
export async function ownerToken() {
  const t = (await cookies()).get("owner")?.value;
  if (!t) return null;
  if (!useDb) return process.env.ADMIN_PASSWORD && same(t, hmac()) ? t : null;
  const { data } = await sb().auth.getUser(t);
  return owner() && data?.user?.email?.toLowerCase() === owner() ? t : null;
}
export const isAdmin = async () => !!(await ownerToken());
