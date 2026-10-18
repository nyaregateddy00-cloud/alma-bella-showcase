-- Count distinct browsing sessions without storing personal information or IP addresses.
alter table public.site_analytics
  add column if not exists visitor_id uuid;

create index if not exists site_analytics_visitor_event_created_idx
  on public.site_analytics (visitor_id, event_type, created_at desc);

create or replace function public.get_site_analytics_summary(p_since timestamptz)
returns table (
  page_views bigint,
  unique_visitors bigint,
  whatsapp_clicks bigint
)
language sql
stable
security invoker
set search_path = public
as $$
  select
    count(*) filter (where event_type = 'page_view') as page_views,
    count(distinct visitor_id) filter (where event_type = 'page_view') as unique_visitors,
    count(*) filter (where event_type = 'whatsapp_click') as whatsapp_clicks
  from public.site_analytics
  where created_at >= p_since;
$$;

revoke all on function public.get_site_analytics_summary(timestamptz) from public;
grant execute on function public.get_site_analytics_summary(timestamptz) to authenticated;

notify pgrst, 'reload schema';
