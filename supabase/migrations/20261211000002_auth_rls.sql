-- Migration 002: Restringe acesso das tabelas e upload de mídia apenas para usuários logados (Supabase Auth)

drop policy if exists "allow_all_shelves" on public.shelves;
drop policy if exists "allow_all_shelf_items" on public.shelf_items;
drop policy if exists "allow_all_meals" on public.meals;
drop policy if exists "allow_all_daily_photos" on public.daily_photos;
drop policy if exists "allow_all_custom_sections" on public.custom_sections;
drop policy if exists "allow_all_custom_section_entries" on public.custom_section_entries;
drop policy if exists "allow_all_site_settings" on public.site_settings;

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

-- Storage: leitura pública para exibir imagens; upload e exclusão apenas autenticados
drop policy if exists "public_insert_ray_media" on storage.objects;
drop policy if exists "public_delete_ray_media" on storage.objects;

create policy "auth_insert_ray_media"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'ray-media');

create policy "auth_delete_ray_media"
  on storage.objects for delete to authenticated
  using (bucket_id = 'ray-media');
