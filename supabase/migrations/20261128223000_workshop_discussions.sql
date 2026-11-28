alter table public.memberships add column workshop_ai_consent boolean not null default false;
create table public.workshop_messages (
 id uuid primary key default gen_random_uuid(),
 card_id uuid not null references public.workshop_cards(id) on delete restrict,
 sender_id uuid not null references public.souls(id),
 author_type text not null default 'human' check(author_type in ('human','guardian')),
 content text not null check(char_length(content) between 1 and 16000),
 mode text not null default 'discuss' check(mode in ('develop','discuss','analyze','specification')),
 created_at timestamptz not null default now()
);
create index workshop_messages_card_time on public.workshop_messages(card_id,created_at);
alter table public.workshop_messages enable row level security;
revoke all on public.workshop_messages from public,anon,authenticated;
grant select on public.workshop_messages to authenticated;
grant insert(card_id,sender_id,content,mode) on public.workshop_messages to authenticated;
grant select,insert on public.workshop_messages to service_role;
grant update(workshop_ai_consent) on public.memberships to authenticated;
create policy "Members read card discussions" on public.workshop_messages for select to authenticated using ((select auth.jwt()->>'client_id') is null and exists(select 1 from public.workshop_cards c join public.memberships m on m.universe_id=c.universe_id where c.id=workshop_messages.card_id and m.soul_id=(select auth.uid())));
create policy "Members write own discussion messages" on public.workshop_messages for insert to authenticated with check ((select auth.jwt()->>'client_id') is null and sender_id=(select auth.uid()) and author_type='human' and exists(select 1 from public.workshop_cards c join public.memberships m on m.universe_id=c.universe_id where c.id=workshop_messages.card_id and m.soul_id=(select auth.uid())));