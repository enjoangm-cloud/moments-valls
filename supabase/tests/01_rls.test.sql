-- Proves de RLS i permisos amb dades FICTÍCIES. Cada comprovació falla amb una excepció si no es compleix.
\set ON_ERROR_STOP on
\set QUIET on
\o /dev/null

create function pg_temp.sub(u uuid) returns void language sql as
$$ select set_config('request.jwt.claim.sub', coalesce(u::text, ''), false) $$;

-- Executa una sentència com un rol i comprova que falla (esperat) o que funciona.
create function pg_temp.must_fail(role_name text, who uuid, stmt text, label text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claim.sub', coalesce(who::text, ''), false);
  execute format('set local role %I', role_name);
  begin
    execute stmt;
    execute 'reset role';
    raise exception 'HAURIA DE FALLAR: %', label;
  exception when insufficient_privilege or check_violation or not_null_violation or raise_exception then
    execute 'reset role';
    if sqlerrm like 'HAURIA DE FALLAR%' then raise; end if;
  end;
end $$;


-- Sentències que no donen error però RLS deixa a 0 files (UPDATE/DELETE filtrats): comprova que no toquen res.
create function pg_temp.must_touch_nothing(role_name text, who uuid, stmt text, label text) returns void language plpgsql as $$
declare n bigint;
begin
  perform set_config('request.jwt.claim.sub', coalesce(who::text, ''), false);
  execute format('set local role %I', role_name);
  execute stmt;
  get diagnostics n = row_count;
  execute 'reset role';
  if n <> 0 then raise exception 'HAURIA DE TOCAR 0 FILES (%): ha tocat %', label, n; end if;
  raise notice 'ok  - %', label;
end $$;

create function pg_temp.count_as(role_name text, who uuid, q text) returns bigint language plpgsql as $$
declare n bigint;
begin
  perform set_config('request.jwt.claim.sub', coalesce(who::text, ''), false);
  execute format('set local role %I', role_name);
  execute 'select count(*) from (' || q || ') s' into n;
  execute 'reset role';
  return n;
end $$;

create function pg_temp.expect(actual bigint, expected bigint, label text) returns void language plpgsql as $$
begin
  if actual is distinct from expected then
    raise exception 'FALLA: % (esperat %, obtingut %)', label, expected, actual;
  end if;
  raise notice 'ok  - %', label;
end $$;

begin;

-- ---- dades fictícies (com a propietari de la base de dades) ------------------------------------
insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'propietari@exemple.test'),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'membre@exemple.test');
-- el trigger ha creat els perfils com a 'member'
select pg_temp.expect((select count(*) from public.profiles where role = 'member'), 2, 'cada usuari neix com a member');
update public.profiles set role = 'admin' where id = 'aaaaaaaa-0000-0000-0000-000000000001';

insert into public.categories (slug, name) values ('rams', 'Rams');
insert into public.media_assets (id, bucket, path, mime_type, size_bytes, visibility, status) values
  ('11111111-0000-0000-0000-000000000001', 'public-media',    'rams/ram-1.webp', 'image/webp', 1000, 'public',  'approved'),
  ('11111111-0000-0000-0000-000000000002', 'private-uploads', 'pendents/ram-2.webp', 'image/webp', 1000, 'private', 'pending');
insert into public.floral_products (slug, name, status, published_at, price_cents) values
  ('ram-publicat', 'Ram publicat', 'published', now(), 2500),
  ('ram-esborrany', 'Ram esborrany', 'draft', null, null),
  ('ram-arxivat', 'Ram arxivat', 'archived', null, null);
insert into public.promotions (title, body, status, published_at, starts_on, ends_on) values
  ('Vigent', 'text', 'published', now(), current_date - 1, current_date + 7),
  ('Caducada', 'text', 'published', now(), current_date - 30, current_date - 1),
  ('Futura', 'text', 'published', now(), current_date + 5, current_date + 9),
  ('Esborrany', 'text', 'draft', null, null, null);
insert into public.news (title, body, status, published_at, valid_until) values
  ('Publicada', 'text', 'published', now(), null),
  ('Caducada', 'text', 'published', now(), current_date - 1),
  ('Esborrany', 'text', 'draft', null, null);

\set admin    '''aaaaaaaa-0000-0000-0000-000000000001'''
\set member   '''bbbbbbbb-0000-0000-0000-000000000002'''

-- ---- 1. Visitant anònim: només el contingut publicat -------------------------------------------
select pg_temp.expect(pg_temp.count_as('anon', null, 'select 1 from public.floral_products'), 1, 'anon: només 1 producte (el publicat)');
select pg_temp.expect(pg_temp.count_as('anon', null, 'select 1 from public.promotions'), 1, 'anon: només la promoció vigent');
select pg_temp.expect(pg_temp.count_as('anon', null, 'select 1 from public.news'), 1, 'anon: només la novetat publicada i vigent');
select pg_temp.expect(pg_temp.count_as('anon', null, 'select 1 from public.media_assets'), 1, 'anon: només la foto pública i aprovada');
select pg_temp.expect(pg_temp.count_as('anon', null, 'select 1 from public.categories'), 1, 'anon: veu les categories');
select pg_temp.must_fail('anon', null, 'select 1 from public.profiles', 'anon no pot llegir profiles');
select pg_temp.must_fail('anon', null, 'select created_by from public.floral_products', 'anon no pot llegir created_by');
select pg_temp.must_fail('anon', null, 'select uploaded_by from public.media_assets', 'anon no pot llegir uploaded_by');
select pg_temp.must_fail('anon', null, 'insert into public.news (title, body) values (''x'', ''y'')', 'anon no pot inserir');
select pg_temp.must_fail('anon', null, 'update public.floral_products set name = ''hack''', 'anon no pot editar');
select pg_temp.must_fail('anon', null, 'delete from public.categories', 'anon no pot esborrar');
select pg_temp.must_fail('anon', null, 'select private.is_admin()', 'anon no pot cridar la funció privada');
select pg_temp.expect(pg_temp.count_as('anon', null, 'select 1 from storage.objects'), 0, 'anon no veu cap objecte de Storage (sense llistat)');
select pg_temp.must_fail('anon', null, 'insert into storage.objects (bucket_id, name) values (''public-media'', ''a.jpg'')', 'anon no pot pujar a Storage');
\echo --- anon ok

-- ---- 2. Usuari sense privilegis (member) ------------------------------------------------------
select pg_temp.expect(pg_temp.count_as('authenticated', :member, 'select 1 from public.floral_products'), 1, 'member: només el producte publicat');
select pg_temp.expect(pg_temp.count_as('authenticated', :member, 'select 1 from public.profiles'), 1, 'member: només el seu perfil');
select pg_temp.must_fail('authenticated', :member, 'insert into public.floral_products (slug, name) values (''x'', ''x'')', 'member no pot inserir productes');
select pg_temp.must_touch_nothing('authenticated', :member, 'update public.floral_products set name = ''hack''', 'member no pot editar productes (0 files)');
select pg_temp.must_touch_nothing('authenticated', :member, 'delete from public.news', 'member no pot esborrar novetats (0 files)');
select pg_temp.must_fail('authenticated', :member, 'update public.profiles set role = ''admin'' where id = ''bbbbbbbb-0000-0000-0000-000000000002''', 'member NO es pot fer admin (escalada)');
select pg_temp.must_fail('authenticated', :member, 'update public.profiles set role = ''admin''', 'member NO es pot fer admin (tots els perfils)');
select pg_temp.must_fail('authenticated', :member, 'insert into public.profiles (id, role) values (gen_random_uuid(), ''admin'')', 'member no pot crear perfils');
select pg_temp.must_fail('authenticated', :member, 'delete from public.profiles', 'member no pot esborrar perfils');
select pg_temp.must_fail('authenticated', :member, 'insert into storage.objects (bucket_id, name) values (''public-media'', ''a.jpg'')', 'member no pot pujar a Storage');
select pg_temp.expect(pg_temp.count_as('authenticated', :member, 'select 1 from storage.objects'), 0, 'member no veu cap objecte de Storage');
-- sí que pot canviar el seu nom
set local role authenticated; select set_config('request.jwt.claim.sub', :member, false);
update public.profiles set display_name = 'Membre fictici' where id = 'bbbbbbbb-0000-0000-0000-000000000002';
reset role;
select pg_temp.expect((select count(*) from public.profiles where display_name = 'Membre fictici'), 1, 'member pot canviar el seu nom');
\echo --- member ok

-- ---- 3. Administrador ------------------------------------------------------------------------
select pg_temp.expect(pg_temp.count_as('authenticated', :admin, 'select 1 from public.floral_products'), 3, 'admin: veu tots els productes');
select pg_temp.expect(pg_temp.count_as('authenticated', :admin, 'select 1 from public.promotions'), 4, 'admin: veu totes les promocions');
select pg_temp.expect(pg_temp.count_as('authenticated', :admin, 'select 1 from public.media_assets'), 2, 'admin: veu totes les fotos');
select pg_temp.expect(pg_temp.count_as('authenticated', :admin, 'select 1 from public.profiles'), 2, 'admin: veu tots els perfils');
set local role authenticated; select set_config('request.jwt.claim.sub', :admin, false);
insert into public.floral_products (slug, name, status, published_at) values ('ram-nou', 'Ram nou', 'published', now());
update public.floral_products set name = 'Ram nou editat' where slug = 'ram-nou';
delete from public.floral_products where slug = 'ram-nou';
reset role;
\echo ok  - admin crea, edita i esborra productes
select pg_temp.must_fail('authenticated', :admin, 'update public.profiles set role = ''member'' where id = ''aaaaaaaa-0000-0000-0000-000000000001''', 'ni l''admin no es canvia el rol des de l''API');
-- el trigger també ho atura si algú aconseguís un grant per error
grant update (role) on public.profiles to authenticated;
select pg_temp.must_fail('authenticated', :admin, 'update public.profiles set role = ''member'' where id = ''aaaaaaaa-0000-0000-0000-000000000001''', 'el trigger bloqueja el canvi de rol encara que hi hagués grant');
revoke update (role) on public.profiles from authenticated;
-- Storage com a admin
set local role authenticated; select set_config('request.jwt.claim.sub', :admin, false);
insert into storage.objects (bucket_id, name) values ('public-media', 'rams/ram-3.webp');
insert into storage.objects (bucket_id, name) values ('private-uploads', 'pendents/ram-4.jpg');
reset role;
\echo ok  - admin puja fitxers amb nom segur
select pg_temp.must_fail('authenticated', :admin, 'insert into storage.objects (bucket_id, name) values (''public-media'', ''script.svg'')', 'Storage rebutja .svg');
select pg_temp.must_fail('authenticated', :admin, 'insert into storage.objects (bucket_id, name) values (''public-media'', ''shell.php'')', 'Storage rebutja .php');
select pg_temp.must_fail('authenticated', :admin, 'insert into storage.objects (bucket_id, name) values (''public-media'', ''../fora.jpg'')', 'Storage rebutja ..');
select pg_temp.must_fail('authenticated', :admin, 'insert into storage.objects (bucket_id, name) values (''public-media'', ''MAJUSCULES.jpg'')', 'Storage rebutja noms no normalitzats');
select pg_temp.must_fail('authenticated', :admin, 'insert into storage.objects (bucket_id, name) values (''altre-bucket'', ''a.jpg'')', 'Storage rebutja altres buckets');
select pg_temp.expect((select count(*) from storage.buckets where id = 'public-media' and public and file_size_limit = 5242880 and not ('image/svg+xml' = any (allowed_mime_types))), 1, 'bucket públic: límit 5 MB i sense SVG');
select pg_temp.expect((select count(*) from storage.buckets where id = 'private-uploads' and not public), 1, 'bucket privat: no públic');
\echo --- admin ok

-- ---- 4. Restriccions de dades (com a propietari; han de fallar igualment) ---------------------
do $$
declare t text;
begin
  foreach t in array array[
    $q$insert into public.floral_products (slug, name, price_cents) values ('neg', 'x', -1)$q$,
    $q$insert into public.floral_products (slug, name, status) values ('sense-data', 'x', 'published')$q$,
    $q$insert into public.floral_products (slug, name) values ('Majuscules Rares', 'x')$q$,
    $q$insert into public.media_assets (bucket, path, mime_type, size_bytes) values ('public-media', '../x.webp', 'image/webp', 10)$q$,
    $q$insert into public.media_assets (bucket, path, mime_type, size_bytes) values ('public-media', 'x.svg', 'image/svg+xml', 10)$q$,
    $q$insert into public.media_assets (bucket, path, mime_type, size_bytes) values ('public-media', 'gran.webp', 'image/webp', 99999999)$q$,
    $q$insert into public.media_assets (bucket, path, mime_type, size_bytes, visibility, status) values ('public-media', 'p.webp', 'image/webp', 10, 'public', 'pending')$q$,
    $q$insert into public.media_assets (bucket, path, mime_type, size_bytes, visibility, status) values ('private-uploads', 'p.webp', 'image/webp', 10, 'public', 'approved')$q$,
    $q$insert into public.promotions (title, body, starts_on, ends_on) values ('x', 'y', current_date, current_date - 1)$q$,
    $q$update public.profiles set role = 'superadmin'$q$
  ] loop
    begin
      execute t;
      raise exception 'HAURIA DE FALLAR: %', t;
    exception when check_violation then null;
    end;
  end loop;
  raise notice 'ok  - 10 restriccions de dades rebutgen valors invàlids';
end $$;

rollback;
\echo 'RLS: tot correcte'
