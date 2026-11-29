create table public.quest_progress (
 soul_id uuid not null references public.souls(id), quest text not null check (quest in ('birth-v2')), state jsonb not null check (jsonb_typeof(state)='object' and octet_length(state::text)<=24000), published jsonb check (published is null or (jsonb_typeof(published)='object' and octet_length(published::text)<=24000)), primary key(soul_id,quest)
);
alter table public.quest_progress enable row level security;
revoke all on public.quest_progress from anon, authenticated;
grant select,insert,update on public.quest_progress to authenticated;
create policy own_progress on public.quest_progress for all to authenticated using (soul_id=auth.uid() and auth.jwt()->>'client_id' is null) with check (soul_id=auth.uid() and auth.jwt()->>'client_id' is null);
create function public.reveal_quest(p_quest text) returns table(soul_id uuid, result jsonb) language sql stable security definer set search_path='' as $$
 select q.soul_id,q.published from public.quest_progress q
 where auth.uid() is not null and auth.jwt()->>'client_id' is null and q.quest=p_quest and q.published is not null
 and exists(select 1 from public.quest_progress own where own.soul_id=auth.uid() and own.quest=p_quest and own.published is not null)
 and exists(select 1 from public.memberships a join public.memberships b on a.universe_id=b.universe_id where a.soul_id=auth.uid() and b.soul_id=q.soul_id)
 and exists(select 1 from public.quest_progress other join public.memberships b on b.soul_id=other.soul_id join public.memberships a on a.universe_id=b.universe_id where a.soul_id=auth.uid() and other.soul_id<>auth.uid() and other.quest=p_quest and other.published is not null);
$$;
revoke all on function public.reveal_quest(text) from public,anon,authenticated;
grant execute on function public.reveal_quest(text) to authenticated;
-- Rollback: disable client access first; retain data. Do not drop populated tables without backup and approval.
