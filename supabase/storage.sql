-- Run once in the Supabase SQL editor. Replace you@example.com (2 places) with your owner email.
insert into storage.buckets (id, name, public) values ('portfolio', 'portfolio', true) on conflict (id) do nothing;
drop policy if exists "owner upload" on storage.objects;
drop policy if exists "owner delete" on storage.objects;
create policy "owner upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'portfolio' and (auth.jwt() ->> 'email') = 'you@example.com');
create policy "owner delete" on storage.objects for delete to authenticated
  using (bucket_id = 'portfolio' and (auth.jwt() ->> 'email') = 'you@example.com');
