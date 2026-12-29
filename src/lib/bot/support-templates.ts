/*
  Ready answers for the support chat: one click puts the text into the field,
  the operator reads it and sends. Written in the customer's language; the
  button itself is named in the operator's. Nothing here promises a date.
*/
export const REPLY_TEMPLATES: { label: string; uz: string; ru: string }[] = [
  {
    label: "Bugun joʻnatamiz",
    uz: "Assalomu alaykum! Buyurtmangizni bugun joʻnatamiz. Joʻnatilgach, shu chatga xabar keladi.",
    ru: "Здравствуйте! Ваш заказ отправим сегодня. Когда он уедет, вы получите сообщение в этом чате.",
  },
  {
    label: "Kuryerga berildi",
    uz: "Assalomu alaykum! Buyurtmangiz kuryerga topshirildi. Savolingiz boʻlsa, shu yerga yozing.",
    ru: "Здравствуйте! Ваш заказ передан курьеру. Если будут вопросы — напишите сюда.",
  },
  {
    label: "Manzilni aniqlashtiring",
    uz: "Assalomu alaykum! Yetkazish uchun manzilni aniqlashtirib bering: tuman, koʻcha, uy va xonadon raqami. Joylashuvni shu chatga yuborsangiz ham boʻladi.",
    ru: "Здравствуйте! Уточните, пожалуйста, адрес доставки: район, улица, дом и квартира. Можно просто отправить геолокацию в этот чат.",
  },
  {
    label: "Toʻlov kelmagan",
    uz: "Assalomu alaykum! Buyurtmangiz uchun toʻlov hali kelmadi. Toʻlagan boʻlsangiz, toʻlov chekining rasmini shu yerga yuboring — tekshiramiz.",
    ru: "Здравствуйте! Оплата по вашему заказу пока не поступила. Если вы уже оплатили, пришлите сюда фото чека — проверим.",
  },
];
