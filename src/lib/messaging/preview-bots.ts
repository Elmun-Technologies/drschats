/*
  Link previews and crawlers: they are redirected like anyone, never counted.

  "telegram" alone is not a preview: Telegram's in-app browser and Mini App
  on Android say "Telegram-Android" in their user agent, and every click
  from a bot message was going uncounted. The link preview robot is
  "TelegramBot", which "bot" already matches.
*/
export const PREVIEW_BOTS = /bot|crawler|spider|preview|facebookexternalhit|whatsapp|slack|discord|vkshare|skype/i;
