
create type public.app_role as enum ('admin');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users can read their own roles" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create table public.restaurant_settings (
  id boolean primary key default true check (id),
  whatsapp_number text not null,
  updated_at timestamptz not null default now()
);
grant select on public.restaurant_settings to anon, authenticated;
grant update on public.restaurant_settings to authenticated;
grant all on public.restaurant_settings to service_role;
alter table public.restaurant_settings enable row level security;
create policy "Anyone can read ordering settings" on public.restaurant_settings
  for select to anon using (id);
create policy "Signed-in users can read ordering settings" on public.restaurant_settings
  for select to authenticated using (id);
create policy "Admins can update ordering settings" on public.restaurant_settings
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

create table public.menu_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  note text,
  sort_order integer not null default 0,
  visible boolean not null default true
);
grant select on public.menu_categories to anon, authenticated;
grant insert, update, delete on public.menu_categories to authenticated;
grant all on public.menu_categories to service_role;
alter table public.menu_categories enable row level security;
create index menu_categories_visible_order_idx on public.menu_categories (visible, sort_order);
create policy "Anyone can read visible menu categories" on public.menu_categories
  for select to anon using (visible);
create policy "Signed-in users can read menu categories" on public.menu_categories
  for select to authenticated using (visible or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can insert menu categories" on public.menu_categories
  for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update menu categories" on public.menu_categories
  for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete menu categories" on public.menu_categories
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.menu_categories(id) on delete cascade,
  name text not null,
  sort_order integer not null default 0,
  visible boolean not null default true
);
grant select on public.menu_items to anon, authenticated;
grant insert, update, delete on public.menu_items to authenticated;
grant all on public.menu_items to service_role;
alter table public.menu_items enable row level security;
create index menu_items_category_order_idx on public.menu_items (category_id, sort_order);
create index menu_items_visible_idx on public.menu_items (visible);
create policy "Anyone can read visible menu items" on public.menu_items
  for select to anon using (
    visible and exists (
      select 1 from public.menu_categories c
      where c.id = category_id and c.visible
    )
  );
create policy "Signed-in users can read menu items" on public.menu_items
  for select to authenticated using (
    (select public.has_role((select auth.uid()), 'admin')) or (
      visible and exists (
        select 1 from public.menu_categories c
        where c.id = category_id and c.visible
      )
    )
  );
create policy "Admins can insert menu items" on public.menu_items
  for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update menu items" on public.menu_items
  for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete menu items" on public.menu_items
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.menu_item_options (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.menu_items(id) on delete cascade,
  portion text not null default '' check (portion in ('', 'Qtr', 'Half', 'Full')),
  price integer not null check (price >= 0),
  sort_order integer not null default 0,
  unique (item_id, portion)
);
grant select on public.menu_item_options to anon, authenticated;
grant insert, update, delete on public.menu_item_options to authenticated;
grant all on public.menu_item_options to service_role;
alter table public.menu_item_options enable row level security;
create policy "Anyone can read visible menu prices" on public.menu_item_options
  for select to anon using (
    exists (
      select 1 from public.menu_items i
      join public.menu_categories c on c.id = i.category_id
      where i.id = item_id and i.visible and c.visible
    )
  );
create policy "Signed-in users can read menu prices" on public.menu_item_options
  for select to authenticated using (
    (select public.has_role((select auth.uid()), 'admin')) or exists (
      select 1 from public.menu_items i
      join public.menu_categories c on c.id = i.category_id
      where i.id = item_id and i.visible and c.visible
    )
  );
create policy "Admins can insert menu prices" on public.menu_item_options
  for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update menu prices" on public.menu_item_options
  for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete menu prices" on public.menu_item_options
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.branches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text,
  maps_url text not null,
  sort_order integer not null default 0,
  visible boolean not null default true
);
grant select on public.branches to anon, authenticated;
grant insert, update, delete on public.branches to authenticated;
grant all on public.branches to service_role;
alter table public.branches enable row level security;
create index branches_visible_order_idx on public.branches (visible, sort_order);
create policy "Anyone can read visible branches" on public.branches
  for select to anon using (visible);
create policy "Signed-in users can read branches" on public.branches
  for select to authenticated using (visible or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can insert branches" on public.branches
  for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update branches" on public.branches
  for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete branches" on public.branches
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.hero_slides (
  id uuid primary key default gen_random_uuid(),
  dish text not null,
  heading text not null,
  description text,
  price integer check (price is null or price >= 0),
  image text not null,
  alt text not null,
  badge text,
  smoke text not null check (smoke in ('steam', 'thick', 'swirl', 'subtle', 'cinematic')),
  sort_order integer not null default 0,
  visible boolean not null default true
);
grant select on public.hero_slides to anon, authenticated;
grant insert, update, delete on public.hero_slides to authenticated;
grant all on public.hero_slides to service_role;
alter table public.hero_slides enable row level security;
create index hero_slides_visible_order_idx on public.hero_slides (visible, sort_order);
create policy "Anyone can read visible hero slides" on public.hero_slides
  for select to anon using (visible);
create policy "Signed-in users can read hero slides" on public.hero_slides
  for select to authenticated using (visible or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can insert hero slides" on public.hero_slides
  for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update hero slides" on public.hero_slides
  for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete hero slides" on public.hero_slides
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  image text not null,
  label text not null,
  sort_order integer not null default 0,
  visible boolean not null default true
);
grant select on public.gallery_images to anon, authenticated;
grant insert, update, delete on public.gallery_images to authenticated;
grant all on public.gallery_images to service_role;
alter table public.gallery_images enable row level security;
create index gallery_images_visible_order_idx on public.gallery_images (visible, sort_order);
create policy "Anyone can read visible gallery images" on public.gallery_images
  for select to anon using (visible);
create policy "Signed-in users can read gallery images" on public.gallery_images
  for select to authenticated using (visible or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can insert gallery images" on public.gallery_images
  for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update gallery images" on public.gallery_images
  for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete gallery images" on public.gallery_images
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Anyone can read website image files" on storage.objects
  for select to anon, authenticated using (bucket_id = 'site-images');
create policy "Admins can upload website image files" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'site-images' and (select public.has_role((select auth.uid()), 'admin'))
  );
create policy "Admins can update website image files" on storage.objects
  for update to authenticated using (
    bucket_id = 'site-images' and (select public.has_role((select auth.uid()), 'admin'))
  ) with check (
    bucket_id = 'site-images' and (select public.has_role((select auth.uid()), 'admin'))
  );
create policy "Admins can delete website image files" on storage.objects
  for delete to authenticated using (
    bucket_id = 'site-images' and (select public.has_role((select auth.uid()), 'admin'))
  );

insert into public.restaurant_settings (id, whatsapp_number) values (true, '919003873266');

insert into public.menu_categories (slug, title, note, sort_order, visible) values
  ('tandoor', 'Tandoor Items', NULL, 0, true),
  ('biriyani', 'Chennai Style Biriyani', NULL, 100, true),
  ('mandi', 'Mandi', 'RICE IS UNLIMITED BUT NO SHARING', 200, true);

insert into public.menu_items (category_id, name, sort_order, visible) values
  ((select id from public.menu_categories where slug = 'tandoor'), 'Tandoori Chicken', 0, true),
  ((select id from public.menu_categories where slug = 'tandoor'), 'Green Chicken Tandoori', 10, true),
  ((select id from public.menu_categories where slug = 'tandoor'), 'Malai Chicken Tandoori', 20, true),
  ((select id from public.menu_categories where slug = 'tandoor'), 'Alfaham Chicken', 30, true),
  ((select id from public.menu_categories where slug = 'tandoor'), 'Pepper Alfaham Chicken', 40, true),
  ((select id from public.menu_categories where slug = 'tandoor'), 'Red Chilli Alfaham', 50, true),
  ((select id from public.menu_categories where slug = 'tandoor'), 'Honey Garlic Alfaham', 60, true),
  ((select id from public.menu_categories where slug = 'tandoor'), 'Garlic Alfaham', 70, true),
  ((select id from public.menu_categories where slug = 'tandoor'), 'Juicy Alfaham', 80, true),
  ((select id from public.menu_categories where slug = 'tandoor'), 'Kanthari Chicken', 90, true),
  ((select id from public.menu_categories where slug = 'tandoor'), 'Grilled Chicken', 100, true),
  ((select id from public.menu_categories where slug = 'tandoor'), 'Tandoori Tikka (6 pcs)', 110, true),
  ((select id from public.menu_categories where slug = 'tandoor'), 'Chicken Kanthari', 120, true),
  ((select id from public.menu_categories where slug = 'tandoor'), 'Peri Peri Alfaham', 130, true),
  ((select id from public.menu_categories where slug = 'biriyani'), 'Chicken Biriyani Mini', 0, true),
  ((select id from public.menu_categories where slug = 'biriyani'), 'Chicken Biriyani Regular', 10, true),
  ((select id from public.menu_categories where slug = 'biriyani'), 'Mixed Chicken Biriyani', 20, true),
  ((select id from public.menu_categories where slug = 'biriyani'), '1kg Chicken Biriyani', 30, true),
  ((select id from public.menu_categories where slug = 'biriyani'), '1kg Chicken 65 Biriyani', 40, true),
  ((select id from public.menu_categories where slug = 'biriyani'), 'Chicken 65 Biriyani', 50, true),
  ((select id from public.menu_categories where slug = 'biriyani'), 'Egg Biriyani', 60, true),
  ((select id from public.menu_categories where slug = 'biriyani'), 'Plain Biriyani', 70, true),
  ((select id from public.menu_categories where slug = 'mandi'), 'Alfaham Chicken Mandi', 0, true),
  ((select id from public.menu_categories where slug = 'mandi'), 'Tandoori Chicken Mandi', 10, true),
  ((select id from public.menu_categories where slug = 'mandi'), 'Shawaya Chicken Mandi', 20, true),
  ((select id from public.menu_categories where slug = 'mandi'), 'Barbecue Chicken Mandi', 30, true),
  ((select id from public.menu_categories where slug = 'mandi'), 'Honey Alfaham Chicken Mandi', 40, true),
  ((select id from public.menu_categories where slug = 'mandi'), 'Juicy Chicken Mandi', 50, true),
  ((select id from public.menu_categories where slug = 'mandi'), 'Kanthari Chicken Mandi', 60, true);

insert into public.menu_item_options (item_id, portion, price, sort_order) values
  ((select id from public.menu_items where name = 'Tandoori Chicken'), 'Qtr', 100, 0),
  ((select id from public.menu_items where name = 'Tandoori Chicken'), 'Half', 200, 10),
  ((select id from public.menu_items where name = 'Tandoori Chicken'), 'Full', 400, 20),
  ((select id from public.menu_items where name = 'Green Chicken Tandoori'), 'Qtr', 130, 0),
  ((select id from public.menu_items where name = 'Green Chicken Tandoori'), 'Half', 260, 10),
  ((select id from public.menu_items where name = 'Green Chicken Tandoori'), 'Full', 480, 20),
  ((select id from public.menu_items where name = 'Malai Chicken Tandoori'), 'Qtr', 130, 0),
  ((select id from public.menu_items where name = 'Malai Chicken Tandoori'), 'Half', 260, 10),
  ((select id from public.menu_items where name = 'Malai Chicken Tandoori'), 'Full', 480, 20),
  ((select id from public.menu_items where name = 'Alfaham Chicken'), 'Qtr', 130, 0),
  ((select id from public.menu_items where name = 'Alfaham Chicken'), 'Half', 260, 10),
  ((select id from public.menu_items where name = 'Alfaham Chicken'), 'Full', 480, 20),
  ((select id from public.menu_items where name = 'Pepper Alfaham Chicken'), 'Qtr', 130, 0),
  ((select id from public.menu_items where name = 'Pepper Alfaham Chicken'), 'Half', 260, 10),
  ((select id from public.menu_items where name = 'Pepper Alfaham Chicken'), 'Full', 480, 20),
  ((select id from public.menu_items where name = 'Red Chilli Alfaham'), 'Qtr', 130, 0),
  ((select id from public.menu_items where name = 'Red Chilli Alfaham'), 'Half', 260, 10),
  ((select id from public.menu_items where name = 'Red Chilli Alfaham'), 'Full', 480, 20),
  ((select id from public.menu_items where name = 'Honey Garlic Alfaham'), 'Qtr', 150, 0),
  ((select id from public.menu_items where name = 'Honey Garlic Alfaham'), 'Half', 280, 10),
  ((select id from public.menu_items where name = 'Honey Garlic Alfaham'), 'Full', 520, 20),
  ((select id from public.menu_items where name = 'Garlic Alfaham'), 'Qtr', 150, 0),
  ((select id from public.menu_items where name = 'Garlic Alfaham'), 'Half', 280, 10),
  ((select id from public.menu_items where name = 'Garlic Alfaham'), 'Full', 520, 20),
  ((select id from public.menu_items where name = 'Juicy Alfaham'), 'Qtr', 150, 0),
  ((select id from public.menu_items where name = 'Juicy Alfaham'), 'Half', 280, 10),
  ((select id from public.menu_items where name = 'Juicy Alfaham'), 'Full', 520, 20),
  ((select id from public.menu_items where name = 'Kanthari Chicken'), 'Qtr', 150, 0),
  ((select id from public.menu_items where name = 'Kanthari Chicken'), 'Half', 280, 10),
  ((select id from public.menu_items where name = 'Kanthari Chicken'), 'Full', 520, 20),
  ((select id from public.menu_items where name = 'Grilled Chicken'), 'Qtr', 120, 0),
  ((select id from public.menu_items where name = 'Grilled Chicken'), 'Half', 240, 10),
  ((select id from public.menu_items where name = 'Grilled Chicken'), 'Full', 440, 20),
  ((select id from public.menu_items where name = 'Tandoori Tikka (6 pcs)'), '', 220, 0),
  ((select id from public.menu_items where name = 'Chicken Kanthari'), 'Qtr', 150, 0),
  ((select id from public.menu_items where name = 'Chicken Kanthari'), 'Half', 280, 10),
  ((select id from public.menu_items where name = 'Chicken Kanthari'), 'Full', 550, 20),
  ((select id from public.menu_items where name = 'Peri Peri Alfaham'), 'Qtr', 140, 0),
  ((select id from public.menu_items where name = 'Peri Peri Alfaham'), 'Half', 270, 10),
  ((select id from public.menu_items where name = 'Peri Peri Alfaham'), 'Full', 520, 20),
  ((select id from public.menu_items where name = 'Chicken Biriyani Mini'), '', 110, 0),
  ((select id from public.menu_items where name = 'Chicken Biriyani Regular'), '', 150, 0),
  ((select id from public.menu_items where name = 'Mixed Chicken Biriyani'), '', 150, 0),
  ((select id from public.menu_items where name = '1kg Chicken Biriyani'), '', 180, 0),
  ((select id from public.menu_items where name = '1kg Chicken 65 Biriyani'), '', 199, 0),
  ((select id from public.menu_items where name = 'Chicken 65 Biriyani'), '', 130, 0),
  ((select id from public.menu_items where name = 'Egg Biriyani'), '', 90, 0),
  ((select id from public.menu_items where name = 'Plain Biriyani'), '', 80, 0),
  ((select id from public.menu_items where name = 'Alfaham Chicken Mandi'), 'Qtr', 220, 0),
  ((select id from public.menu_items where name = 'Alfaham Chicken Mandi'), 'Half', 420, 10),
  ((select id from public.menu_items where name = 'Alfaham Chicken Mandi'), 'Full', 850, 20),
  ((select id from public.menu_items where name = 'Tandoori Chicken Mandi'), 'Qtr', 220, 0),
  ((select id from public.menu_items where name = 'Tandoori Chicken Mandi'), 'Half', 420, 10),
  ((select id from public.menu_items where name = 'Tandoori Chicken Mandi'), 'Full', 850, 20),
  ((select id from public.menu_items where name = 'Shawaya Chicken Mandi'), 'Qtr', 220, 0),
  ((select id from public.menu_items where name = 'Shawaya Chicken Mandi'), 'Half', 420, 10),
  ((select id from public.menu_items where name = 'Shawaya Chicken Mandi'), 'Full', 850, 20),
  ((select id from public.menu_items where name = 'Barbecue Chicken Mandi'), 'Qtr', 220, 0),
  ((select id from public.menu_items where name = 'Barbecue Chicken Mandi'), 'Half', 420, 10),
  ((select id from public.menu_items where name = 'Barbecue Chicken Mandi'), 'Full', 850, 20),
  ((select id from public.menu_items where name = 'Honey Alfaham Chicken Mandi'), 'Qtr', 240, 0),
  ((select id from public.menu_items where name = 'Honey Alfaham Chicken Mandi'), 'Half', 450, 10),
  ((select id from public.menu_items where name = 'Honey Alfaham Chicken Mandi'), 'Full', 900, 20),
  ((select id from public.menu_items where name = 'Juicy Chicken Mandi'), 'Qtr', 250, 0),
  ((select id from public.menu_items where name = 'Juicy Chicken Mandi'), 'Half', 480, 10),
  ((select id from public.menu_items where name = 'Juicy Chicken Mandi'), 'Full', 920, 20),
  ((select id from public.menu_items where name = 'Kanthari Chicken Mandi'), 'Qtr', 250, 0),
  ((select id from public.menu_items where name = 'Kanthari Chicken Mandi'), 'Half', 480, 10),
  ((select id from public.menu_items where name = 'Kanthari Chicken Mandi'), 'Full', 920, 20);

insert into public.branches (name, address, maps_url, sort_order, visible) values
  ('Branch 1', NULL, 'https://share.google/Cxipz5F3yePz2l5LC', 0, true),
  ('Branch 2', NULL, 'https://share.google/1J8x6HNl8mi2JxEZV', 10, true);

insert into public.hero_slides (dish, heading, description, price, image, alt, badge, smoke, sort_order, visible) values
  ('Hyderabadi Biryani', 'Authentic Hyderabadi Biryani', 'Experience the royal taste of delicious biryani.', 180, 'builtin:hyderabadi', 'Steaming Hyderabadi chicken biryani in a copper pot', NULL, 'steam', 0, true),
  ('Mandi', 'The Ultimate Mandi Experience', 'Rich flavours. Delicious moments.', 220, 'builtin:mandi', 'Chicken mandi platter with rice and grilled chicken', NULL, 'thick', 10, true),
  ('Biryani', 'Delicious Biriyani', 'Your favourite taste, made memorable.', 140, 'builtin:biriyani', 'Chennai style chicken biriyani served on a banana leaf', NULL, 'swirl', 20, true),
  ('Noodles', 'Noodles That Hit Different', NULL, NULL, 'builtin:noodles', 'Noodles lifted from a hot wok', NULL, 'subtle', 30, true),
  ('Burger', 'Meet Your New Favourite Burger', NULL, NULL, 'builtin:burger', 'Juicy chicken burger with melting cheese', 'New Launch', 'cinematic', 40, true);

insert into public.gallery_images (image, label, sort_order, visible) values
  ('builtin:hyderabadi', 'Hyderabadi Biryani', 0, true),
  ('builtin:mandi', 'Chicken Mandi', 10, true),
  ('builtin:tandoori', 'Tandoori Chicken', 20, true),
  ('builtin:alfaham', 'Alfaham', 30, true),
  ('builtin:biriyani', 'Chennai Style Biriyani', 40, true),
  ('builtin:noodles', 'Noodles', 50, true),
  ('builtin:burger', 'Burgers', 60, true);
