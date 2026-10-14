-- Restrict gallery and appointment admin actions to the studio owner's account.
-- Safe to rerun: it preserves the owner role and removes admin roles from other accounts.
create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles r
    join auth.users u on u.id = r.user_id
    where r.user_id = _user_id
      and r.role = _role
      and (
        _role <> 'admin'::public.app_role
        or lower(coalesce(u.email, '')) = 'nyaregat@gmail.com'
      )
  );
$$;

-- Ensure new accounts receive admin only when the exact authorized email signs up.
create or replace function public.assign_first_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if lower(coalesce(new.email, '')) = 'nyaregat@gmail.com' then
    insert into public.user_roles (user_id, role)
    values (new.id, 'admin')
    on conflict (user_id, role) do nothing;
  end if;
  return new;
end;
$$;

-- Remove any admin grant previously assigned to another account.
delete from public.user_roles r
using auth.users u
where r.user_id = u.id
  and r.role = 'admin'
  and lower(coalesce(u.email, '')) <> 'nyaregat@gmail.com';

-- Grant the role to the studio owner if that account already exists.
insert into public.user_roles (user_id, role)
select id, 'admin'::public.app_role
from auth.users
where lower(coalesce(email, '')) = 'nyaregat@gmail.com'
on conflict (user_id, role) do nothing;
