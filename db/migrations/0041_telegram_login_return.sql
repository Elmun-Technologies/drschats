-- «Telegram orqali kirish» on a phone (lib/customer/telegram-login.ts): after «✅ Tasdiqlash»
-- the bot's «Saytga qaytish» button opens the site in whatever browser the phone picks —
-- often Telegram's own, which does not have the cookie of the browser that asked. The button
-- now carries a one-time code that signs that browser in. Expand-only: two nullable columns.

alter table telegram_logins add column if not exists return_hash text;
alter table telegram_logins add column if not exists return_used_at timestamptz;

create unique index if not exists telegram_logins_return_hash_idx on telegram_logins (return_hash) where return_hash is not null;
