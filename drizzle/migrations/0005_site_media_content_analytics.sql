create table if not exists public.site_media_overrides (
  media_key text primary key check (char_length(media_key) between 1 and 2048),
  title text not null check (char_length(title) between 1 and 120),
  storage_path text not null unique,
  updated_at timestamptz not null default now()
);
grant select on public.site_media_overrides to anon, authenticated;
grant insert, update, delete on public.site_media_overrides to authenticated;
grant all on public.site_media_overrides to service_role;
alter table public.site_media_overrides enable row level security;
create policy "Anyone can view site media overrides" on public.site_media_overrides for select to anon, authenticated using (true);
create policy "Admins insert site media overrides" on public.site_media_overrides for insert to authenticated with check (public.has_role(auth.uid(), 'admin'::public.app_role));
create policy "Admins update site media overrides" on public.site_media_overrides for update to authenticated using (public.has_role(auth.uid(), 'admin'::public.app_role)) with check (public.has_role(auth.uid(), 'admin'::public.app_role));
create policy "Admins delete site media overrides" on public.site_media_overrides for delete to authenticated using (public.has_role(auth.uid(), 'admin'::public.app_role));

create table if not exists public.site_analytics (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('page_view', 'whatsapp_click')),
  page_path text not null check (char_length(page_path) between 1 and 200 and left(page_path, 1) = '/'),
  visitor_id uuid,
  created_at timestamptz not null default now()
);
create index if not exists site_analytics_created_at_idx on public.site_analytics (created_at desc);
create index if not exists site_analytics_visitor_event_created_idx on public.site_analytics (visitor_id, event_type, created_at desc);
grant insert on public.site_analytics to anon, authenticated;
grant select on public.site_analytics to authenticated;
grant all on public.site_analytics to service_role;
alter table public.site_analytics enable row level security;
create policy "Visitors record basic site activity" on public.site_analytics for insert to anon, authenticated with check (event_type in ('page_view', 'whatsapp_click') and char_length(page_path) <= 200 and left(page_path, 1) = '/');
create policy "Admins view site analytics" on public.site_analytics for select to authenticated using (public.has_role(auth.uid(), 'admin'::public.app_role));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.user_roles r join auth.users u on u.id = r.user_id
    where r.user_id = _user_id and r.role = _role
      and (_role <> 'admin'::public.app_role or lower(coalesce(u.email, '')) in ('nyaregat@gmail.com', 'tephycandy@gmail.com'))
  );
$$;

create or replace function public.assign_first_admin()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if lower(coalesce(new.email, '')) in ('nyaregat@gmail.com', 'tephycandy@gmail.com') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict (user_id, role) do nothing;
  end if;
  return new;
end;
$$;

delete from public.user_roles r using auth.users u
where r.user_id = u.id and r.role = 'admin' and lower(coalesce(u.email, '')) not in ('nyaregat@gmail.com', 'tephycandy@gmail.com');
insert into public.user_roles (user_id, role)
select id, 'admin'::public.app_role from auth.users
where lower(coalesce(email, '')) in ('nyaregat@gmail.com', 'tephycandy@gmail.com')
on conflict (user_id, role) do nothing;

create table if not exists public.site_content_overrides (
  item_key text primary key check (char_length(item_key) between 1 and 160),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 120),
  category text not null check (char_length(btrim(category)) between 1 and 80),
  description text not null check (char_length(btrim(description)) between 1 and 500),
  updated_at timestamptz not null default now()
);
grant select on public.site_content_overrides to anon, authenticated;
grant insert, update, delete on public.site_content_overrides to authenticated;
grant all on public.site_content_overrides to service_role;
alter table public.site_content_overrides enable row level security;
create policy "Anyone can view site content overrides" on public.site_content_overrides for select to anon, authenticated using (true);
create policy "Admins insert site content overrides" on public.site_content_overrides for insert to authenticated with check (public.has_role(auth.uid(), 'admin'::public.app_role));
create policy "Admins update site content overrides" on public.site_content_overrides for update to authenticated using (public.has_role(auth.uid(), 'admin'::public.app_role)) with check (public.has_role(auth.uid(), 'admin'::public.app_role));
create policy "Admins delete site content overrides" on public.site_content_overrides for delete to authenticated using (public.has_role(auth.uid(), 'admin'::public.app_role));

create or replace function public.get_site_analytics_summary(p_since timestamptz)
returns table (page_views bigint, unique_visitors bigint, whatsapp_clicks bigint)
language sql stable security invoker set search_path = public as $$
  select
    count(*) filter (where event_type = 'page_view'),
    count(distinct visitor_id) filter (where event_type = 'page_view'),
    count(*) filter (where event_type = 'whatsapp_click')
  from public.site_analytics where created_at >= p_since;
$$;
revoke all on function public.get_site_analytics_summary(timestamptz) from public;
grant execute on function public.get_site_analytics_summary(timestamptz) to authenticated;