-- Fotos dos registros (prato, desenho, capa...). Ficam num "bucket" privado do Supabase Storage.
-- Cada pessoa só vê e mexe nas fotos da própria pasta: <id da pessoa>/<arquivo>.jpg
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('nerdout-fotos', 'nerdout-fotos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "nerdout_fotos_ver" on storage.objects for select to authenticated
  using (bucket_id = 'nerdout-fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "nerdout_fotos_enviar" on storage.objects for insert to authenticated
  with check (bucket_id = 'nerdout-fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "nerdout_fotos_trocar" on storage.objects for update to authenticated
  using (bucket_id = 'nerdout-fotos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'nerdout-fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "nerdout_fotos_apagar" on storage.objects for delete to authenticated
  using (bucket_id = 'nerdout-fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
