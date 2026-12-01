create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('admin','manager')),
  created_at timestamptz not null default now()
);

alter table public.admin_profiles enable row level security;

drop policy if exists "Admins can read their own profile" on public.admin_profiles;
create policy "Admins can read their own profile" on public.admin_profiles
for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Admins can manage archive" on public.kit_archive;
create policy "Admins can manage archive" on public.kit_archive
for all to authenticated
using (exists(select 1 from public.admin_profiles p where p.user_id=(select auth.uid())))
with check (exists(select 1 from public.admin_profiles p where p.user_id=(select auth.uid())));

drop policy if exists "Admins can manage products" on public.store_products;
create policy "Admins can manage products" on public.store_products
for all to authenticated
using (exists(select 1 from public.admin_profiles p where p.user_id=(select auth.uid())))
with check (exists(select 1 from public.admin_profiles p where p.user_id=(select auth.uid())));

drop policy if exists "Authenticated users can upload JM980 jersey images" on storage.objects;
create policy "Admins can upload JM980 jersey images" on storage.objects
for insert to authenticated
with check (bucket_id='jm980-jersey-images' and exists(select 1 from public.admin_profiles p where p.user_id=(select auth.uid())));

drop policy if exists "Authenticated users can update JM980 jersey images" on storage.objects;
create policy "Admins can update JM980 jersey images" on storage.objects
for update to authenticated
using (bucket_id='jm980-jersey-images' and exists(select 1 from public.admin_profiles p where p.user_id=(select auth.uid())))
with check (bucket_id='jm980-jersey-images' and exists(select 1 from public.admin_profiles p where p.user_id=(select auth.uid())));

drop policy if exists "Authenticated users can delete JM980 jersey images" on storage.objects;
create policy "Admins can delete JM980 jersey images" on storage.objects
for delete to authenticated
using (bucket_id='jm980-jersey-images' and exists(select 1 from public.admin_profiles p where p.user_id=(select auth.uid())));