insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('jm980-order-previews','jm980-order-previews',true,2097152,array['image/png'])
on conflict (id) do update set public=excluded.public,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "Customers can upload order preview PNGs" on storage.objects;
create policy "Customers can upload order preview PNGs"
on storage.objects for insert to anon, authenticated
with check (
  bucket_id = 'jm980-order-previews'
  and name like 'order-previews/%'
  and lower(storage.extension(name)) = 'png'
);

drop policy if exists "JM980 admins can manage order previews" on storage.objects;
create policy "JM980 admins can manage order previews"
on storage.objects for all to authenticated
using (
  bucket_id = 'jm980-order-previews'
  and exists(select 1 from public.admin_profiles p where p.user_id = (select auth.uid()))
)
with check (
  bucket_id = 'jm980-order-previews'
  and exists(select 1 from public.admin_profiles p where p.user_id = (select auth.uid()))
);
