-- Proves del catàleg i de les sol·licituds d'encàrrec (order_requests) amb dades FICTÍCIES.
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

-- ---- dades fictícies ---------------------------------------------------------------------------
insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'propietari@exemple.test'),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'membre@exemple.test');
update public.profiles set role = 'admin' where id = 'aaaaaaaa-0000-0000-0000-000000000001';
\set admin  '''aaaaaaaa-0000-0000-0000-000000000001'''
\set member '''bbbbbbbb-0000-0000-0000-000000000002'''

insert into public.floral_products (id, slug, name, status, published_at, availability, featured, is_sample) values
  ('22222222-0000-0000-0000-000000000001', 'ram-roses', 'Ram de roses', 'published', now(), 'limited', true, true),
  ('22222222-0000-0000-0000-000000000002', 'ram-esborrany', 'Ram esborrany', 'draft', null, null, false, false);
insert into public.order_requests (product_id, product_name, customer_name, phone, consent_at) values
  ('22222222-0000-0000-0000-000000000001', 'Ram de roses', 'Clienta fictícia', '600 000 000', now());

-- ---- 1. Catàleg: columnes noves ----------------------------------------------------------------
select pg_temp.expect(pg_temp.count_as('anon', null, 'select availability, featured, is_sample from public.floral_products'), 1, 'anon llegeix disponibilitat/destacat/mostra del producte publicat');
select pg_temp.must_fail('anon', null, 'update public.floral_products set availability = ''available''', 'anon no pot canviar la disponibilitat');
select pg_temp.must_touch_nothing('authenticated', :member, 'update public.floral_products set featured = true', 'member no pot destacar productes (0 files)');
select pg_temp.must_fail('authenticated', :admin, 'insert into public.floral_products (slug, name, availability) values (''x'', ''x'', ''en-estoc'')', 'disponibilitat invàlida rebutjada');
\echo --- catàleg ok

-- ---- 2. Sense el formulari actiu, els visitants no toquen res ------------------------------------
select pg_temp.must_fail('anon', null, 'select 1 from public.order_requests', 'anon no pot LLEGIR encàrrecs');
select pg_temp.must_fail('anon', null, 'select count(*) from public.order_requests', 'anon no pot ni comptar encàrrecs');
select pg_temp.must_fail('anon', null, 'insert into public.order_requests (product_name, customer_name, phone, consent_at) values (''x'', ''Spam'', ''600000000'', now())', 'anon no pot inserir (formulari no activat)');
select pg_temp.must_fail('anon', null, 'update public.order_requests set status = ''completat''', 'anon no pot editar encàrrecs');
select pg_temp.must_fail('anon', null, 'delete from public.order_requests', 'anon no pot esborrar encàrrecs');
select pg_temp.must_fail('anon', null, 'select private.purge_old_order_requests()', 'anon no pot executar la neteja');

-- ---- 3. Usuari sense rol d'admin ---------------------------------------------------------------
select pg_temp.expect(pg_temp.count_as('authenticated', :member, 'select 1 from public.order_requests'), 0, 'member no veu cap encàrrec');
select pg_temp.must_fail('authenticated', :member, 'insert into public.order_requests (product_name, customer_name, phone, consent_at) values (''x'', ''Spam'', ''600000000'', now())', 'member no pot inserir encàrrecs');
select pg_temp.must_touch_nothing('authenticated', :member, 'update public.order_requests set status = ''completat''', 'member no pot editar encàrrecs (0 files)');
select pg_temp.must_touch_nothing('authenticated', :member, 'delete from public.order_requests', 'member no pot esborrar encàrrecs (0 files)');
select pg_temp.must_fail('authenticated', :member, 'select private.purge_old_order_requests()', 'member no pot executar la neteja');

-- ---- 4. Administrador --------------------------------------------------------------------------
select pg_temp.expect(pg_temp.count_as('authenticated', :admin, 'select 1 from public.order_requests'), 1, 'admin veu els encàrrecs');
set local role authenticated; select set_config('request.jwt.claim.sub', :admin, false);
insert into public.order_requests (product_name, customer_name, phone, channel, consent_at) values ('Orquídies', 'Encàrrec per telèfon', '+34 977 000 000', 'whatsapp', now());
update public.order_requests set status = 'contactat', admin_notes = 'Trucada feta', contacted_at = now() where customer_name = 'Encàrrec per telèfon';
reset role;
select pg_temp.expect((select count(*) from public.order_requests where status = 'contactat'), 1, 'admin registra un encàrrec i en canvia l''estat');
-- les dades del client no es poden editar (només camps de gestió)
select pg_temp.must_fail('authenticated', :admin, 'update public.order_requests set customer_name = ''Altre''', 'ni l''admin no edita el nom del client (grant per columnes)');
select pg_temp.must_fail('authenticated', :admin, 'update public.order_requests set phone = ''600111222''', 'ni l''admin no edita el telèfon del client');
select pg_temp.must_fail('authenticated', :admin, 'update public.order_requests set status = ''enviat''', 'estat invàlid rebutjat');
set local role authenticated; select set_config('request.jwt.claim.sub', :admin, false);
delete from public.order_requests where customer_name = 'Encàrrec per telèfon';
reset role;
select pg_temp.expect((select count(*) from public.order_requests), 1, 'admin pot esborrar un encàrrec (dret de supressió)');
\echo --- admin ok

-- ---- 5. Restriccions de dades (com a propietari; han de fallar igualment) -----------------------
do $$
declare t text;
begin
  foreach t in array array[
    $q$insert into public.order_requests (product_name, customer_name, phone, consent_at) values ('x', 'A', '600000000', now())$q$,
    $q$insert into public.order_requests (product_name, customer_name, phone, consent_at) values ('x', 'Nom', 'abc', now())$q$,
    $q$insert into public.order_requests (product_name, customer_name, phone, consent_at) values ('x', 'Nom', '1; drop table x', now())$q$,
    $q$insert into public.order_requests (product_name, customer_name, phone, consent_at) values ('', 'Nom', '600000000', now())$q$,
    $q$insert into public.order_requests (product_name, customer_name, phone, consent_at, message) values ('x', 'Nom', '600000000', now(), repeat('a', 1001))$q$,
    $q$insert into public.order_requests (product_name, customer_name, phone, consent_at, budget_cents) values ('x', 'Nom', '600000000', now(), -5)$q$,
    $q$insert into public.order_requests (product_name, customer_name, phone, consent_at, desired_date) values ('x', 'Nom', '600000000', now(), date '1999-01-01')$q$,
    $q$insert into public.order_requests (product_name, customer_name, phone, consent_at, channel) values ('x', 'Nom', '600000000', now(), 'sms')$q$,
    $q$insert into public.order_requests (product_name, customer_name, phone, consent_at, status) values ('x', 'Nom', '600000000', now(), 'pagat')$q$,
    $q$insert into public.order_requests (product_name, customer_name, phone) values ('x', 'Nom', '600000000')$q$
  ] loop
    begin
      execute t;
      raise exception 'HAURIA DE FALLAR: %', t;
    exception when check_violation or not_null_violation then null;
    end;
  end loop;
  raise notice 'ok  - 10 restriccions de dades rebutgen valors invàlids';
end $$;

-- ---- 6. Esborrar un producte no esborra l'encàrrec ---------------------------------------------
delete from public.floral_products where slug = 'ram-roses';
select pg_temp.expect((select count(*) from public.order_requests where product_id is null and product_name = 'Ram de roses'), 1, 'esborrar el producte conserva l''encàrrec (amb el nom copiat)');

-- ---- 7. Retenció de dades personals ------------------------------------------------------------
delete from public.order_requests;
insert into public.order_requests (product_name, customer_name, phone, consent_at, status, created_at, updated_at) values
  ('x', 'Acabat vell',        '600000001', now(), 'completat', now() - interval '14 months', now() - interval '13 months'),
  ('x', 'Acabat recent',      '600000002', now(), 'completat', now() - interval '3 months',  now() - interval '2 months'),
  ('x', 'Pendent 13 mesos',   '600000003', now(), 'pendent',   now() - interval '13 months', now() - interval '13 months'),
  ('x', 'Pendent 25 mesos',   '600000004', now(), 'pendent',   now() - interval '25 months', now() - interval '25 months'),
  ('x', 'Cancel·lat vell',    '600000005', now(), 'cancellat', now() - interval '15 months', now() - interval '14 months');
select pg_temp.expect(private.purge_old_order_requests(12), 3, 'la neteja esborra 3 encàrrecs vençuts');
select pg_temp.expect((select count(*) from public.order_requests), 2, 'en queden 2 (l''acabat recent i el pendent de 13 mesos)');
select pg_temp.expect((select count(*) from public.order_requests where customer_name in ('Acabat recent', 'Pendent 13 mesos')), 2, 'queden els que toca');
do $$ begin
  begin perform private.purge_old_order_requests(0); raise exception 'HAURIA DE FALLAR: retenció 0';
  exception when raise_exception then if sqlerrm like 'HAURIA%' then raise; end if; end;
end $$;
\echo --- retenció ok

-- ---- 8. Formulari públic (esborrany): només crear sol·licituds pendents -------------------------
\i supabase/drafts/order_form_public_insert.sql
delete from public.order_requests;

set local role anon;
insert into public.order_requests (product_name, customer_name, phone, desired_date, budget_cents, message, consent_at)
  values ('Ram de tulipes', 'Visitant fictici', '600 123 456', current_date + 3, 3500, 'Per a una celebració.', now());
reset role;
select pg_temp.expect((select count(*) from public.order_requests where status = 'pendent' and channel = 'web' and customer_name = 'Visitant fictici'), 1, 'anon pot crear una sol·licitud pendent (un cop activat el formulari)');
select pg_temp.must_fail('anon', null, 'insert into public.order_requests (product_name, customer_name, phone, consent_at, status) values (''x'', ''Nom'', ''600000000'', now(), ''confirmat'')', 'anon no pot triar l''estat (grant per columnes)');
select pg_temp.must_fail('anon', null, 'insert into public.order_requests (product_name, customer_name, phone, consent_at, admin_notes) values (''x'', ''Nom'', ''600000000'', now(), ''nota'')', 'anon no pot escriure notes d''admin');
select pg_temp.must_fail('anon', null, 'insert into public.order_requests (product_name, customer_name, phone, consent_at, channel) values (''x'', ''Nom'', ''600000000'', now(), ''whatsapp'')', 'anon no pot triar el canal (grant per columnes)');
select pg_temp.must_fail('anon', null, 'insert into public.order_requests (product_name, customer_name, phone, consent_at) values (''x'', ''Nom'', ''600000000'', now() - interval ''2 days'')', 'anon no pot falsejar un consentiment antic');
select pg_temp.must_fail('anon', null, 'insert into public.order_requests (product_name, customer_name, phone, consent_at) values (''x'', ''Nom'', ''600000000'', now() + interval ''2 days'')', 'anon no pot falsejar un consentiment futur');
select pg_temp.must_fail('anon', null, 'insert into public.order_requests (product_name, customer_name, phone, consent_at) values (''x'', ''Nom'', ''no-es-telefon'', now())', 'anon: telèfon invàlid rebutjat');
select pg_temp.must_fail('anon', null, 'insert into public.order_requests (product_name, customer_name, phone, consent_at) values (''x'', ''Nom'', ''600000000'', now()) returning id', 'anon no pot recuperar la fila que ha inserit');
select pg_temp.must_fail('anon', null, 'select 1 from public.order_requests', 'anon segueix sense poder LLEGIR encàrrecs');
select pg_temp.must_fail('anon', null, 'update public.order_requests set status = ''completat''', 'anon segueix sense poder editar');
select pg_temp.must_fail('anon', null, 'delete from public.order_requests', 'anon segueix sense poder esborrar');
select pg_temp.expect(pg_temp.count_as('authenticated', :admin, 'select 1 from public.order_requests'), 1, 'admin veu la sol·licitud del visitant');
select pg_temp.expect(pg_temp.count_as('authenticated', :member, 'select 1 from public.order_requests'), 0, 'member no veu la sol·licitud del visitant');
\echo --- formulari públic ok

rollback;
\echo 'Encàrrecs: tot correcte'
