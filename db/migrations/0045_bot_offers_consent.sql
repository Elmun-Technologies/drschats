-- Telegram marketing needs the member's own yes (lib/messaging/outbox.ts): the bot's
-- «Takliflarni yoqish» button sets this; «Takliflarni oʻchirish» clears it. Nobody has it
-- until they press it — no backfill, so the old default («on») is not carried over.
-- Expand-only: one nullable column.
alter table bot_members add column if not exists offers_consent_at timestamptz;
