from types import SimpleNamespace as NS
from unittest.mock import AsyncMock, patch

import pytest

from bot import remote, shop, support
from bot.backend import BackendError


def message(**content):
    return NS(chat=NS(id=7), from_user=NS(id=7), message_id=51, answer=AsyncMock(), **{"text": None, **content})


def api(reply=None, error=None):
    async def request(method, path, **_):
        if path.endswith("/messages"):
            if error:
                raise error
            return {"reply": reply or {"type": "none"}}
        return {"locale": "uz"}
    return NS(request=AsyncMock(side_effect=request))


def sent(a):
    return [c.kwargs["body"] for c in a.request.await_args_list if c.args[1] == "/customers/7/messages"]


@pytest.mark.asyncio
async def test_every_message_in_a_row_reaches_the_shop():
    a = api()
    await remote.text(message(text="salom"), a)
    await remote.text(message(text="buyurtmam qachon keladi"), a)
    assert [b["text"] for b in sent(a)] == ["salom", "buyurtmam qachon keladi"]


@pytest.mark.asyncio
@pytest.mark.parametrize("content, expected", [
    ({"photo": [NS(file_id="small"), NS(file_id="large", file_size=9)], "caption": "chek"}, {"kind": "photo", "text": "chek", "fileId": "large", "size": 9}),
    ({"voice": NS(file_id="v1", mime_type="audio/ogg")}, {"kind": "voice", "fileId": "v1", "mime": "audio/ogg"}),
    ({"document": NS(file_id="d1", file_name="chek.pdf")}, {"kind": "document", "fileId": "d1", "fileName": "chek.pdf"}),
    ({"video_note": NS(file_id="n1")}, {"kind": "video", "fileId": "n1"}),
])
async def test_media_reaches_the_shop(content, expected):
    a = api()
    await remote.text(message(**content), a)
    assert sent(a) == [{**expected, "messageId": 51, "direct": False}]


@pytest.mark.asyncio
async def test_a_location_outside_the_address_step_reaches_the_operator():
    a = api()
    await shop.on_unexpected_location(message(location=NS(latitude=41.3, longitude=69.2)), a)
    assert sent(a) == [{"kind": "location", "text": "41.3,69.2", "messageId": 51, "direct": True}]


@pytest.mark.asyncio
async def test_the_shops_answer_is_shown_with_its_buttons():
    m = message(text="qachon keladi")
    await remote.text(m, api({"type": "message", "text": "📦 №GV-1", "buttons": [[{"text": "Kuzatish", "url": "https://x.uz/t"}]]}))
    assert m.answer.await_args.args[0] == "📦 №GV-1"
    assert m.answer.await_args.kwargs["reply_markup"].inline_keyboard[0][0].url == "https://x.uz/t"


@pytest.mark.asyncio
async def test_nothing_is_said_when_the_shop_says_nothing():
    m = message(text="yana bir gap")
    await remote.text(m, api())
    m.answer.assert_not_awaited()


@pytest.mark.asyncio
async def test_a_product_name_opens_the_catalogue():
    with patch("bot.shop.send_list", new=AsyncMock()) as send_list:
        await remote.text(message(text="kalsiy"), api({"type": "search"}))
    assert send_list.await_args.args[5] == "kalsiy"


@pytest.mark.asyncio
async def test_a_message_that_was_not_kept_is_not_called_sent():
    state = NS(clear=AsyncMock())
    m = message(text="savol")
    await shop.on_ticket(m, api(error=BackendError(503, "upstream_unavailable")), state)
    assert "yuborilmadi" in m.answer.await_args.args[0]
    state.clear.assert_not_awaited()


@pytest.mark.asyncio
async def test_a_sticker_and_a_command_open_the_menu():
    for m in (message(), message(text="/foo")):
        a = api()
        await remote.text(m, a)
        assert sent(a) == [] and m.answer.await_count == 1


def test_unsupported_content_is_not_described():
    assert support.describe(message()) is None
