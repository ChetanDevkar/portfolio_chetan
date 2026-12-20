# Chetan Devkar – Data Engineer Portfolio
1. Create a Supabase project. Auth → Providers → Email: **disable "Allow new users to sign up"**. Then Auth → Users → add yourself (your owner email + password).
2. SQL editor: run `supabase/schema.sql` after replacing `you@example.com` with your email.
3. Copy `.env.example` to `.env.local` and fill in the URL, anon key and OWNER_EMAIL.
4. `npm install && npm run dev` → site at `/`, editor at `/admin` (log in with the owner email/password).
5. Deploy: push to GitHub, import in Vercel, add the same three env vars.
Security: only OWNER_EMAIL can log in; writes are also blocked by RLS for anyone else. No service-role key is used. Until you first save from /admin, the site shows `data/content.json`.
