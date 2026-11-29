import { STORAGE_KEYS } from "@/lib/storage-keys";

/*
  The browser's half of «Telegram orqali kirish» that must survive the trip to
  Telegram and back (components/account/TelegramLogin.tsx). Pure apart from
  sessionStorage, which may be missing or throw (private mode) — then the page
  simply starts a new request, as before.
*/

export interface LoginLink {
  url: string;
  qr: string | null;
  expiresAt: number;
}

/** https://t.me/<bot>?start=<payload> → tg://resolve?domain=<bot>&start=<payload>: opens the app without leaving the page. */
export function telegramAppLink(httpsUrl: string): string | null {
  const m = /^https:\/\/t\.me\/([A-Za-z0-9_]{5,32})(?:\?start=([A-Za-z0-9_-]{1,64}))?$/.exec(httpsUrl);
  if (!m) return null;
  return `tg://resolve?domain=${m[1]}${m[2] ? `&start=${m[2]}` : ""}`;
}

export function saveLoginLink(link: LoginLink): void {
  try {
    sessionStorage.setItem(STORAGE_KEYS.tgLogin, JSON.stringify(link));
  } catch {
    // No storage: a reload starts a new request.
  }
}

export function readLoginLink(now = Date.now()): LoginLink | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEYS.tgLogin);
    const link = raw ? (JSON.parse(raw) as Partial<LoginLink>) : null;
    if (!link || typeof link.url !== "string" || typeof link.expiresAt !== "number" || link.expiresAt <= now) return null;
    return { url: link.url, qr: typeof link.qr === "string" ? link.qr : null, expiresAt: link.expiresAt };
  } catch {
    return null;
  }
}

export function clearLoginLink(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEYS.tgLogin);
  } catch {
    // Nothing to clear.
  }
}

/** A phone or tablet: Telegram is an app there, opened in place; on a computer the link opens a new tab (and the QR code is shown). */
export function isTouchDevice(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia?.("(pointer: coarse)").matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}
