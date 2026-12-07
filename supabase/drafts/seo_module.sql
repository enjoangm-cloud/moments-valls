-- ESBORRANY de l'esquema del mòdul SEO multi-client. NO és a supabase/migrations/ a propòsit: no s'aplica a cap projecte.
-- Es prova en un Postgres local (npm run test:db) amb dades fictícies. Per activar-lo, quan el client accepti la proposta:
--   1) copiar-lo a supabase/migrations/<data>_seo_module.sql, 2) repetir les proves, 3) aplicar-lo.
-- Requereix les migracions 20261207100000 i 20261207100100 (private.is_admin(), private.set_updated_at()).
--
-- Model: un "tenant" és un client. Tota taula de dades porta tenant_id. L'aïllament entre clients el fa RLS (private.is_tenant_member),
-- no el codi de la interfície. L'administrador de la plataforma (profiles.role = 'admin') veu tots els tenants.
-- Les escriptures de dades (mètriques, troballes, propostes de la IA) les fa només el servidor amb la clau secreta (service_role).
-- Cap secret d'integració es guarda aquí: només la referència (secret_id) a Supabase Vault.

-- ---------------------------------------------------------------------------------------------
-- 1. Clients i membres
-- ---------------------------------------------------------------------------------------------
create table public.tenants (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 120),
  slug        text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,48}$'),
  status      text not null default 'onboarding' check (status in ('onboarding', 'active', 'paused', 'ended')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger tenants_updated_at before update on public.tenants
  for each row execute function private.set_updated_at();

create table public.tenant_members (
  tenant_id  uuid not null references public.tenants (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  role       text not null check (role in ('owner', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (tenant_id, user_id)
);
create index tenant_members_user_idx on public.tenant_members (user_id);

-- Funcions d'autorització (esquema privat, no exposat a l'API). security definer + search_path buit per evitar abusos.
create or replace function private.is_tenant_member(t uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.is_admin() or exists (
    select 1 from public.tenant_members m where m.tenant_id = t and m.user_id = (select auth.uid()));
$$;
create or replace function private.can_edit_tenant(t uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.is_admin() or exists (
    select 1 from public.tenant_members m
    where m.tenant_id = t and m.user_id = (select auth.uid()) and m.role in ('owner', 'editor'));
$$;
create or replace function private.is_tenant_owner(t uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.is_admin() or exists (
    select 1 from public.tenant_members m
    where m.tenant_id = t and m.user_id = (select auth.uid()) and m.role = 'owner');
$$;
revoke all on function private.is_tenant_member(uuid), private.can_edit_tenant(uuid), private.is_tenant_owner(uuid) from public;
grant execute on function private.is_tenant_member(uuid), private.can_edit_tenant(uuid), private.is_tenant_owner(uuid) to authenticated;

-- ---------------------------------------------------------------------------------------------
-- 2. Llocs web i integracions (sense secrets)
-- ---------------------------------------------------------------------------------------------
create table public.sites (
  id            uuid primary key default gen_random_uuid(),
  tenant_id     uuid not null references public.tenants (id) on delete cascade,
  domain        text not null check (domain ~ '^[a-z0-9.-]+\.[a-z]{2,}$'),
  gsc_property  text,                       -- p. ex. 'sc-domain:exemple.cat' o 'https://exemple.cat/'
  indexable     boolean not null default false,  -- reflecteix el noindex de la demo: no s'analitza res fins que sigui true
  created_at    timestamptz not null default now(),
  unique (tenant_id, domain),
  unique (id, tenant_id)                    -- permet claus foranes que garanteixen el mateix tenant
);

create table public.integrations (
  id            uuid primary key default gen_random_uuid(),
  tenant_id     uuid not null references public.tenants (id) on delete cascade,
  site_id       uuid,
  provider      text not null check (provider in ('gsc', 'gbp')),
  auth_method   text not null check (auth_method in ('service_account', 'oauth')),
  status        text not null default 'pending' check (status in ('pending', 'active', 'error', 'revoked')),
  external_ref  text,                       -- ubicació de GBP, etc.
  secret_id     uuid,                       -- referència a Supabase Vault (mai el secret)
  last_sync_at  timestamptz,
  last_error    text check (char_length(last_error) <= 500),
  created_at    timestamptz not null default now(),
  foreign key (site_id, tenant_id) references public.sites (id, tenant_id) on delete cascade,
  unique (tenant_id, provider, external_ref)
);

-- ---------------------------------------------------------------------------------------------
-- 3. Mètriques (agregades; Google només en conserva 16 mesos, per això les guardem nosaltres)
-- ---------------------------------------------------------------------------------------------
create table public.gsc_daily (
  tenant_id    uuid not null,
  site_id      uuid not null,
  day          date not null,
  search_type  text not null default 'web' check (search_type in ('web', 'image', 'video', 'news', 'discover')),
  clicks       integer not null check (clicks >= 0),
  impressions  integer not null check (impressions >= 0),
  ctr          numeric(7, 6) not null check (ctr between 0 and 1),
  position     numeric(7, 3) not null check (position >= 0),
  primary key (site_id, day, search_type),
  foreign key (site_id, tenant_id) references public.sites (id, tenant_id) on delete cascade
);
create index gsc_daily_tenant_day_idx on public.gsc_daily (tenant_id, day desc);

create table public.gsc_query_page_daily (
  tenant_id    uuid not null,
  site_id      uuid not null,
  day          date not null,
  query        text not null check (char_length(query) <= 200),
  page         text not null check (char_length(page) <= 400),
  country      text not null default '' check (char_length(country) <= 3),
  device       text not null default '' check (device in ('', 'DESKTOP', 'MOBILE', 'TABLET')),
  clicks       integer not null check (clicks >= 0),
  impressions  integer not null check (impressions >= 0),
  position     numeric(7, 3) not null check (position >= 0),
  primary key (site_id, day, query, page, country, device),
  foreign key (site_id, tenant_id) references public.sites (id, tenant_id) on delete cascade
);
create index gsc_qp_tenant_day_idx on public.gsc_query_page_daily (tenant_id, day desc);

create table public.gbp_daily (
  tenant_id       uuid not null,
  integration_id  uuid not null references public.integrations (id) on delete cascade,
  day             date not null,
  metric          text not null check (metric ~ '^[A-Z_]{3,60}$'),
  value           integer not null check (value >= 0),
  primary key (integration_id, day, metric)
);
create index gbp_daily_tenant_day_idx on public.gbp_daily (tenant_id, day desc);

create table public.sync_runs (
  id              uuid primary key default gen_random_uuid(),
  tenant_id       uuid not null references public.tenants (id) on delete cascade,
  integration_id  uuid not null references public.integrations (id) on delete cascade,
  range_start     date not null,
  range_end       date not null check (range_end >= range_start),
  status          text not null default 'pending' check (status in ('pending', 'running', 'ok', 'error')),
  rows_written    integer not null default 0 check (rows_written >= 0),
  error           text check (char_length(error) <= 500),
  started_at      timestamptz,
  finished_at     timestamptz,
  created_at      timestamptz not null default now(),
  unique (integration_id, range_start, range_end)   -- idempotència: no es duplica la mateixa finestra
);

-- ---------------------------------------------------------------------------------------------
-- 4. Troballes (regles deterministes), propostes (IA o regles) i informes
-- ---------------------------------------------------------------------------------------------
create table public.findings (
  id           uuid primary key default gen_random_uuid(),
  tenant_id    uuid not null references public.tenants (id) on delete cascade,
  site_id      uuid,
  rule         text not null check (rule ~ '^[a-z0-9_]{3,60}$'),
  subject_key  text not null check (char_length(subject_key) <= 600),   -- consulta o URL afectada
  period       date not null,                                           -- primer dia del mes analitzat
  severity     text not null check (severity in ('info', 'low', 'medium', 'high')),
  title        text not null check (char_length(title) <= 200),
  evidence     jsonb not null default '{}'::jsonb,                      -- xifres que ho justifiquen
  status       text not null default 'open' check (status in ('open', 'dismissed', 'actioned')),
  detected_at  timestamptz not null default now(),
  foreign key (site_id, tenant_id) references public.sites (id, tenant_id) on delete cascade,
  unique (tenant_id, rule, subject_key, period)
);

create table public.recommendations (
  id            uuid primary key default gen_random_uuid(),
  tenant_id     uuid not null references public.tenants (id) on delete cascade,
  finding_id    uuid references public.findings (id) on delete set null,
  kind          text not null check (kind in ('seo', 'aeo', 'geo', 'content', 'campaign', 'gbp')),
  source        text not null check (source in ('rule', 'ai')),
  title         text not null check (char_length(title) between 1 and 200),
  body          text not null check (char_length(body) <= 6000),   -- sempre es mostra com a TEXT, mai com a HTML
  status        text not null default 'draft'
                check (status in ('draft', 'pending_approval', 'approved', 'rejected', 'applied')),
  approved_by   uuid,                     -- sense FK a propòsit: l'historial d'aprovacions sobreviu si s'esborra l'usuari
  approved_at   timestamptz,
  applied_note  text check (char_length(applied_note) <= 1000),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (status not in ('approved', 'applied') or (approved_by is not null and approved_at is not null))
);
create trigger recommendations_updated_at before update on public.recommendations
  for each row execute function private.set_updated_at();

create table public.reports (
  id            uuid primary key default gen_random_uuid(),
  tenant_id     uuid not null references public.tenants (id) on delete cascade,
  period_month  date not null check (period_month = date_trunc('month', period_month)::date),
  status        text not null default 'draft' check (status in ('draft', 'pending_approval', 'approved', 'rejected', 'sent')),
  summary       jsonb not null default '{}'::jsonb,
  storage_path  text check (storage_path ~ '^[a-z0-9][a-z0-9/_.-]{0,190}\.(pdf|html)$' and storage_path !~ '\.\.'),
  approved_by   uuid,
  approved_at   timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (tenant_id, period_month),
  check (status not in ('approved', 'sent') or (approved_by is not null and approved_at is not null))
);
create trigger reports_updated_at before update on public.reports
  for each row execute function private.set_updated_at();

-- Calendari de temporada per client (Sant Jordi, Dia de la Mare, Tots Sants...). Dades, no codi: cada vertical té el seu.
create table public.seasonal_events (
  id          uuid primary key default gen_random_uuid(),
  tenant_id   uuid not null references public.tenants (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 120),
  starts_on   date not null,
  ends_on     date not null check (ends_on >= starts_on),
  lead_days   integer not null default 30 check (lead_days between 0 and 120)  -- amb quants dies d'antelació es proposa campanya
);

-- Mostra periòdica de preguntes tipus "floristeria a Valls" per mesurar presència a assistents d'IA. És una MOSTRA, no una posició.
create table public.aeo_probes (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references public.tenants (id) on delete cascade,
  question   text not null check (char_length(question) between 5 and 300),
  active     boolean not null default true,
  unique (tenant_id, question)
);
create table public.aeo_probe_results (
  id              uuid primary key default gen_random_uuid(),
  tenant_id       uuid not null references public.tenants (id) on delete cascade,
  probe_id        uuid not null references public.aeo_probes (id) on delete cascade,
  run_on          date not null,
  engine          text not null check (char_length(engine) <= 60),
  mentioned       boolean not null,
  excerpt         text check (char_length(excerpt) <= 500),
  human_verified  boolean not null default false
);

-- ---------------------------------------------------------------------------------------------
-- 5. Control de costos i límits d'ús (només el servidor escriu)
-- ---------------------------------------------------------------------------------------------
create table public.tenant_limits (
  tenant_id           uuid primary key references public.tenants (id) on delete cascade,
  ai_monthly_cap_cents  integer not null default 300 check (ai_monthly_cap_cents between 0 and 100000),
  ai_monthly_jobs_cap   integer not null default 60  check (ai_monthly_jobs_cap between 0 and 10000),
  alert_ratio           numeric(3, 2) not null default 0.80 check (alert_ratio between 0.10 and 1),
  kill_switch           boolean not null default false   -- true = cap crida a la IA per a aquest client
);

create table public.ai_jobs (
  id            uuid primary key default gen_random_uuid(),
  tenant_id     uuid not null references public.tenants (id) on delete cascade,
  kind          text not null check (kind in ('monthly_analysis', 'monthly_report', 'content_proposal', 'aeo_probe')),
  status        text not null default 'reserved' check (status in ('reserved', 'ok', 'error')),
  model         text check (char_length(model) <= 80),
  input_hash    text check (input_hash ~ '^[a-f0-9]{64}$'),  -- evita pagar dues vegades per la mateixa entrada
  est_cost_cents    numeric(10, 4) not null check (est_cost_cents >= 0),
  actual_cost_cents numeric(10, 4) check (actual_cost_cents >= 0),
  input_tokens  integer check (input_tokens >= 0),
  output_tokens integer check (output_tokens >= 0),
  error         text check (char_length(error) <= 500),
  created_at    timestamptz not null default now(),
  finished_at   timestamptz
);
create index ai_jobs_tenant_idx on public.ai_jobs (tenant_id, created_at desc);

create table public.ai_usage (
  tenant_id   uuid not null references public.tenants (id) on delete cascade,
  month       date not null check (month = date_trunc('month', month)::date),
  jobs        integer not null default 0 check (jobs >= 0),
  cost_cents  numeric(12, 4) not null default 0 check (cost_cents >= 0),
  primary key (tenant_id, month)
);

create table public.audit_log (
  id         bigint generated always as identity primary key,
  tenant_id  uuid not null references public.tenants (id) on delete cascade,
  actor      uuid,
  action     text not null check (char_length(action) <= 80),
  entity     text not null check (char_length(entity) <= 60),
  entity_id  uuid,
  at         timestamptz not null default now()
);
create index audit_log_tenant_idx on public.audit_log (tenant_id, at desc);

-- ---------------------------------------------------------------------------------------------
-- 6. Aprovació humana: transicions controlades per la base de dades, no per la interfície
--    draft -> pending_approval -> approved -> applied|sent ; pending_approval -> rejected
--    Només un humà amb sessió i rol owner/admin pot passar a approved, rejected, applied o sent.
--    La IA i els processos del servidor (auth.uid() és null) mai poden aprovar. L'aprovador i l'hora els posa el servidor.
-- ---------------------------------------------------------------------------------------------
create or replace function private.guard_approval() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  final_state text := tg_argv[0];
  uid uuid := (select auth.uid());
begin
  if tg_op = 'INSERT' then
    if new.status not in ('draft', 'pending_approval') then
      raise exception 'Una proposta nova només pot ser draft o pending_approval';
    end if;
    new.approved_by := null; new.approved_at := null;
    return new;
  end if;

  if new.status is not distinct from old.status then
    new.approved_by := old.approved_by; new.approved_at := old.approved_at;   -- no es poden falsejar sense canviar d'estat
    return new;
  end if;

  if not (
       (old.status = 'draft'            and new.status = 'pending_approval')
    or (old.status = 'pending_approval' and new.status in ('approved', 'rejected'))
    or (old.status = 'approved'         and new.status = final_state)
  ) then
    raise exception 'Transició no permesa: % -> %', old.status, new.status;
  end if;

  if new.status in ('approved', 'rejected', final_state) then
    if uid is null or not private.is_tenant_owner(new.tenant_id) then
      raise exception 'Només un propietari del client o l''administrador, amb sessió, pot fer aquest pas';
    end if;
  end if;

  if new.status = 'approved' then
    new.approved_by := uid; new.approved_at := now();
  else
    new.approved_by := old.approved_by; new.approved_at := old.approved_at;
  end if;

  insert into public.audit_log (tenant_id, actor, action, entity, entity_id)
  values (new.tenant_id, uid, old.status || '->' || new.status, tg_table_name, new.id);
  return new;
end $$;
revoke all on function private.guard_approval() from public;

create trigger recommendations_guard before insert or update on public.recommendations
  for each row execute function private.guard_approval('applied');
create trigger reports_guard before insert or update on public.reports
  for each row execute function private.guard_approval('sent');

-- ---------------------------------------------------------------------------------------------
-- 7. Pressupost d'IA: reserva atòmica abans de cridar al proveïdor, i liquidació després.
--    Només service_role pot executar-les (el servidor); mai un navegador.
-- ---------------------------------------------------------------------------------------------
create or replace function public.ai_reserve_budget(p_tenant uuid, p_kind text, p_est_cents numeric, p_input_hash text default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  lim public.tenant_limits%rowtype;
  usage_row public.ai_usage%rowtype;
  m date := date_trunc('month', now())::date;
  job uuid;
begin
  select * into lim from public.tenant_limits where tenant_id = p_tenant for update;   -- bloqueja: dues reserves alhora no se la salten
  if not found then raise exception 'El client no té límits configurats'; end if;
  if lim.kill_switch then raise exception 'IA desactivada per a aquest client'; end if;
  if p_est_cents < 0 then raise exception 'Cost estimat invàlid'; end if;

  insert into public.ai_usage (tenant_id, month) values (p_tenant, m) on conflict do nothing;
  select * into usage_row from public.ai_usage where tenant_id = p_tenant and month = m for update;

  if usage_row.jobs + 1 > lim.ai_monthly_jobs_cap then raise exception 'Límit mensual de peticions assolit'; end if;
  if usage_row.cost_cents + p_est_cents > lim.ai_monthly_cap_cents then raise exception 'Límit mensual de cost assolit'; end if;

  insert into public.ai_jobs (tenant_id, kind, est_cost_cents, input_hash) values (p_tenant, p_kind, p_est_cents, p_input_hash)
  returning id into job;
  update public.ai_usage set jobs = jobs + 1, cost_cents = cost_cents + p_est_cents where tenant_id = p_tenant and month = m;
  return job;
end $$;

create or replace function public.ai_settle_job(p_job uuid, p_ok boolean, p_actual_cents numeric, p_in integer, p_out integer, p_error text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare j public.ai_jobs%rowtype;
begin
  select * into j from public.ai_jobs where id = p_job and status = 'reserved' for update;
  if not found then raise exception 'Petició inexistent o ja liquidada'; end if;
  update public.ai_jobs set status = case when p_ok then 'ok' else 'error' end, actual_cost_cents = p_actual_cents,
    input_tokens = p_in, output_tokens = p_out, error = left(p_error, 500), finished_at = now() where id = p_job;
  -- ajusta el consum reservat al cost real (si va fallar abans de gastar, es retorna la reserva)
  update public.ai_usage set cost_cents = greatest(0, cost_cents - j.est_cost_cents + coalesce(p_actual_cents, 0))
  where tenant_id = j.tenant_id and month = date_trunc('month', j.created_at)::date;
end $$;

revoke all on function public.ai_reserve_budget(uuid, text, numeric, text), public.ai_settle_job(uuid, boolean, numeric, integer, integer, text) from public, anon, authenticated;
grant execute on function public.ai_reserve_budget(uuid, text, numeric, text), public.ai_settle_job(uuid, boolean, numeric, integer, integer, text) to service_role;

-- ---------------------------------------------------------------------------------------------
-- 8. RLS i permisos
-- ---------------------------------------------------------------------------------------------
alter table public.tenants              enable row level security;
alter table public.tenant_members       enable row level security;
alter table public.sites                enable row level security;
alter table public.integrations         enable row level security;
alter table public.gsc_daily            enable row level security;
alter table public.gsc_query_page_daily enable row level security;
alter table public.gbp_daily            enable row level security;
alter table public.sync_runs            enable row level security;
alter table public.findings             enable row level security;
alter table public.recommendations      enable row level security;
alter table public.reports              enable row level security;
alter table public.seasonal_events      enable row level security;
alter table public.aeo_probes           enable row level security;
alter table public.aeo_probe_results    enable row level security;
alter table public.tenant_limits        enable row level security;
alter table public.ai_jobs              enable row level security;
alter table public.ai_usage             enable row level security;
alter table public.audit_log            enable row level security;

-- Visitants (anon): res de tot això.
revoke all on public.tenants, public.tenant_members, public.sites, public.integrations, public.gsc_daily, public.gsc_query_page_daily,
  public.gbp_daily, public.sync_runs, public.findings, public.recommendations, public.reports, public.seasonal_events,
  public.aeo_probes, public.aeo_probe_results, public.tenant_limits, public.ai_jobs, public.ai_usage, public.audit_log
  from anon, authenticated;

-- Usuaris amb sessió: lectura (les polítiques filtren per client). integrations sense secret_id.
grant select on public.tenants, public.tenant_members, public.sites, public.gsc_daily, public.gsc_query_page_daily, public.gbp_daily,
  public.sync_runs, public.findings, public.recommendations, public.reports, public.seasonal_events, public.aeo_probes,
  public.aeo_probe_results, public.tenant_limits, public.ai_usage, public.audit_log to authenticated;
grant select (id, tenant_id, site_id, provider, auth_method, status, external_ref, last_sync_at, last_error, created_at)
  on public.integrations to authenticated;
-- Escriptures permeses des del tauler: canviar l'estat de troballes/propostes/informes (el trigger controla les transicions).
grant update (status) on public.findings, public.recommendations, public.reports to authenticated;
grant update (applied_note) on public.recommendations to authenticated;
-- Només l'administrador gestiona clients, llocs, membres, límits i calendari (les polítiques ho restringeixen).
grant insert, update, delete on public.tenants, public.tenant_members, public.sites, public.tenant_limits,
  public.seasonal_events, public.aeo_probes to authenticated;

create policy tenants_read    on public.tenants for select to authenticated using (private.is_tenant_member(id));
create policy tenants_admin   on public.tenants for all    to authenticated using (private.is_admin()) with check (private.is_admin());

create policy members_read    on public.tenant_members for select to authenticated
  using (user_id = (select auth.uid()) or private.is_admin());
create policy members_admin   on public.tenant_members for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

create policy sites_read      on public.sites for select to authenticated using (private.is_tenant_member(tenant_id));
create policy sites_admin     on public.sites for all    to authenticated using (private.is_admin()) with check (private.is_admin());

create policy integrations_read on public.integrations for select to authenticated using (private.is_tenant_member(tenant_id));

create policy gsc_daily_read  on public.gsc_daily            for select to authenticated using (private.is_tenant_member(tenant_id));
create policy gsc_qp_read     on public.gsc_query_page_daily  for select to authenticated using (private.is_tenant_member(tenant_id));
create policy gbp_daily_read  on public.gbp_daily             for select to authenticated using (private.is_tenant_member(tenant_id));
create policy sync_runs_read  on public.sync_runs             for select to authenticated using (private.is_tenant_member(tenant_id));

create policy findings_read   on public.findings for select to authenticated using (private.is_tenant_member(tenant_id));
create policy findings_update on public.findings for update to authenticated
  using (private.can_edit_tenant(tenant_id)) with check (private.can_edit_tenant(tenant_id));

create policy recs_read       on public.recommendations for select to authenticated using (private.is_tenant_member(tenant_id));
create policy recs_update     on public.recommendations for update to authenticated
  using (private.can_edit_tenant(tenant_id)) with check (private.can_edit_tenant(tenant_id));

create policy reports_read    on public.reports for select to authenticated using (private.is_tenant_member(tenant_id));
create policy reports_update  on public.reports for update to authenticated
  using (private.can_edit_tenant(tenant_id)) with check (private.can_edit_tenant(tenant_id));

create policy seasonal_read   on public.seasonal_events for select to authenticated using (private.is_tenant_member(tenant_id));
create policy seasonal_admin  on public.seasonal_events for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy aeo_probes_read  on public.aeo_probes for select to authenticated using (private.is_tenant_member(tenant_id));
create policy aeo_probes_admin on public.aeo_probes for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy aeo_results_read on public.aeo_probe_results for select to authenticated using (private.is_tenant_member(tenant_id));

create policy limits_read     on public.tenant_limits for select to authenticated using (private.is_tenant_member(tenant_id));
create policy limits_admin    on public.tenant_limits for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy usage_read      on public.ai_usage for select to authenticated using (private.is_tenant_member(tenant_id));
-- ai_jobs: sense política de lectura per a clients (només service_role i l'administrador via SQL); no cal exposar-ho.
create policy audit_read      on public.audit_log for select to authenticated using (private.is_tenant_owner(tenant_id));
