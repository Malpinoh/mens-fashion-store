create table if not exists public.kit_archive (
  id text primary key,
  club text not null,
  league text not null,
  season text not null,
  kit_type text not null check (kit_type in ('Home','Away','Third','Goalkeeper')),
  manufacturer text,
  manufacturer_source text,
  shirt_sponsor text,
  front_image text,
  back_image text,
  front_image_status text not null default 'pending' check (front_image_status in ('pending','published')),
  back_image_status text not null default 'pending' check (back_image_status in ('pending','published')),
  image_rights_status text not null default 'not-cleared' check (image_rights_status in ('not-cleared','reference-only','cleared')),
  source_page text,
  store_product_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (club, season, kit_type)
);

create index if not exists kit_archive_lookup_idx on public.kit_archive (season, club, kit_type);
create index if not exists kit_archive_status_idx on public.kit_archive (front_image_status, back_image_status);

create table if not exists public.store_products (
  id text primary key,
  name text not null,
  team text not null,
  price numeric(12,2) not null default 35000,
  image text,
  back_image text,
  back_image_verified boolean not null default false,
  badge text,
  description text,
  sizes text[] not null default '{}',
  stock integer not null default 0,
  customization_price numeric(12,2) not null default 5000,
  league_badge_price numeric(12,2) not null default 2000,
  version_type text,
  season text,
  kit_type text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists store_products_team_idx on public.store_products(team);
create index if not exists store_products_active_idx on public.store_products(active);

alter table public.kit_archive enable row level security;
alter table public.store_products enable row level security;

drop policy if exists "Public can read kit archive" on public.kit_archive;
create policy "Public can read kit archive" on public.kit_archive
for select to anon, authenticated using (true);

drop policy if exists "Public can read active products" on public.store_products;
create policy "Public can read active products" on public.store_products
for select to anon, authenticated using (active = true);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists kit_archive_updated_at on public.kit_archive;
create trigger kit_archive_updated_at before update on public.kit_archive
for each row execute function public.set_updated_at();

drop trigger if exists store_products_updated_at on public.store_products;
create trigger store_products_updated_at before update on public.store_products
for each row execute function public.set_updated_at();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('jm980-jersey-images','jm980-jersey-images',true,10485760,
  array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public=excluded.public,
  file_size_limit=excluded.file_size_limit,
  allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "Public can view JM980 jersey images" on storage.objects;
create policy "Public can view JM980 jersey images"
on storage.objects for select to anon, authenticated
using (bucket_id = 'jm980-jersey-images');

drop policy if exists "Authenticated users can upload JM980 jersey images" on storage.objects;
create policy "Authenticated users can upload JM980 jersey images"
on storage.objects for insert to authenticated
with check (bucket_id = 'jm980-jersey-images');

drop policy if exists "Authenticated users can update JM980 jersey images" on storage.objects;
create policy "Authenticated users can update JM980 jersey images"
on storage.objects for update to authenticated
using (bucket_id = 'jm980-jersey-images')
with check (bucket_id = 'jm980-jersey-images');

drop policy if exists "Authenticated users can delete JM980 jersey images" on storage.objects;
create policy "Authenticated users can delete JM980 jersey images"
on storage.objects for delete to authenticated
using (bucket_id = 'jm980-jersey-images');

with clubs(club, league) as (
 values
 ('Arsenal FC','Premier League'),('Manchester United','Premier League'),('Chelsea FC','Premier League'),('Liverpool FC','Premier League'),('Manchester City','Premier League'),('Tottenham Hotspur','Premier League'),('Aston Villa','Premier League'),
 ('FC Barcelona','La Liga'),('Real Madrid','La Liga'),('Atlético de Madrid','La Liga'),
 ('Juventus FC','Serie A'),('Inter Milan','Serie A'),('AC Milan','Serie A'),('SSC Napoli','Serie A'),('AS Roma','Serie A'),
 ('FC Bayern München','Bundesliga'),('Borussia Dortmund','Bundesliga'),('Bayer 04 Leverkusen','Bundesliga'),('Paris Saint-Germain','Ligue 1')
), seasons as (
 select (y::text || '/' || right((y+1)::text,2)) as season from generate_series(1998,2026) y
), kits(kit_type) as (
 values ('Home'),('Away'),('Third'),('Goalkeeper')
)
insert into public.kit_archive(id,club,league,season,kit_type)
select lower(regexp_replace(c.club,'[^a-zA-Z0-9]+','-','g')) || '-' || replace(s.season,'/','-') || '-' || lower(k.kit_type),
 c.club,c.league,s.season,k.kit_type
from clubs c cross join seasons s cross join kits k
on conflict (club,season,kit_type) do nothing;

update public.kit_archive ka
set manufacturer = case ka.club
 when 'Arsenal FC' then 'adidas' when 'Manchester United' then 'adidas' when 'Chelsea FC' then 'Nike'
 when 'Liverpool FC' then 'adidas' when 'Manchester City' then 'Puma' when 'Tottenham Hotspur' then 'Nike'
 when 'Aston Villa' then 'adidas' when 'FC Barcelona' then 'Nike' when 'Real Madrid' then 'adidas'
 when 'Juventus FC' then 'adidas' when 'Inter Milan' then 'Nike' when 'AC Milan' then 'Puma'
 when 'SSC Napoli' then 'EA7' when 'AS Roma' then 'adidas' when 'FC Bayern München' then 'adidas'
 when 'Borussia Dortmund' then 'Puma' when 'Paris Saint-Germain' then 'Nike' else manufacturer end
where season='2025/26' and kit_type='Home';
