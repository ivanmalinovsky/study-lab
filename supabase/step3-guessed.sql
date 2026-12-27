-- Apply before deploying 4.2.6, after explicit approval of the new-column grant.
-- Existing owner_only RLS already limits UPDATE to auth.uid() = user_id.
-- No existing rows are rewritten, deleted, or seeded.
begin;
alter table public.attempts add column if not exists guessed boolean;
-- Required for a guess marked after the original INSERT. No table-wide UPDATE.
grant update (guessed) on table public.attempts to authenticated;
commit;
