"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { pollTelegramLogin, startTelegramLogin } from "@/app/actions/customer";
import { SESSION_EVENT } from "@/lib/config/telegram-login";
import { clearLoginLink, isTouchDevice, readLoginLink, saveLoginLink, telegramAppLink, type LoginLink } from "./login-link";

/*
  The compact half of «Telegram orqali kirish» for places that are not the
  /account page: the checkout card and the first-visit popup. The request is
  made when the customer taps (not on mount — most visitors never tap), then
  the page polls while Telegram is open. The bot's «✅ Tasdiqlash» turns the
  next poll into a session; SESSION_EVENT tells the form to fill itself.
  The full page keeps its own flow (components/account/TelegramLogin.tsx).
*/

export type QuickLoginState = "idle" | "starting" | "waiting" | "ready" | "denied" | "expired" | "error";

const POLL_MS = 2500;

export function useTelegramLogin(locale: "uz" | "ru") {
  const [state, setState] = useState<QuickLoginState>("idle");
  const [link, setLink] = useState<LoginLink | null>(null);
  const busy = useRef(false);

  const finish = useCallback(() => {
    clearLoginLink();
    setLink(null);
    setState("idle");
    window.dispatchEvent(new Event(SESSION_EVENT));
  }, []);

  const poll = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const r = await pollTelegramLogin();
      if (r.status === "done") finish();
      else if (r.status === "denied") {
        clearLoginLink();
        setState("denied");
      } else if (r.status === "expired" || r.status === "none") {
        clearLoginLink();
        setState("expired");
      }
    } catch {
      // A dropped request is retried on the next tick.
    } finally {
      busy.current = false;
    }
  }, [finish]);

  // A request already sent from this tab (a phone coming back from Telegram, a reload): keep waiting on it.
  useEffect(() => {
    const saved = readLoginLink();
    if (!saved) return;
    setLink(saved);
    setState("waiting");
  }, []);

  useEffect(() => {
    if (!link || (state !== "waiting" && state !== "ready")) return;
    const tick = () => {
      if (Date.now() > link.expiresAt) setState("expired");
      else void poll();
    };
    tick();
    const timer = window.setInterval(tick, POLL_MS);
    const onVisible = () => document.visibilityState === "visible" && tick();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [link, state, poll]);

  const start = useCallback(async () => {
    setState("starting");
    const r = await startTelegramLogin({ locale }).catch(() => null);
    if (!r || !r.ok) {
      setState("error");
      return;
    }
    const next: LoginLink = { url: r.url, qr: r.qr, expiresAt: r.expiresAt };
    saveLoginLink(next);
    setLink(next);
    const app = telegramAppLink(next.url);
    if (app && isTouchDevice()) {
      // A phone: Telegram opens in place and this page stays to answer on return.
      setState("waiting");
      window.location.href = app;
      window.setTimeout(() => {
        if (document.visibilityState === "visible") window.location.href = next.url;
      }, 1500);
      return;
    }
    const win = window.open(next.url, "_blank", "noopener,noreferrer");
    // A blocked popup leaves the link on the page for the customer to press.
    setState(win ? "waiting" : "ready");
  }, [locale]);

  return { state, link, start };
}

/** The display cookie the session sets (read only to decide whether to offer sign-in; the server reads the real one). */
export function hasCustomerSessionHint(): boolean {
  return typeof document !== "undefined" && document.cookie.split("; ").some((c) => c.startsWith("gv_cn="));
}
