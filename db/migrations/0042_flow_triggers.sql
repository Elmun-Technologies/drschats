-- Flow triggers added after 0010 (subscription_due — 0017, review_request) were never
-- allowed by the check constraint. ensureDefaultFlows() inserts every default flow in one
-- statement, so the whole insert failed and no default flow was created at all on a fresh
-- database — /admin/flows stayed empty and the bot's abandoned carts had no flow to enter.
-- Widening a check is backward-compatible: the old code writes a subset of these values.
-- Marketing (B1): the frequency cap reads chat-only messages by chat_id.

alter table flows drop constraint if exists flows_trigger_check;
alter table flows add constraint flows_trigger_check check (trigger in (
  'cart_abandoned', 'checkout_dropped', 'first_order_delivered',
  'course_ending', 'lapsed', 'restock', 'birthday',
  'subscription_due', 'review_request'
));

create index if not exists outbound_messages_chat_sent_idx
  on outbound_messages (chat_id, sent_at desc)
  where phone9 is null and status = 'sent';
