create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  image_url text,
  sort_order integer not null default 0
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  price numeric(10, 2) not null check (price >= 0),
  compare_at_price numeric(10, 2) check (compare_at_price is null or compare_at_price >= price),
  images text[] not null default '{}',
  sizes text[] not null default '{}',
  colors text[] not null default '{}',
  category_id uuid references public.categories (id) on delete set null,
  stock integer not null default 0 check (stock >= 0),
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete restrict,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  shipping numeric(10, 2) not null default 0 check (shipping >= 0),
  total numeric(10, 2) not null check (total >= 0),
  address jsonb not null,
  payment_reference text,
  created_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  quantity integer not null check (quantity > 0),
  size text not null,
  color text not null,
  price numeric(10, 2) not null check (price >= 0)
);

create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  quantity integer not null check (quantity > 0),
  size text not null,
  color text not null,
  created_at timestamptz not null default now(),
  unique (user_id, product_id, size, color)
);

create table public.wishlist (
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table public.newsletter_subscribers (
  email text primary key check (email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  created_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);

create index products_category_created_idx on public.products (category_id, created_at desc);
create index products_featured_idx on public.products (is_featured) where is_featured;
create index orders_user_created_idx on public.orders (user_id, created_at desc);
create index order_items_order_idx on public.order_items (order_id);

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin';
$$;

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.create_profile_for_new_user();

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.cart_items enable row level security;
alter table public.wishlist enable row level security;
alter table public.newsletter_subscribers enable row level security;

create policy "Profiles are readable by their owner"
  on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Profiles are editable by their owner"
  on public.profiles for update to authenticated using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Categories are public to read"
  on public.categories for select to anon, authenticated using (true);
create policy "Admins manage categories"
  on public.categories for all to authenticated using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Products are public to read"
  on public.products for select to anon, authenticated using (true);
create policy "Admins manage products"
  on public.products for all to authenticated using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Users read their own orders"
  on public.orders for select to authenticated using ((select auth.uid()) = user_id);
create policy "Admins manage orders"
  on public.orders for all to authenticated using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Users read their own order items"
  on public.order_items for select to authenticated
  using (exists (
    select 1 from public.orders
    where orders.id = order_items.order_id and orders.user_id = (select auth.uid())
  ) or (select public.is_admin()));
create policy "Admins manage order items"
  on public.order_items for all to authenticated using ((select public.is_admin()))
  with check ((select public.is_admin()));

grant select on public.categories, public.products to anon, authenticated;
grant insert, update, delete on public.categories, public.products to authenticated;
grant select, update on public.profiles to authenticated;
grant select, update, delete on public.orders to authenticated;
grant select on public.order_items to authenticated;
grant all on public.cart_items, public.wishlist to authenticated;

revoke insert on public.orders, public.order_items from anon, authenticated;

create or replace function public.create_order(p_address jsonb, p_items jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_order_id uuid;
  v_subtotal numeric(10, 2);
  v_shipping numeric(10, 2);
  v_valid_count integer;
  v_updated_count integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;
  if jsonb_typeof(p_address) <> 'object'
    or coalesce(trim(p_address ->> 'full_name'), '') = ''
    or coalesce(trim(p_address ->> 'phone'), '') = ''
    or coalesce(trim(p_address ->> 'city'), '') = ''
    or coalesce(trim(p_address ->> 'street'), '') = '' then
    raise exception 'A complete delivery address is required';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'The order must contain at least one item';
  end if;

  with requested as (
    select item ->> 'slug' as slug, item ->> 'size' as size,
      item ->> 'color' as color,
      case when item ->> 'quantity' ~ '^[0-9]{1,2}$'
        then (item ->> 'quantity')::integer else 0 end as quantity
    from jsonb_array_elements(p_items) as item
  ), grouped as (
    select slug, size, color, sum(quantity)::integer as quantity
    from requested group by slug, size, color
  ), valid_items as (
    select p.id, p.name, p.price, g.quantity, g.size, g.color
    from grouped g join public.products p on p.slug = g.slug
    where g.quantity between 1 and 10
      and g.size = any(p.sizes)
      and g.color = any(p.colors)
      and p.stock >= g.quantity
  )
  select count(*), coalesce(sum(price * quantity), 0)
  into v_valid_count, v_subtotal
  from valid_items;

  if v_valid_count <> (select count(distinct (item ->> 'slug', item ->> 'size', item ->> 'color')) from jsonb_array_elements(p_items) as item)
    or exists (
      select 1 from jsonb_array_elements(p_items) as item
      where coalesce(item ->> 'quantity', '') !~ '^[1-9][0-9]?$'
    ) then
    raise exception 'One or more items are unavailable or invalid';
  end if;

  v_shipping := case when v_subtotal >= 3500 then 0 else 90 end;
  insert into public.orders (user_id, subtotal, shipping, total, address)
  values (v_user_id, v_subtotal, v_shipping, v_subtotal + v_shipping, p_address)
  returning id into v_order_id;

  with requested as (
    select item ->> 'slug' as slug, item ->> 'size' as size,
      item ->> 'color' as color, (item ->> 'quantity')::integer as quantity
    from jsonb_array_elements(p_items) as item
  ), grouped as (
    select slug, size, color, sum(quantity)::integer as quantity
    from requested group by slug, size, color
  )
  insert into public.order_items (order_id, product_id, product_name, quantity, size, color, price)
  select v_order_id, p.id, p.name, g.quantity, g.size, g.color, p.price
  from grouped g join public.products p on p.slug = g.slug;

  with requested as (
    select item ->> 'slug' as slug, item ->> 'size' as size,
      item ->> 'color' as color, (item ->> 'quantity')::integer as quantity
    from jsonb_array_elements(p_items) as item
  ), grouped as (
    select slug, size, color, sum(quantity)::integer as quantity
    from requested group by slug, size, color
  )
  update public.products p
  set stock = p.stock - grouped.quantity, updated_at = now()
  from grouped
  where p.slug = grouped.slug and p.stock >= grouped.quantity;

  get diagnostics v_updated_count = row_count;
  if v_updated_count <> v_valid_count then
    raise exception 'Product stock changed while creating the order';
  end if;

  return v_order_id;
end;
$$;

revoke all on function public.create_order(jsonb, jsonb) from public, anon;
grant execute on function public.create_order(jsonb, jsonb) to authenticated;

create policy "Users manage their own cart"
  on public.cart_items for all to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Users manage their own wishlist"
  on public.wishlist for all to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Admins read newsletter subscribers"
  on public.newsletter_subscribers for select to authenticated using ((select public.is_admin()));

revoke all on public.newsletter_subscribers from anon, authenticated;
grant select on public.newsletter_subscribers to authenticated;

create or replace function public.subscribe_newsletter(p_email text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := lower(trim(p_email));
begin
  if v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'A valid email address is required';
  end if;
  insert into public.newsletter_subscribers (email) values (v_email)
  on conflict (email) do update set unsubscribed_at = null;
end;
$$;

revoke all on function public.subscribe_newsletter(text) from public;
grant execute on function public.subscribe_newsletter(text) to anon, authenticated;

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "Product images are public to read"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'product-images');
create policy "Admins upload product images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and (select public.is_admin()));
create policy "Admins update product images"
  on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()))
  with check (bucket_id = 'product-images' and (select public.is_admin()));
create policy "Admins delete product images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));