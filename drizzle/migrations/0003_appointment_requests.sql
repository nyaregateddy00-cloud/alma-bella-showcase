create table public.appointment_requests (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null check (char_length(btrim(customer_name)) between 2 and 100),
  phone text not null check (phone ~ '^\+?[0-9 ()-]{7,24}$' and phone ~ '[0-9]{7,15}'),
  email text check (email is null or (char_length(email) <= 254 and position('@' in email) > 1 and position('.' in split_part(email, '@', 2)) > 1)),
  service text not null check (char_length(btrim(service)) between 1 and 120),
  hairstyle text check (hairstyle is null or char_length(hairstyle) <= 120),
  reference_image_url text check (reference_image_url is null or (char_length(reference_image_url) <= 2048 and reference_image_url ~ '^https://images\.pexels\.com/')),
  preferred_date date not null,
  preferred_time text check (preferred_time is null or preferred_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  alternative_date date,
  alternative_time text check (alternative_time is null or alternative_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  notes text check (notes is null or char_length(notes) <= 1000),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'declined', 'completed')),
  created_at timestamptz not null default now()
);

create index appointment_requests_created_at_idx on public.appointment_requests (created_at desc);
create index appointment_requests_status_idx on public.appointment_requests (status, created_at desc);

create or replace function public.validate_appointment_request_dates()
returns trigger language plpgsql set search_path = pg_catalog as $$
declare
  today_in_nairobi date := (now() at time zone 'Africa/Nairobi')::date;
begin
  if new.preferred_date < today_in_nairobi then
    raise exception 'Preferred date must be today or later.' using errcode = '23514';
  end if;
  if new.alternative_date is not null and new.alternative_date < today_in_nairobi then
    raise exception 'Alternative date must be today or later.' using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger validate_appointment_request_dates
before insert on public.appointment_requests
for each row execute function public.validate_appointment_request_dates();

alter table public.appointment_requests enable row level security;
revoke all on public.appointment_requests from anon, authenticated;
grant insert (customer_name, phone, email, service, hairstyle, reference_image_url, preferred_date, preferred_time, alternative_date, alternative_time, notes)
  on public.appointment_requests to anon, authenticated;
grant select on public.appointment_requests to authenticated;
grant update (status) on public.appointment_requests to authenticated;
grant all on public.appointment_requests to service_role;

create policy "Anyone can submit pending appointment requests"
on public.appointment_requests for insert to anon, authenticated
with check (status = 'pending');

create policy "Admins can view appointment requests"
on public.appointment_requests for select to authenticated
using (public.has_role(auth.uid(), 'admin'));

create policy "Admins can update appointment status"
on public.appointment_requests for update to authenticated
using (public.has_role(auth.uid(), 'admin'))
with check (public.has_role(auth.uid(), 'admin'));
