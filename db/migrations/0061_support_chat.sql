-- Club bot support as a conversation (lib/bot/support.ts). Until now a ticket
-- held one question and one answer, and whatever the customer wrote next, or
-- sent as a photo or a voice message, was not kept anywhere.
create table if not exists bot_messages (
  id bigserial primary key,
  chat_id bigint not null,
  ticket_id bigint references bot_tickets(id) on delete set null,
  -- in: the customer, out: an operator, bot: an automatic answer, note: written by the site for the operator
  direction text not null check (direction in ('in', 'out', 'bot', 'note')),
  kind text not null default 'text' check (kind in ('text', 'photo', 'voice', 'audio', 'video', 'document', 'location')),
  text text,
  -- Telegram keeps the file; here only its id, name, type and size.
  file jsonb,
  tg_message_id bigint,
  -- bot_jobs.dedupe_key of an operator's answer: whether it arrived is read from there.
  job_key text unique,
  admin_name text,
  created_at timestamptz not null default now()
);
create index if not exists bot_messages_chat_idx on bot_messages (chat_id, created_at desc);
create unique index if not exists bot_messages_tg_idx on bot_messages (chat_id, tg_message_id) where tg_message_id is not null;

-- When the customer started waiting, when the group last heard of this chat, when it was reminded.
alter table bot_tickets add column if not exists waiting_since timestamptz;
alter table bot_tickets add column if not exists notified_at timestamptz;
alter table bot_tickets add column if not exists reminded_at timestamptz;
create index if not exists bot_tickets_chat_idx on bot_tickets (chat_id);

insert into bot_messages (chat_id, ticket_id, direction, text, created_at)
select chat_id, id, case when category = 'club-conflict' then 'note' else 'in' end, text, created_at from bot_tickets
union all
select chat_id, id, 'out', reply, coalesce(answered_at, created_at) from bot_tickets where reply is not null;
