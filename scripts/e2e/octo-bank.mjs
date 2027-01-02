/*
  A stand-in for Octobank's OCTO API (help.octo.uz): /prepare_payment creates
  a payment or answers its status, /pay/<uuid> is the card page with one
  button, which marks the payment paid and sends the shopper back. The site
  under test reaches it through OCTO_API_URL.
*/
import { createServer } from "node:http";

export function startOctoBank({ port, base, shopId, secret }) {
  const payments = new Map();
  const seen = [];
  const server = createServer(async (req, res) => {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    const path = new URL(req.url, `http://localhost:${port}`).pathname;
    const json = (body) => res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(body));
    const [, kind, uuid] = path.split("/");
    if (req.method === "GET" && (kind === "pay" || kind === "done")) {
      const p = [...payments.values()].find((x) => x.uuid === uuid);
      if (!p) return res.writeHead(404).end();
      if (kind === "pay") return res.writeHead(200, { "Content-Type": "text/html" }).end(`<a id="pay" href="/done/${uuid}">Pay ${p.total}</a>`);
      p.status = "succeeded";
      // The build's own address is the live site; the shopper goes back to the server under test.
      return res.writeHead(302, { Location: `${base}${new URL(p.returnUrl).pathname}` }).end();
    }
    if (req.method !== "POST") return res.writeHead(404).end();
    const body = JSON.parse(raw || "{}");
    seen.push({ path, body });
    if (String(body.octo_shop_id) !== shopId || body.octo_secret !== secret) return json({ error: 2, errMessage: "Wrong secret" });
    if (path === "/refund") {
      const p = [...payments.values()].find((x) => x.uuid === body.octo_payment_UUID);
      if (!p || p.status !== "succeeded") return json({ error: 1, errMessage: "bad refund" });
      p.refunded += body.amount;
      return json({ error: 0, data: { shop_refund_id: body.shop_refund_id, octo_payment_UUID: p.uuid, status: "succeeded", amount: body.amount } });
    }
    const id = body.shop_transaction_id;
    if ("total_sum" in body) {
      const sum = (body.basket ?? []).reduce((a, l) => a + Math.round(l.price * 100) * l.count, 0);
      if (sum !== Math.round(body.total_sum * 100)) return json({ error: 3, errMessage: "basket total" });
      payments.set(id, { uuid: `e2e-${payments.size + 1}`, status: "created", total: body.total_sum, refunded: 0, returnUrl: body.return_url, test: body.test });
    }
    const p = payments.get(id);
    if (!p) return json({ error: 1, errMessage: "not found" });
    return json({ error: 0, data: { shop_transaction_id: id, octo_payment_UUID: p.uuid, status: p.status, octo_pay_url: `http://localhost:${port}/pay/${p.uuid}`, refunded_sum: p.refunded, total_sum: p.total } });
  });
  return new Promise((resolve) => server.listen(port, () => resolve({ payments, seen, close: () => server.close() })));
}
