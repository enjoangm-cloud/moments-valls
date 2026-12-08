-- =============================================================================================
-- Catàleg floral i sol·licituds d'encàrrec (order_requests)
--
--  1. Columnes de catàleg a floral_products (disponibilitat, destacat, foto de mostra).
--  2. Taula order_requests: SOL·LICITUDS d'encàrrec (no són compres: no hi ha pagaments ni cistella).
--  3. Accés: NOMÉS l'administrador la pot llegir i gestionar. Els visitants NO tenen cap permís
--     aquí. L'enviament públic des del formulari web NO s'activa en aquesta migració: viu a
--     supabase/drafts/order_form_public_insert.sql i només s'aplica quan l'àrea privada, la
--     seguretat i la recepció d'encàrrecs estiguin operatives (vegeu docs/CATALEG.md).
--  4. Retenció: private.purge_old_order_requests() esborra les dades personals vençudes.
-- Provada amb supabase/tests/03_orders.test.sql
-- =============================================================================================

-- 1. Catàleg ---------------------------------------------------------------------------------
alter table public.floral_products
  -- NULL = desconeguda: la web no en mostra res (mai s'inventa estoc).
  add column availability text check (availability is null or availability in ('available', 'limited', 'on-request')),
  -- Rams destacats de temporada: surten primer al catàleg.
  add column featured     boolean not null default false,
  -- true = fitxa de demostració amb foto de mostra (no és un producte real de Moments).
  add column is_sample    boolean not null default false;

-- Les columnes noves són contingut públic dels productes publicats (la política de files ja filtra per estat).
grant select (availability, featured, is_sample) on public.floral_products to anon;

-- 2. Sol·licituds d'encàrrec -----------------------------------------------------------------
create table public.order_requests (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid references public.floral_products (id) on delete set null,
  -- Còpia del nom en el moment de la sol·licitud: l'encàrrec es manté llegible si el producte s'esborra.
  product_name  text not null check (char_length(btrim(product_name)) between 1 and 120),
  customer_name text not null check (char_length(btrim(customer_name)) between 2 and 100),
  phone         text not null check (phone ~ '^\+?[0-9 ()-]{9,20}$'),
  desired_date  date check (desired_date is null or desired_date between date '2026-01-01' and date '2100-01-01'),
  budget_cents  integer check (budget_cents is null or budget_cents between 0 and 1000000),
  message       text check (message is null or char_length(message) <= 1000),
  channel       text not null default 'web' check (channel in ('web', 'whatsapp')),
  status        text not null default 'pendent'
                check (status in ('pendent', 'contactat', 'confirmat', 'en_preparacio', 'completat', 'cancellat')),
  -- Moment en què el client va acceptar la política de privacitat en enviar el formulari.
  consent_at    timestamptz not null,
  -- Camps de gestió: només els toca l'administrador.
  admin_notes   text check (admin_notes is null or char_length(admin_notes) <= 2000),
  contacted_at  timestamptz,
  -- Per a les notificacions futures (correu/WhatsApp al propietari): NULL = encara no avisat.
  notified_at   timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index order_requests_status_idx  on public.order_requests (status, created_at desc);
create index order_requests_product_idx on public.order_requests (product_id);
create trigger order_requests_updated_at before update on public.order_requests
  for each row execute function private.set_updated_at();

alter table public.order_requests enable row level security;

-- Cap permís per defecte: ni els visitants ni els usuaris sense rol d'admin poden fer res.
revoke all on public.order_requests from anon, authenticated;
-- L'administrador (decidit per les polítiques) llegeix, registra (p. ex. un encàrrec rebut per telèfon)
-- i esborra (dret de supressió). De l'edició, només els camps de gestió: mai les dades del client.
grant select, insert, delete on public.order_requests to authenticated;
grant update (status, admin_notes, contacted_at, notified_at) on public.order_requests to authenticated;

create policy "encàrrecs: admin ho veu tot" on public.order_requests
  for select to authenticated using ((select private.is_admin()));
create policy "encàrrecs: admin n'afegeix" on public.order_requests
  for insert to authenticated with check ((select private.is_admin()));
create policy "encàrrecs: admin gestiona" on public.order_requests
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "encàrrecs: admin n'esborra" on public.order_requests
  for delete to authenticated using ((select private.is_admin()));

-- 3. Retenció de dades personals -------------------------------------------------------------
-- Esborra les sol·licituds acabades (completades o cancel·lades) amb més de `retention_months` mesos,
-- i qualsevol altra amb més del doble. Retorna quantes n'ha esborrat. No s'executa sola: es programarà
-- (pg_cron o una tasca programada) quan l'àrea privada estigui en marxa. Veure docs/CATALEG.md.
create or replace function private.purge_old_order_requests(retention_months integer default 12)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare n bigint;
begin
  if retention_months < 1 then raise exception 'retention_months ha de ser >= 1'; end if;
  delete from public.order_requests
  where (status in ('completat', 'cancellat') and updated_at < now() - make_interval(months => retention_months))
     or created_at < now() - make_interval(months => retention_months * 2);
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function private.purge_old_order_requests(integer) from public;
