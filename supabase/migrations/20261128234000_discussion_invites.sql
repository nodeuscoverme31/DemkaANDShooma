create table public.workshop_discussions(card_id uuid primary key references public.workshop_cards(id) on delete restrict, owner_id uuid not null references public.souls(id), invited_id uuid references public.souls(id), invited_at timestamptz, check(invited_id is distinct from owner_id));
alter table public.workshop_discussions enable row level security;
revoke all on public.workshop_discussions from public,anon,authenticated;
grant select on public.workshop_discussions to authenticated;
grant all on public.workshop_discussions to service_role;
insert into public.workshop_discussions(card_id,owner_id) select distinct on(card_id) card_id,sender_id from public.workshop_messages where author_type='human' order by card_id,created_at,id;
create policy "Participants read discussion" on public.workshop_discussions for select to authenticated using ((select auth.jwt()->>'client_id') is null and (owner_id=auth.uid() or invited_id=auth.uid()) and exists(select 1 from public.workshop_cards c join public.memberships m on m.universe_id=c.universe_id where c.id=card_id and m.soul_id=auth.uid()));
create function public.start_workshop_discussion(p_card_id uuid) returns void language plpgsql security definer set search_path='' as $$ begin
if auth.uid() is null or auth.jwt()->>'client_id' is not null or not exists(select 1 from public.workshop_cards c join public.memberships m on m.universe_id=c.universe_id where c.id=p_card_id and m.soul_id=auth.uid()) then raise exception 'Access denied'; end if;
insert into public.workshop_discussions(card_id,owner_id) values(p_card_id,auth.uid()) on conflict(card_id) do nothing;
if not exists(select 1 from public.workshop_discussions where card_id=p_card_id and (owner_id=auth.uid() or invited_id=auth.uid())) then raise exception 'Discussion is private'; end if;
end $$;
create function public.invite_workshop_partner(p_card_id uuid) returns void language plpgsql security definer set search_path='' as $$ declare partner uuid; begin
if auth.uid() is null or auth.jwt()->>'client_id' is not null then raise exception 'Access denied'; end if;
select m.soul_id into strict partner from public.workshop_cards c join public.memberships m on m.universe_id=c.universe_id where c.id=p_card_id and m.soul_id<>auth.uid() and exists(select 1 from public.memberships own where own.universe_id=c.universe_id and own.soul_id=auth.uid());
update public.workshop_discussions set invited_id=partner,invited_at=coalesce(invited_at,now()) where card_id=p_card_id and owner_id=auth.uid();
if not found then raise exception 'Access denied'; end if;
end $$;
revoke all on function public.start_workshop_discussion(uuid),public.invite_workshop_partner(uuid) from public,anon,authenticated;
grant execute on function public.start_workshop_discussion(uuid),public.invite_workshop_partner(uuid) to authenticated;
create policy "Discussion participants only" on public.workshop_messages as restrictive for all to authenticated using (exists(select 1 from public.workshop_discussions d where d.card_id=workshop_messages.card_id and (d.owner_id=auth.uid() or d.invited_id=auth.uid()))) with check (exists(select 1 from public.workshop_discussions d where d.card_id=workshop_messages.card_id and (d.owner_id=auth.uid() or d.invited_id=auth.uid())));