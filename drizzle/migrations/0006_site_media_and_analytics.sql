-- Admin-managed replacements for built-in photos and minimal, cookieless analytics.
create table if not exists public.site_media_overrides (
  media_key text primary key check (char_length(media_key) between 1 and 2048),
  title text not null check (char_length(title) between 1 and 120),
  storage_path text not null unique,
  updated_at timestamptz not null default now()
);

alter table public.site_media_overrides enable row level security;
grant select on public.site_media_overrides to anon, authenticated;
grant insert, update, delete on public.site_media_overrides to authenticated;
grant all on public.site_media_overrides to service_role;

drop policy if exists "Anyone can view site media overrides" on public.site_media_overrides;
create policy "Anyone can view site media overrides"
  on public.site_media_overrides for select to anon, authenticated using (true);
drop policy if exists "Admins insert site media overrides" on public.site_media_overrides;
create policy "Admins insert site media overrides"
  on public.site_media_overrides for insert to authenticated
  with check (public.has_role(auth.uid(), 'admin'::public.app_role));
drop policy if exists "Admins update site media overrides" on public.site_media_overrides;
create policy "Admins update site media overrides"
  on public.site_media_overrides for update to authenticated
  using (public.has_role(auth.uid(), 'admin'::public.app_role))
  with check (public.has_role(auth.uid(), 'admin'::public.app_role));
drop policy if exists "Admins delete site media overrides" on public.site_media_overrides;
create policy "Admins delete site media overrides"
  on public.site_media_overrides for delete to authenticated
  using (public.has_role(auth.uid(), 'admin'::public.app_role));

create table if not exists public.site_analytics (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('page_view', 'whatsapp_click')),
  page_path text not null check (char_length(page_path) between 1 and 200 and left(page_path, 1) = '/'),
  created_at timestamptz not null default now()
);

create index if not exists site_analytics_created_at_idx on public.site_analytics (created_at desc);
create index if not exists site_analytics_event_path_created_idx on public.site_analytics (event_type, page_path, created_at desc);
alter table public.site_analytics enable row level security;
grant insert on public.site_analytics to anon, authenticated;
grant select on public.site_analytics to authenticated;
grant all on public.site_analytics to service_role;

drop policy if exists "Visitors record basic site activity" on public.site_analytics;
create policy "Visitors record basic site activity"
  on public.site_analytics for insert to anon, authenticated
  with check (event_type in ('page_view', 'whatsapp_click') and char_length(page_path) <= 200 and left(page_path, 1) = '/');
drop policy if exists "Admins view site analytics" on public.site_analytics;
create policy "Admins view site analytics"
  on public.site_analytics for select to authenticated
  using (public.has_role(auth.uid(), 'admin'::public.app_role));

-- Replacements share the existing private gallery bucket. Storage policies already restrict writes to admins.
