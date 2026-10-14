-- Let studio admins update built-in service and gallery names and descriptions.
create table if not exists public.site_content_overrides (
  item_key text primary key check (char_length(item_key) between 1 and 160),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 120),
  category text not null check (char_length(btrim(category)) between 1 and 80),
  description text not null check (char_length(btrim(description)) between 1 and 500),
  updated_at timestamptz not null default now()
);

alter table public.site_content_overrides enable row level security;
grant select on public.site_content_overrides to anon, authenticated;
grant insert, update, delete on public.site_content_overrides to authenticated;
grant all on public.site_content_overrides to service_role;

drop policy if exists "Anyone can view site content overrides" on public.site_content_overrides;
create policy "Anyone can view site content overrides"
  on public.site_content_overrides for select to anon, authenticated using (true);
drop policy if exists "Admins insert site content overrides" on public.site_content_overrides;
create policy "Admins insert site content overrides"
  on public.site_content_overrides for insert to authenticated
  with check (public.has_role(auth.uid(), 'admin'::public.app_role));
drop policy if exists "Admins update site content overrides" on public.site_content_overrides;
create policy "Admins update site content overrides"
  on public.site_content_overrides for update to authenticated
  using (public.has_role(auth.uid(), 'admin'::public.app_role))
  with check (public.has_role(auth.uid(), 'admin'::public.app_role));
drop policy if exists "Admins delete site content overrides" on public.site_content_overrides;
create policy "Admins delete site content overrides"
  on public.site_content_overrides for delete to authenticated
  using (public.has_role(auth.uid(), 'admin'::public.app_role));
