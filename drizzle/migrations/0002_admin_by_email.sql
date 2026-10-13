create or replace function public.assign_first_admin()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if lower(new.email) = 'nyaregat@gmail.com' then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end;
$$;
delete from public.user_roles where role = 'admin' and user_id not in (select id from auth.users where lower(email) = 'nyaregat@gmail.com');
insert into public.user_roles (user_id, role) select id, 'admin' from auth.users where lower(email) = 'nyaregat@gmail.com' on conflict do nothing;