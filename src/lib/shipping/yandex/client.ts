import "server-only";

import { YANDEX_API_URL, YANDEX_PATHS, yandexErrorText } from "./protocol";

/* HTTP to Yandex Delivery: one POST (tracking links are a GET) with a bearer token and a timeout. */

const TIMEOUT_MS = 15_000;

export class YandexError extends Error {
  constructor(
    message: string,
    readonly httpStatus: number,
    readonly code: string,
  ) {
    super(message);
  }

  /** Worth asking again: nobody answered, or Yandex had its own trouble. */
  get temporary(): boolean {
    return this.httpStatus === 0 || this.httpStatus === 429 || this.httpStatus >= 500;
  }
}

/** YANDEX_DELIVERY_API_URL points the end-to-end run at its stand-in; empty — Yandex. */
const base = () => (process.env.YANDEX_DELIVERY_API_URL?.trim() || YANDEX_API_URL).replace(/\/+$/, "");

export class YandexClient {
  constructor(private readonly token: string) {}

  private async call(path: string, query: Record<string, string>, body?: unknown, method: "POST" | "GET" = "POST"): Promise<unknown> {
    const params = new URLSearchParams(query).toString();
    let response: Response;
    let text: string;
    try {
      response = await fetch(`${base()}${path}${params ? `?${params}` : ""}`, {
        method,
        headers: { Authorization: `Bearer ${this.token}`, "Accept-Language": "ru", ...(method === "POST" ? { "Content-Type": "application/json" } : {}) },
        body: method === "POST" ? JSON.stringify(body ?? {}) : undefined,
        signal: AbortSignal.timeout(TIMEOUT_MS),
        cache: "no-store",
      });
      text = await response.text();
    } catch (err) {
      throw new YandexError(`Yandex bilan aloqa yoʻq: ${(err as Error).message}`, 0, "");
    }
    let json: unknown = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    if (!response.ok) {
      const { code, text: message } = yandexErrorText(json, response.status);
      throw new YandexError(message, response.status, code);
    }
    return json;
  }

  checkPrice = (body: unknown) => this.call(YANDEX_PATHS.checkPrice, {}, body);
  create = (requestId: string, body: unknown) => this.call(YANDEX_PATHS.create, { request_id: requestId }, body);
  info = (claimId: string) => this.call(YANDEX_PATHS.info, { claim_id: claimId });
  accept = (claimId: string, version: number) => this.call(YANDEX_PATHS.accept, { claim_id: claimId }, { version });
  cancelInfo = (claimId: string) => this.call(YANDEX_PATHS.cancelInfo, { claim_id: claimId });
  cancel = (claimId: string, version: number, state: "free" | "paid") => this.call(YANDEX_PATHS.cancel, { claim_id: claimId }, { version, cancel_state: state });
  trackingLinks = (claimId: string) => this.call(YANDEX_PATHS.trackingLinks, { claim_id: claimId }, undefined, "GET");
  courierPhone = (claimId: string, pointId: number) => this.call(YANDEX_PATHS.courierPhone, {}, { claim_id: claimId, point_id: pointId });
}
