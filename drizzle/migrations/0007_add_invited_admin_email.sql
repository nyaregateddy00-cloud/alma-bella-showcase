-- Allow only the studio owner and explicitly approved assistant to administer the site.
-- Safe to rerun; if an invited account already exists, grant it the admin role now.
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
        or lower(coalesce(u.email, '')) in ('nyaregat@gmail.com', 'tephycandy@gmail.com')
      )
  );
$$;

create or replace function public.assign_first_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if lower(coalesce(new.email, '')) in ('nyaregat@gmail.com', 'tephycandy@gmail.com') then
    insert into public.user_roles (user_id, role)
    values (new.id, 'admin')
    on conflict (user_id, role) do nothing;
  end if;
  return new;
end;
$$;

-- Remove any admin grant outside the approved email allowlist.
delete from public.user_roles r
using auth.users u
where r.user_id = u.id
  and r.role = 'admin'
  and lower(coalesce(u.email, '')) not in ('nyaregat@gmail.com', 'tephycandy@gmail.com');

-- Grant access to approved accounts that already exist, including an accepted invite.
insert into public.user_roles (user_id, role)
select id, 'admin'::public.app_role
from auth.users
where lower(coalesce(email, '')) in ('nyaregat@gmail.com', 'tephycandy@gmail.com')
on conflict (user_id, role) do nothing;
