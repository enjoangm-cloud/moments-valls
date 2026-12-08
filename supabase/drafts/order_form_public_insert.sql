-- =============================================================================================
-- ESBORRANY — NO és a supabase/migrations/ a propòsit. NO aplicar encara.
--
-- Permet que un visitant ENVIÏ una sol·licitud d'encàrrec des del formulari web (només crear-la:
-- mai llegir-la, editar-la ni esborrar-la, ni la seva ni la dels altres).
--
-- Aplicar NOMÉS quan es compleixi tot això (vegeu docs/CATALEG.md, «Activar el formulari»):
--   1. L'àrea privada permet veure i gestionar els encàrrecs, amb accés d'administrador segur.
--   2. La recepció funciona: el propietari rep avís de cada encàrrec nou (correu o similar).
--   3. El formulari valida al servidor (Route Handler de Next.js), amb protecció contra spam
--      (camp trampa, límit de freqüència i/o Turnstile) i sense desar res abans de validar-ho.
--   4. Hi ha política de privacitat publicada (qui, per a què, quant de temps) i s'ha acceptat.
-- Mentre no s'apliqui, qualsevol intent d'inserir com a visitant és rebutjat per Postgres.
-- Provat a supabase/tests/03_orders.test.sql.
-- =============================================================================================

-- El visitant només pot omplir les dades que dóna el client. Estat, notes i avisos queden fora.
grant insert (product_id, product_name, customer_name, phone, desired_date, budget_cents, message, consent_at)
  on public.order_requests to anon;

create policy "encàrrecs: el públic només en pot crear de pendents" on public.order_requests
  for insert to anon
  with check (
    status = 'pendent'
    and channel = 'web'
    and admin_notes is null and contacted_at is null and notified_at is null
    -- el consentiment és d'ara mateix (no una data antiga ni del futur)
    and consent_at between now() - interval '1 hour' and now() + interval '5 minutes'
  );
-- Sense política de select/update/delete per a anon: un visitant mai no veu cap sol·licitud,
-- ni tan sols la que acaba d'enviar (el formulari no ha de demanar l'enregistrament de tornada).
