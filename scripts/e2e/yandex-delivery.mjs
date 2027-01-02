/*
  A stand-in for Yandex Delivery's API: a claim is priced on the first look,
  accepted, and then goes where the script moves it (`move`). The site under
  test reaches it through YANDEX_DELIVERY_API_URL.
*/
import { createServer } from "node:http";

export function startYandexDelivery({ port, token }) {
  const claims = new Map();
  const calls = [];
  const server = createServer(async (req, res) => {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    const url = new URL(req.url, `http://localhost:${port}`);
    const json = (body, status = 200) => res.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(body));
    if (req.headers.authorization !== `Bearer ${token}`) return json({ code: "unauthorized", message: "Access denied" }, 401);
    const path = url.pathname.replace("/b2b/cargo/integration/v2/", "");
    const body = raw ? JSON.parse(raw) : {};
    calls.push({ path, body });
    if (path === "check-price") return json({ price: "18000.00", currency_rules: { code: "UZS" }, eta: 25 });
    const view = (c) => ({
      id: c.id,
      status: c.status,
      version: 1,
      pricing: { currency: "UZS", offer: { price: "18000.00", price_with_vat: "20160.00" } },
      route_points: [{ id: 1, type: "source" }, { id: 2, type: "destination" }],
      ...(["performer_found", "pickuped", "delivered_finish"].includes(c.status) ? { performer_info: { courier_name: "E2E Kuryer", car_model: "Cobalt", car_number: "01A111AA" } } : {}),
    });
    if (path === "claims/create") {
      const key = url.searchParams.get("request_id");
      if (!claims.has(key)) claims.set(key, { id: `e2e-claim-${claims.size + 1}`, status: "new", body });
      return json(view(claims.get(key)));
    }
    const claim = [...claims.values()].find((c) => c.id === url.searchParams.get("claim_id"));
    if (!claim) return json({ code: "not_found", message: "Claim not found" }, 404);
    if (path === "claims/info") {
      if (claim.status === "new") claim.status = "ready_for_approval";
      return json(view(claim));
    }
    if (path === "claims/accept") {
      claim.status = "performer_lookup";
      return json({ id: claim.id, status: "accepted", version: 1 });
    }
    if (path === "claims/tracking-links") return json({ route_points: [{ id: 2, type: "destination", sharing_link: "https://dostavka.example/route/e2e" }] });
    return json({ code: "not_found" }, 404);
  });
  const move = (status) => {
    for (const c of claims.values()) c.status = status;
  };
  return new Promise((resolve) => server.listen(port, () => resolve({ claims, calls, move, close: () => server.close() })));
}
