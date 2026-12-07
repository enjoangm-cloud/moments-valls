-- Proves de l'ESBORRANY del mòdul SEO multi-client (supabase/drafts/seo_module.sql) amb dades FICTÍCIES.
-- Comprova sobretot: aïllament entre clients, que la IA mai aprova, límits de cost i que no es filtren secrets.
\set ON_ERROR_STOP on
\set QUIET on
\o /dev/null

-- service_role a Supabase real té tots els permisos a public; l'emulem aquí.
grant all on all tables in schema public to service_role;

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
  raise notice 'ok  - %', label;
end $$;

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

create function pg_temp.must_touch_one(role_name text, who uuid, stmt text, label text) returns void language plpgsql as $$
declare n bigint;
begin
  perform set_config('request.jwt.claim.sub', coalesce(who::text, ''), false);
  execute format('set local role %I', role_name);
  execute stmt;
  get diagnostics n = row_count;
  execute 'reset role';
  if n <> 1 then raise exception 'HAURIA DE TOCAR 1 FILA (%): ha tocat %', label, n; end if;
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
  ('a0000000-0000-0000-0000-000000000001', 'admin@plataforma.test'),
  ('a0000000-0000-0000-0000-000000000002', 'propietari1@client1.test'),
  ('a0000000-0000-0000-0000-000000000003', 'visor1@client1.test'),
  ('a0000000-0000-0000-0000-000000000004', 'editor1@client1.test'),
  ('a0000000-0000-0000-0000-000000000005', 'propietari2@client2.test'),
  ('a0000000-0000-0000-0000-000000000006', 'sensemembre@exemple.test');
update public.profiles set role = 'admin' where id = 'a0000000-0000-0000-0000-000000000001';

insert into public.tenants (id, name, slug, status) values
  ('c1000000-0000-0000-0000-000000000001', 'Client u', 'client-u', 'active'),
  ('c2000000-0000-0000-0000-000000000002', 'Client dos', 'client-dos', 'active');
insert into public.tenant_members (tenant_id, user_id, role) values
  ('c1000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000002', 'owner'),
  ('c1000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000003', 'viewer'),
  ('c1000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000004', 'editor'),
  ('c2000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000005', 'owner');
insert into public.sites (id, tenant_id, domain) values
  ('51000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'client-u.test'),
  ('52000000-0000-0000-0000-000000000002', 'c2000000-0000-0000-0000-000000000002', 'client-dos.test');
insert into public.integrations (id, tenant_id, site_id, provider, auth_method, secret_id, last_error) values
  ('11000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', '51000000-0000-0000-0000-000000000001',
   'gsc', 'service_account', gen_random_uuid(), null);
insert into public.gsc_daily (tenant_id, site_id, day, clicks, impressions, ctr, position) values
  ('c1000000-0000-0000-0000-000000000001', '51000000-0000-0000-0000-000000000001', '2026-11-01', 5, 100, 0.05, 8.2),
  ('c1000000-0000-0000-0000-000000000001', '51000000-0000-0000-0000-000000000001', '2026-11-02', 6, 110, 0.054, 7.9),
  ('c2000000-0000-0000-0000-000000000002', '52000000-0000-0000-0000-000000000002', '2026-11-01', 9, 300, 0.03, 12.0);
insert into public.findings (id, tenant_id, rule, subject_key, period, severity, title) values
  ('f1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'striking_distance', 'floristeria valls',
   '2026-11-01', 'medium', 'Consulta a prop de la primera pàgina'),
  ('f2000000-0000-0000-0000-000000000002', 'c2000000-0000-0000-0000-000000000002', 'low_ctr', 'x', '2026-11-01', 'low', 'CTR baix');
insert into public.recommendations (id, tenant_id, kind, source, title, body) values
  ('e1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'seo', 'ai', 'Proposta 1', 'text'),
  ('e1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000001', 'campaign', 'ai', 'Proposta 2', 'text'),
  ('e2000000-0000-0000-0000-000000000003', 'c2000000-0000-0000-0000-000000000002', 'seo', 'ai', 'Proposta client dos', 'text');
insert into public.tenant_limits (tenant_id, ai_monthly_cap_cents, ai_monthly_jobs_cap) values
  ('c1000000-0000-0000-0000-000000000001', 100, 5),
  ('c2000000-0000-0000-0000-000000000002', 100, 5);

\set admin   '''a0000000-0000-0000-0000-000000000001'''
\set own1    '''a0000000-0000-0000-0000-000000000002'''
\set viewer1 '''a0000000-0000-0000-0000-000000000003'''
\set editor1 '''a0000000-0000-0000-0000-000000000004'''
\set own2    '''a0000000-0000-0000-0000-000000000005'''
\set nobody  '''a0000000-0000-0000-0000-000000000006'''
\set t1      '''c1000000-0000-0000-0000-000000000001'''
\set t2      '''c2000000-0000-0000-0000-000000000002'''

-- ---- 1. Anònim: res --------------------------------------------------------------------------
select pg_temp.must_fail('anon', null, 'select 1 from public.tenants', 'anon no llegeix tenants');
select pg_temp.must_fail('anon', null, 'select 1 from public.gsc_daily', 'anon no llegeix mètriques');
select pg_temp.must_fail('anon', null, 'select 1 from public.recommendations', 'anon no llegeix propostes');
select pg_temp.must_fail('anon', null, 'select public.ai_reserve_budget(''c1000000-0000-0000-0000-000000000001'', ''monthly_report'', 1)', 'anon no pot gastar pressupost d''IA');
\echo --- anon ok

-- ---- 2. Aïllament entre clients --------------------------------------------------------------
select pg_temp.expect(pg_temp.count_as('authenticated', :own1, 'select 1 from public.tenants'), 1, 'propietari 1: només veu el seu client');
select pg_temp.expect(pg_temp.count_as('authenticated', :own1, 'select 1 from public.gsc_daily'), 2, 'propietari 1: només les seves 2 files de mètriques');
select pg_temp.expect(pg_temp.count_as('authenticated', :own1, 'select 1 from public.findings'), 1, 'propietari 1: només les seves troballes');
select pg_temp.expect(pg_temp.count_as('authenticated', :own1, 'select 1 from public.recommendations'), 2, 'propietari 1: només les seves propostes');
select pg_temp.expect(pg_temp.count_as('authenticated', :own1, 'select 1 from public.tenant_members'), 1, 'propietari 1: només la seva pertinença');
select pg_temp.expect(pg_temp.count_as('authenticated', :own2, 'select 1 from public.gsc_daily'), 1, 'propietari 2: només la seva fila');
select pg_temp.expect(pg_temp.count_as('authenticated', :own2, 'select 1 from public.recommendations'), 1, 'propietari 2: només la seva proposta');
select pg_temp.expect(pg_temp.count_as('authenticated', :nobody, 'select 1 from public.tenants'), 0, 'usuari sense pertinença: 0 clients');
select pg_temp.expect(pg_temp.count_as('authenticated', :nobody, 'select 1 from public.gsc_daily'), 0, 'usuari sense pertinença: 0 mètriques');
select pg_temp.expect(pg_temp.count_as('authenticated', :admin, 'select 1 from public.tenants'), 2, 'administrador: veu els 2 clients');
select pg_temp.expect(pg_temp.count_as('authenticated', :admin, 'select 1 from public.gsc_daily'), 3, 'administrador: veu totes les mètriques');
select pg_temp.must_fail('authenticated', :own1, 'select secret_id from public.integrations', 'ningú (ni el propietari) pot llegir secret_id');
select pg_temp.expect(pg_temp.count_as('authenticated', :own1, 'select id, status, last_error from public.integrations'), 1, 'propietari 1: veu l''estat de la integració sense el secret');
select pg_temp.must_fail('authenticated', :own1, 'insert into public.tenants (name, slug) values (''Intrús'', ''intrus'')', 'un client no pot crear clients');
select pg_temp.must_fail('authenticated', :own1, 'insert into public.tenant_members (tenant_id, user_id, role) values (''c1000000-0000-0000-0000-000000000001'', ''a0000000-0000-0000-0000-000000000006'', ''owner'')', 'un client no pot afegir membres');
select pg_temp.must_fail('authenticated', :own1, 'insert into public.gsc_daily (tenant_id, site_id, day, clicks, impressions, ctr, position) values (''c1000000-0000-0000-0000-000000000001'', ''51000000-0000-0000-0000-000000000001'', ''2026-11-09'', 1, 1, 1, 1)', 'un client no pot escriure mètriques');
select pg_temp.must_fail('authenticated', :own1, 'select 1 from public.ai_jobs', 'un client no pot llegir ai_jobs');
\echo --- aïllament ok

-- ---- 3. Aprovació humana ---------------------------------------------------------------------
select pg_temp.must_touch_nothing('authenticated', :viewer1, 'update public.recommendations set status = ''pending_approval'' where id = ''e1000000-0000-0000-0000-000000000001''', 'visor no pot canviar l''estat (0 files)');
select pg_temp.must_touch_nothing('authenticated', :own2, 'update public.recommendations set status = ''pending_approval'' where id = ''e1000000-0000-0000-0000-000000000001''', 'propietari d''un altre client no pot tocar-la (0 files)');
select pg_temp.must_touch_one('authenticated', :editor1, 'update public.recommendations set status = ''pending_approval'' where id = ''e1000000-0000-0000-0000-000000000001''', 'editor pot enviar a aprovació');
select pg_temp.must_fail('authenticated', :editor1, 'update public.recommendations set status = ''approved'' where id = ''e1000000-0000-0000-0000-000000000001''', 'editor NO pot aprovar');
select pg_temp.must_fail('authenticated', :own1, 'update public.recommendations set status = ''approved'' where id = ''e1000000-0000-0000-0000-000000000002''', 'no es pot saltar pas (draft -> approved)');
select pg_temp.must_fail('authenticated', :own1, 'update public.recommendations set status = ''approved'', approved_by = ''a0000000-0000-0000-0000-000000000005'' where id = ''e1000000-0000-0000-0000-000000000001''', 'no es pot falsejar approved_by (sense permís de columna)');
select pg_temp.must_fail('service_role', null, 'update public.recommendations set status = ''approved'' where id = ''e1000000-0000-0000-0000-000000000001''', 'el servidor/IA (sense sessió humana) NO pot aprovar');
select pg_temp.must_fail('service_role', null, 'insert into public.recommendations (tenant_id, kind, source, title, body, status) values (''c1000000-0000-0000-0000-000000000001'', ''seo'', ''ai'', ''x'', ''y'', ''approved'')', 'la IA no pot inserir una proposta ja aprovada');
select pg_temp.must_fail('service_role', null, 'insert into public.reports (tenant_id, period_month, status) values (''c1000000-0000-0000-0000-000000000001'', ''2026-11-01'', ''sent'')', 'la IA no pot inserir un informe ja enviat');
select pg_temp.must_touch_one('authenticated', :own1, 'update public.recommendations set status = ''approved'' where id = ''e1000000-0000-0000-0000-000000000001''', 'el propietari SÍ pot aprovar');
select pg_temp.expect((select count(*) from public.recommendations where id = 'e1000000-0000-0000-0000-000000000001'
  and approved_by = 'a0000000-0000-0000-0000-000000000002' and approved_at is not null), 1, 'approved_by i approved_at els posa el servidor');
select pg_temp.must_fail('authenticated', :own1, 'update public.recommendations set status = ''draft'' where id = ''e1000000-0000-0000-0000-000000000001''', 'no es pot tornar enrere des d''approved');
select pg_temp.must_touch_one('authenticated', :own1, 'update public.recommendations set status = ''applied'' where id = ''e1000000-0000-0000-0000-000000000001''', 'el propietari marca com a aplicada');
select pg_temp.expect(pg_temp.count_as('authenticated', :own1, 'select 1 from public.audit_log'), 3, 'el propietari veu 3 entrades d''auditoria (les seves transicions)');
select pg_temp.expect(pg_temp.count_as('authenticated', :viewer1, 'select 1 from public.audit_log'), 0, 'el visor no veu l''auditoria');
select pg_temp.expect(pg_temp.count_as('authenticated', :own2, 'select 1 from public.audit_log'), 0, 'l''altre client no veu l''auditoria d''aquest');
select pg_temp.must_touch_nothing('authenticated', :viewer1, 'update public.findings set status = ''dismissed''', 'visor no pot descartar troballes (0 files)');
select pg_temp.must_touch_one('authenticated', :editor1, 'update public.findings set status = ''dismissed'' where id = ''f1000000-0000-0000-0000-000000000001''', 'editor pot descartar una troballa del seu client');
\echo --- aprovació ok

-- ---- 4. Control de costos --------------------------------------------------------------------
select pg_temp.must_fail('authenticated', :own1, 'select public.ai_reserve_budget(''c1000000-0000-0000-0000-000000000001'', ''monthly_report'', 1)', 'un usuari amb sessió no pot gastar pressupost d''IA');
select pg_temp.expect(pg_temp.count_as('service_role', null, 'select public.ai_reserve_budget(''c1000000-0000-0000-0000-000000000001'', ''monthly_report'', 60)'), 1, 'reserva de 60 cèntims (límit 100) permesa');
select pg_temp.must_fail('service_role', null, 'select public.ai_reserve_budget(''c1000000-0000-0000-0000-000000000001'', ''monthly_report'', 60)', 'segona reserva de 60 supera el límit de cost');
select pg_temp.expect((select (cost_cents * 100)::bigint from public.ai_usage where tenant_id = 'c1000000-0000-0000-0000-000000000001'), 6000, 'el consum reservat és 60 cèntims');
-- liquidació: la crida va costar només 10 cèntims → es retorna la diferència i la reserva següent ja hi cap
select pg_temp.expect(pg_temp.count_as('service_role', null,
  'select public.ai_settle_job((select id from public.ai_jobs where tenant_id = ''c1000000-0000-0000-0000-000000000001'' limit 1), true, 10, 1000, 200)'), 1, 'liquidació del cost real');
select pg_temp.expect((select (cost_cents * 100)::bigint from public.ai_usage where tenant_id = 'c1000000-0000-0000-0000-000000000001'), 1000, 'després de liquidar, el consum és el real (10 cèntims)');
select pg_temp.must_fail('service_role', null, 'select public.ai_settle_job((select id from public.ai_jobs where tenant_id = ''c1000000-0000-0000-0000-000000000001'' limit 1), true, 10, 1, 1)', 'una petició no es pot liquidar dues vegades');
select pg_temp.expect(pg_temp.count_as('service_role', null, 'select public.ai_reserve_budget(''c1000000-0000-0000-0000-000000000001'', ''monthly_report'', 60)'), 1, 'ara la segona reserva ja hi cap');
update public.tenant_limits set kill_switch = true where tenant_id = 'c1000000-0000-0000-0000-000000000001';
select pg_temp.must_fail('service_role', null, 'select public.ai_reserve_budget(''c1000000-0000-0000-0000-000000000001'', ''monthly_report'', 1)', 'el kill switch bloqueja la IA d''un client');
select pg_temp.expect(pg_temp.count_as('service_role', null, 'select public.ai_reserve_budget(''c2000000-0000-0000-0000-000000000002'', ''monthly_report'', 1)'), 1, 'el kill switch d''un client no afecta l''altre');
-- límit de peticions
update public.tenant_limits set ai_monthly_jobs_cap = 1 where tenant_id = 'c2000000-0000-0000-0000-000000000002';
select pg_temp.must_fail('service_role', null, 'select public.ai_reserve_budget(''c2000000-0000-0000-0000-000000000002'', ''monthly_report'', 1)', 'el límit de peticions mensuals s''aplica');
\echo --- costos ok

-- ---- 5. Integritat de dades ------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    $q$insert into public.gsc_daily (tenant_id, site_id, day, clicks, impressions, ctr, position)
       values ('c2000000-0000-0000-0000-000000000002', '51000000-0000-0000-0000-000000000001', '2026-11-05', 1, 1, 0.1, 1)$q$,    -- lloc d'un client amb tenant d'un altre
    $q$insert into public.sync_runs (tenant_id, integration_id, range_start, range_end) values
       ('c1000000-0000-0000-0000-000000000001', '11000000-0000-0000-0000-000000000001', '2026-11-01', '2026-11-03'),
       ('c1000000-0000-0000-0000-000000000001', '11000000-0000-0000-0000-000000000001', '2026-11-01', '2026-11-03')$q$,             -- finestra duplicada
    $q$insert into public.reports (tenant_id, period_month) values ('c1000000-0000-0000-0000-000000000001', '2026-11-15')$q$,       -- no és dia 1
    $q$insert into public.reports (tenant_id, period_month, storage_path) values ('c1000000-0000-0000-0000-000000000001', '2026-10-01', '../x.pdf')$q$,
    $q$insert into public.tenants (name, slug) values ('x', 'Majúscules')$q$,
    $q$insert into public.tenant_limits (tenant_id, ai_monthly_cap_cents) values ('c2000000-0000-0000-0000-000000000002', 5)$q$      -- ja existeix
  ] loop
    begin
      execute t;
      raise exception 'HAURIA DE FALLAR: %', t;
    exception when check_violation or foreign_key_violation or unique_violation then null;
    end;
  end loop;
  raise notice 'ok  - 6 restriccions d''integritat rebutgen dades invàlides (inclou aïllament per clau forana)';
end $$;

-- ---- 6. Sortida d'un client: tot s'esborra en cascada ----------------------------------------
delete from public.tenants where id = 'c1000000-0000-0000-0000-000000000001';
select pg_temp.expect((select count(*) from public.gsc_daily where tenant_id = 'c1000000-0000-0000-0000-000000000001')
  + (select count(*) from public.recommendations where tenant_id = 'c1000000-0000-0000-0000-000000000001')
  + (select count(*) from public.sites where tenant_id = 'c1000000-0000-0000-0000-000000000001')
  + (select count(*) from public.ai_jobs where tenant_id = 'c1000000-0000-0000-0000-000000000001')
  + (select count(*) from public.audit_log where tenant_id = 'c1000000-0000-0000-0000-000000000001'), 0, 'esborrar un client n''elimina totes les dades');
select pg_temp.expect((select count(*) from public.gsc_daily where tenant_id = 'c2000000-0000-0000-0000-000000000002'), 1, 'i no toca les de l''altre client');

rollback;
\echo 'MODUL SEO (esborrany): tot correcte'
