create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on table public.admin_profiles from anon;
revoke all on table public.admin_profiles from authenticated;
grant select on table public.admin_profiles to authenticated;

revoke insert, update, delete, truncate, references, trigger on table public.kit_archive from anon;
revoke insert, update, delete, truncate, references, trigger on table public.store_products from anon;
grant select on table public.kit_archive to anon;
grant select on table public.store_products to anon;