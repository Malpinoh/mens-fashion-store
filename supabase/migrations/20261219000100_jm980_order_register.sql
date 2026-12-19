create sequence if not exists public.jm980_order_number_seq;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default (
    'JM-' || to_char(now(), 'YYMMDD') || '-' || lpad(nextval('public.jm980_order_number_seq')::text, 5, '0')
  ),
  customer_name text not null,
  customer_email text,
  customer_phone text not null,
  delivery_address text not null,
  subtotal numeric(12,2) not null check (subtotal >= 0),
  delivery_fee numeric(12,2) not null default 0 check (delivery_fee >= 0),
  total numeric(12,2) not null check (total >= 0),
  status text not null default 'new' check (status in ('new','confirmed','sourcing','ready','delivered','cancelled')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','deposit_paid','paid','refunded')),
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 20),
  customer_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx on public.orders(created_at desc);
create index if not exists orders_status_idx on public.orders(status);
create index if not exists orders_payment_status_idx on public.orders(payment_status);

alter table public.orders enable row level security;

drop policy if exists "JM980 admins can manage orders" on public.orders;
create policy "JM980 admins can manage orders"
on public.orders
for all
to authenticated
using (exists (
  select 1 from public.admin_profiles p
  where p.user_id = (select auth.uid())
))
with check (exists (
  select 1 from public.admin_profiles p
  where p.user_id = (select auth.uid())
));

drop trigger if exists orders_updated_at on public.orders;
create trigger orders_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

grant select, insert, update, delete on public.orders to authenticated;
revoke all on public.orders from anon;

grant usage, select on sequence public.jm980_order_number_seq to service_role;
grant all on table public.orders to service_role;
