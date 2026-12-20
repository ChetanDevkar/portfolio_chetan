-- Run in Supabase SQL editor. Replace you@example.com with your OWNER_EMAIL (twice below).
create table site_content (
  id int primary key default 1 check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);
create table contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 200),
  subject text check (char_length(subject) <= 150),
  message text not null check (char_length(message) between 5 and 4000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index on contact_messages (created_at desc);
alter table site_content enable row level security;
alter table contact_messages enable row level security;
create policy "public read" on site_content for select using (true);
create policy "owner write" on site_content for all to authenticated
  using ((auth.jwt() ->> 'email') = 'chetandevkar.engg@gmail.com') with check ((auth.jwt() ->> 'email') = 'chetandevkar.engg@gmail.com');
create policy "anyone can send" on contact_messages for insert to anon, authenticated with check (true);
create policy "owner manage" on contact_messages for all to authenticated
  using ((auth.jwt() ->> 'email') = 'chetandevkar.engg@gmail.com') with check ((auth.jwt() ->> 'email') = 'chetandevkar.engg@gmail.com');
