-- Triggers, Grants, and Row Level Security policies

-- 1. Auto-create profile when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  base_username text;
  resolved_username text;
  resolved_full_name text;
begin
  base_username := nullif(
    regexp_replace(
      lower(
        coalesce(
          nullif(trim(new.raw_user_meta_data ->> 'username'), ''),
          split_part(coalesce(new.email, new.id::text), '@', 1)
        )
      ),
      '[^a-z0-9_]+',
      '_',
      'g'
    ),
    ''
  );

  if base_username is null then
    base_username := 'user';
  end if;

  resolved_username := left(base_username, 40) || '_' || left(replace(new.id::text, '-', ''), 8);

  resolved_full_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Customer'
  );

  insert into public.profiles (id, username, full_name, phone, avatar_url)
  values (
    new.id,
    resolved_username,
    left(resolved_full_name, 100),
    nullif(trim(new.raw_user_meta_data ->> 'phone'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'avatar_url'), '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Recalculate products.average_rating when ratings change
create or replace function public.recalculate_product_rating()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_product_id bigint;
begin
  if tg_op = 'DELETE' then
    target_product_id := old.product_id;
  else
    target_product_id := new.product_id;
  end if;

  update public.products p
  set average_rating = coalesce(
    (
      select round(avg(r.value)::numeric, 2)
      from public.ratings r
      where r.product_id = target_product_id
    ),
    0
  )
  where p.id = target_product_id;

  if tg_op = 'UPDATE' and old.product_id is distinct from new.product_id then
    update public.products p
    set average_rating = coalesce(
      (
        select round(avg(r.value)::numeric, 2)
        from public.ratings r
        where r.product_id = old.product_id
      ),
      0
    )
    where p.id = old.product_id;
  end if;

  return null;
end;
$$;

revoke execute on function public.recalculate_product_rating() from public, anon, authenticated;

drop trigger if exists on_ratings_changed on public.ratings;
create trigger on_ratings_changed
  after insert or update or delete on public.ratings
  for each row execute function public.recalculate_product_rating();

-- 3. Schema & table grants for Supabase Data API
grant usage on schema public to anon, authenticated;

grant select on public.categories, public.products, public.product_categories, public.sliders, public.ratings to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.user_carts, public.saves, public.addresses, public.ratings to authenticated;
grant select on public.orders, public.order_items, public.payments to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- 4. Enable Row Level Security on all tables
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_categories enable row level security;
alter table public.sliders enable row level security;
alter table public.user_carts enable row level security;
alter table public.saves enable row level security;
alter table public.addresses enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.ratings enable row level security;

-- Profiles policies
create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Public catalog policies
create policy "Public can view published categories"
  on public.categories for select
  to anon, authenticated
  using (published_at is not null);

create policy "Public can view published products"
  on public.products for select
  to anon, authenticated
  using (published_at is not null);

create policy "Public can view product categories"
  on public.product_categories for select
  to anon, authenticated
  using (true);

create policy "Public can view published sliders"
  on public.sliders for select
  to anon, authenticated
  using (published_at is not null);

-- User carts policies
create policy "Users can view own cart"
  on public.user_carts for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own cart"
  on public.user_carts for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own cart"
  on public.user_carts for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own cart"
  on public.user_carts for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Saves (wishlist) policies
create policy "Users can view own saves"
  on public.saves for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own saves"
  on public.saves for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own saves"
  on public.saves for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own saves"
  on public.saves for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Addresses policies
create policy "Users can view own address"
  on public.addresses for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own address"
  on public.addresses for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own address"
  on public.addresses for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own address"
  on public.addresses for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Orders policies (mutations handled server-side via service_role)
create policy "Users can view own orders"
  on public.orders for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- Order items policies
create policy "Users can view own order items"
  on public.order_items for select
  to authenticated
  using (
    exists (
      select 1
      from public.orders o
      where o.id = order_items.order_id
        and o.user_id = (select auth.uid())
    )
  );

-- Payments policies (mutations handled server-side via service_role / webhook)
create policy "Users can view own payments"
  on public.payments for select
  to authenticated
  using (
    exists (
      select 1
      from public.orders o
      where o.id = payments.order_id
        and o.user_id = (select auth.uid())
    )
  );

-- Ratings policies
create policy "Public can view product ratings"
  on public.ratings for select
  to anon, authenticated
  using (true);

create policy "Users can insert own ratings"
  on public.ratings for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own ratings"
  on public.ratings for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own ratings"
  on public.ratings for delete
  to authenticated
  using ((select auth.uid()) = user_id);
