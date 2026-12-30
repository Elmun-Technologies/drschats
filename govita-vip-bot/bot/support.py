"""What a customer writes to the bot, handed to the shop as it is.

The site keeps the whole conversation (src/lib/bot/support.ts) and decides
the answer: the state of an order, the catalogue, «the operator has it» — or
nothing, when a person is already talking. This module only says what was
sent and shows what came back.
"""
from __future__ import annotations

from aiogram.types import InlineKeyboardButton, InlineKeyboardMarkup

from .backend import BackendError
from .reply_menu import reply_kb


def describe(m) -> dict | None:
    """The message as the site's API takes it; None for a sticker, a poll and the like."""
    caption = getattr(m, "caption", None)
    if getattr(m, "text", None):
        return {"kind": "text", "text": m.text[:4096]}
    location = getattr(m, "location", None)
    if location:
        return {"kind": "location", "text": f"{location.latitude},{location.longitude}"}
    if getattr(m, "photo", None):
        kind, file = "photo", m.photo[-1]  # sizes come smallest first
    else:
        kind, file = next(((k, getattr(m, a)) for k, a in (
            ("voice", "voice"), ("audio", "audio"), ("video", "video"), ("video", "video_note"), ("document", "document"),
        ) if getattr(m, a, None)), (None, None))
    if not file:
        return None
    body = {"kind": kind, "text": caption, "fileId": file.file_id, "fileName": getattr(file, "file_name", None),
            "mime": getattr(file, "mime_type", None), "size": getattr(file, "file_size", None)}
    return {k: v for k, v in body.items() if v is not None}


async def forward(m, api, locale: str, *, direct: bool = False) -> str:
    """Sends the message to the shop and shows its answer. `search` is left to the caller."""
    body = {**describe(m), "messageId": m.message_id, "direct": direct}
    try:
        reply = (await api.request("POST", f"/customers/{m.from_user.id}/messages", body=body))["reply"]
    except BackendError:
        # Said plainly: a message that was not kept must not look like one that was.
        await m.answer("⚠️ Сообщение не отправлено. Попробуйте ещё раз через минуту." if locale == "ru"
                       else "⚠️ Xabaringiz yuborilmadi. Bir daqiqadan keyin qayta urinib koʻring.")
        return "error"
    if reply["type"] == "contact":
        await m.answer(reply["text"], reply_markup=reply_kb(locale, linked=False))
    elif reply["type"] == "message":
        rows = reply.get("buttons")
        await m.answer(reply["text"], reply_markup=InlineKeyboardMarkup(
            inline_keyboard=[[InlineKeyboardButton(**button) for button in row] for row in rows]) if rows else None)
    return reply["type"]
