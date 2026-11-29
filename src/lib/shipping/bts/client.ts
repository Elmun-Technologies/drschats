import "server-only";

import { apiBase, btsErrorText, type BtsConfig, type BtsOrderPayload } from "./protocol";

/*
  HTTP to BTS. The access token lives 24 h and is kept in memory per API
  address and login; a 401 logs in again once. Every call has a timeout, and
  an answer BTS marks `status: false` is an error with its message.
*/

const TIMEOUT_MS = 20_000;
const TOKEN_TTL_MS = 23 * 60 * 60 * 1000;

export class BtsError extends Error {
  constructor(
    message: string,
    readonly httpStatus: number,
    readonly body: unknown,
  ) {
    super(message);
  }
}

export interface BtsCredentials {
  login: string;
  password: string;
}

const tokens = new Map<string, { access: string; at: number }>();

async function call(base: string, path: string, init: { method: "GET" | "POST"; token?: string; body?: unknown }): Promise<unknown> {
  const headers: Record<string, string> = { Accept: "application/json", "Content-Type": "application/json", language: "uz" };
  if (init.token) headers.Authorization = `Bearer ${init.token}`;
  let response: Response;
  try {
    response = await fetch(`${base}${path}`, {
      method: init.method,
      headers,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (err) {
    throw new BtsError(`BTS bilan aloqa yoʻq: ${(err as Error).message}`, 0, null);
  }
  const text = await response.text();
  let body: unknown = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text.slice(0, 300);
  }
  const failed = !response.ok || (typeof body === "object" && body !== null && (body as { status?: unknown }).status === false);
  if (failed) throw new BtsError(btsErrorText(body, response.status), response.status, body);
  return body;
}

async function login(base: string, credentials: BtsCredentials): Promise<string> {
  const body = (await call(base, "/auth/login", { method: "POST", body: { login: credentials.login, password: credentials.password } })) as {
    data?: { access_token?: unknown };
  };
  const access = body?.data?.access_token;
  if (typeof access !== "string" || !access) throw new BtsError("BTS login javobida token yoʻq", 200, null);
  tokens.set(`${base}|${credentials.login}`, { access, at: Date.now() });
  return access;
}

export class BtsClient {
  private readonly base: string;

  constructor(
    config: Pick<BtsConfig, "apiUrl">,
    private readonly credentials: BtsCredentials,
  ) {
    this.base = apiBase(config);
    if (!credentials.login || !credentials.password) throw new BtsError("BTS login va paroli kiritilmagan", 0, null);
  }

  private async token(fresh = false): Promise<string> {
    const cached = tokens.get(`${this.base}|${this.credentials.login}`);
    if (!fresh && cached && Date.now() - cached.at < TOKEN_TTL_MS) return cached.access;
    return login(this.base, this.credentials);
  }

  private async authed(path: string, method: "GET" | "POST", body?: unknown): Promise<unknown> {
    try {
      return await call(this.base, path, { method, body, token: await this.token() });
    } catch (err) {
      if (err instanceof BtsError && err.httpStatus === 401) return call(this.base, path, { method, body, token: await this.token(true) });
      throw err;
    }
  }

  /** Logs in (fresh) — the connection check. */
  async ping(): Promise<void> {
    await this.token(true);
  }

  async regions(): Promise<{ code: string; name: string }[]> {
    return items(await this.authed("/v1/directory/regions", "GET")).map((r) => ({ code: String(r.code ?? ""), name: String(r.name ?? "") })).filter((r) => r.code);
  }

  /** Every page of a region's cities. */
  async cities(regionCode: string): Promise<{ code: string; name: string; officeExists: boolean }[]> {
    const out: { code: string; name: string; officeExists: boolean }[] = [];
    for (let page = 1; page <= 10; page++) {
      const body = await this.authed(`/v1/directory/cities?regionCode=${encodeURIComponent(regionCode)}&page=${page}&per-page=100`, "GET");
      for (const c of items(body)) {
        if (c.code != null) out.push({ code: String(c.code), name: String(c.name ?? ""), officeExists: c.office_exists !== false });
      }
      const meta = (body as { data?: { _meta?: { pageCount?: unknown } } })?.data?._meta;
      if (!meta || Number(meta.pageCount ?? 1) <= page) break;
    }
    return out;
  }

  createOrder(payload: BtsOrderPayload): Promise<unknown> {
    return this.authed("/v1/order/add", "POST", payload);
  }

  track(orderId: number): Promise<unknown> {
    return this.authed(`/v1/order/track?orderId=${orderId}`, "GET");
  }

  cancel(orderId: number): Promise<unknown> {
    return this.authed(`/v1/order-cancel/index?orderId=${orderId}`, "GET");
  }

  /** The small label's PDF address, or null. */
  async label(orderId: number): Promise<string | null> {
    const body = (await this.authed(`/v1/order/sticker?orderId=${orderId}&decode=0`, "GET")) as { data?: { labelSticker?: unknown; labelEncode?: unknown } };
    const url = body?.data?.labelSticker ?? body?.data?.labelEncode;
    return typeof url === "string" && /^https:\/\//.test(url) ? url : null;
  }

  registerWebhook(url: string, environment: "test" | "production"): Promise<unknown> {
    return this.authed("/v1/webhook/webhook-config", "POST", { webhook_url: url, environment, has_token: false });
  }
}

function items(body: unknown): Record<string, unknown>[] {
  const list = (body as { data?: { items?: unknown } })?.data?.items;
  return Array.isArray(list) ? list.filter((x): x is Record<string, unknown> => typeof x === "object" && x !== null) : [];
}
