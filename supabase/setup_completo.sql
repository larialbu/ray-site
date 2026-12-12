-- ============================================================================
-- CANTINHO DA RAY — SCRIPT COMPLETO PARA RODAR NO SQL EDITOR DO SUPABASE
-- Pode copiar tudo, colar em SQL Editor > New query e clicar em RUN.
-- É idempotente (pode rodar de novo sem quebrar nada).
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Prateleiras da estante
create table if not exists public.shelves (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Prateleira',
  position integer not null default 0,
  created_at timestamptz not null default now()
);

-- 2. Livros e itens decorativos na estante
create table if not exists public.shelf_items (
  id uuid primary key default gen_random_uuid(),
  shelf_id uuid not null references public.shelves(id) on delete cascade,
  kind text not null check (kind in ('book', 'trinket')),
  position integer not null default 0,
  title text not null default '',
  author text not null default '',
  format text not null default 'fisico' check (format in ('fisico', 'kindle')),
  status text not null default 'lido' check (status in ('lendo', 'lido', 'quero_ler')),
  rating integer not null default 5 check (rating >= 0 and rating <= 5),
  spine_color text not null default '#5B6D5B',
  spine_text_color text not null default '#F9F7F2',
  spine_image_url text,
  width_px integer not null default 42,
  height_px integer not null default 188,
  notes text not null default '',
  favorite_quote text not null default '',
  finished_date date,
  trinket_preset text,
  trinket_image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_shelf_items_shelf_pos on public.shelf_items(shelf_id, position);

-- 3. O que comi hoje (Diário Alimentar)
create table if not exists public.meals (
  id uuid primary key default gen_random_uuid(),
  meal_date date not null default current_date,
  meal_time text not null default '12:00',
  category text not null check (category in ('cafe', 'almoco', 'lanche', 'jantar', 'docinho')),
  title text not null,
  notes text not null default '',
  rating integer not null default 5 check (rating >= 1 and rating <= 5),
  image_url text,
  created_at timestamptz not null default now()
);

create index if not exists idx_meals_date on public.meals(meal_date desc, meal_time asc);

-- 4. Galeria de Fotos do Dia
create table if not exists public.daily_photos (
  id uuid primary key default gen_random_uuid(),
  photo_date date not null default current_date,
  photo_time text not null default '15:00',
  caption text not null default '',
  image_url text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_daily_photos_date on public.daily_photos(photo_date desc, created_at desc);

-- 5. Seções Customizadas na Navbar Lateral
create table if not exists public.custom_sections (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  icon text not null default 'bookmark',
  template text not null check (template in ('notes', 'checklist', 'gallery')),
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.custom_section_entries (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.custom_sections(id) on delete cascade,
  title text not null default '',
  content text not null default '',
  checked boolean not null default false,
  image_url text,
  entry_date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists idx_custom_entries_section on public.custom_section_entries(section_id, created_at desc);

-- 6. Preferências do site (acabamento da estante, etc.)
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 7. Row Level Security — somente usuários logados têm acesso
alter table public.shelves enable row level security;
alter table public.shelf_items enable row level security;
alter table public.meals enable row level security;
alter table public.daily_photos enable row level security;
alter table public.custom_sections enable row level security;
alter table public.custom_section_entries enable row level security;
alter table public.site_settings enable row level security;

drop policy if exists "allow_all_shelves" on public.shelves;
drop policy if exists "allow_all_shelf_items" on public.shelf_items;
drop policy if exists "allow_all_meals" on public.meals;
drop policy if exists "allow_all_daily_photos" on public.daily_photos;
drop policy if exists "allow_all_custom_sections" on public.custom_sections;
drop policy if exists "allow_all_custom_section_entries" on public.custom_section_entries;
drop policy if exists "allow_all_site_settings" on public.site_settings;

drop policy if exists "auth_shelves" on public.shelves;
drop policy if exists "auth_shelf_items" on public.shelf_items;
drop policy if exists "auth_meals" on public.meals;
drop policy if exists "auth_daily_photos" on public.daily_photos;
drop policy if exists "auth_custom_sections" on public.custom_sections;
drop policy if exists "auth_custom_section_entries" on public.custom_section_entries;
drop policy if exists "auth_site_settings" on public.site_settings;

create policy "auth_shelves" on public.shelves
  for all to authenticated using (true) with check (true);

create policy "auth_shelf_items" on public.shelf_items
  for all to authenticated using (true) with check (true);

create policy "auth_meals" on public.meals
  for all to authenticated using (true) with check (true);

create policy "auth_daily_photos" on public.daily_photos
  for all to authenticated using (true) with check (true);

create policy "auth_custom_sections" on public.custom_sections
  for all to authenticated using (true) with check (true);

create policy "auth_custom_section_entries" on public.custom_section_entries
  for all to authenticated using (true) with check (true);

create policy "auth_site_settings" on public.site_settings
  for all to authenticated using (true) with check (true);

-- 8. Storage Bucket para lombadas, comidas e galeria do dia
insert into storage.buckets (id, name, public)
values ('ray-media', 'ray-media', true)
on conflict (id) do nothing;

drop policy if exists "public_read_ray_media" on storage.objects;
drop policy if exists "public_insert_ray_media" on storage.objects;
drop policy if exists "public_delete_ray_media" on storage.objects;
drop policy if exists "auth_insert_ray_media" on storage.objects;
drop policy if exists "auth_delete_ray_media" on storage.objects;

create policy "public_read_ray_media"
  on storage.objects for select
  using (bucket_id = 'ray-media');

create policy "auth_insert_ray_media"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'ray-media');

create policy "auth_delete_ray_media"
  on storage.objects for delete to authenticated
  using (bucket_id = 'ray-media');

-- 9. Mensageria em tempo real disfarçada ("Bilhetes")
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null,
  sender_email text not null default '',
  sender_name text not null default '',
  body text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_messages_created on public.chat_messages(created_at asc);

alter table public.chat_messages enable row level security;

drop policy if exists "auth_chat_messages" on public.chat_messages;

create policy "auth_chat_messages" on public.chat_messages
  for all to authenticated using (true) with check (true);

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'chat_messages'
  ) then
    alter publication supabase_realtime add table public.chat_messages;
  end if;
end $$;
