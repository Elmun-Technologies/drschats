"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { MAX_ACCURACY_M, STREET_ACCURACY_M, googleMapsUrl, inUzbekistan, normalisePoint, type GeoPoint, type ReverseAddress } from "@/lib/checkout/location";
import { cn } from "@/lib/utils";

type Status = "idle" | "locating" | "denied" | "outside" | "imprecise" | "failed";

/*
  «Joylashuvimni aniqlash»: the phone's own position, asked once on a tap
  (never on page load), kept with the order as a map pin, and turned into
  whatever street and district OpenStreetMap knows for it. The customer still
  sees and corrects every field; the pin is what the courier follows.
*/
export function LocationPicker({
  value,
  onChange,
  onAddress,
  locale,
}: {
  value: GeoPoint | null;
  onChange: (point: GeoPoint | null) => void;
  onAddress: (address: ReverseAddress) => void;
  locale: string;
}) {
  const t = useTranslations("checkout.location");
  const [status, setStatus] = useState<Status>("idle");

  function locate() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatus("failed");
      return;
    }
    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const point = normalisePoint({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy });
        if (!inUzbekistan(point)) {
          onChange(null);
          setStatus("outside");
          return;
        }
        const accuracy = point.accuracy ?? 0;
        if (accuracy > MAX_ACCURACY_M) {
          onChange(null);
          setStatus("imprecise");
          return;
        }
        onChange(point);
        setStatus("idle");
        fetch("/api/geo/reverse", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ lat: point.lat, lng: point.lng, locale }),
        })
          .then(async (res) => {
            // The map says another country (Dushanbe is inside our box): not a place we deliver to.
            if (res.status === 422) {
              onChange(null);
              setStatus("outside");
              return;
            }
            if (!res.ok) return;
            const address = (await res.json()) as ReverseAddress;
            onAddress(accuracy > STREET_ACCURACY_M ? { ...address, street: undefined } : address);
          })
          .catch(() => {
            // The pin is already on the order; the street is typed by hand.
          });
      },
      (err) => setStatus(err.code === err.PERMISSION_DENIED ? "denied" : "failed"),
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 0 },
    );
  }

  const problem = status === "denied" || status === "outside" || status === "imprecise" || status === "failed" ? t(status) : null;

  if (value) {
    const span = 0.003;
    const embed =
      `https://www.openstreetmap.org/export/embed.html?bbox=${value.lng - span * 1.6},${value.lat - span},${value.lng + span * 1.6},${value.lat + span}` +
      `&layer=mapnik&marker=${value.lat},${value.lng}`;
    const rough = typeof value.accuracy === "number" && value.accuracy > STREET_ACCURACY_M;
    return (
      <div className="flex flex-col gap-3 rounded-[14px] bg-tile p-4">
        <span className="flex items-start gap-3">
          <PinIcon className="mt-px h-5 w-5 shrink-0" />
          <span className="text-sm leading-5 text-ink">
            <span className="font-semibold">{t("added")}</span> <span className="text-ink-2">{t("addedNote")}</span>
          </span>
        </span>
        <iframe
          title={t("mapTitle")}
          src={embed}
          loading="lazy"
          referrerPolicy="no-referrer"
          tabIndex={-1}
          className="h-44 w-full rounded-[12px] border-0 bg-bg lg:h-56"
        />
        <p className="text-[13px] leading-[18px] text-ink-2" role={rough || problem ? "status" : undefined}>
          {problem ??
            (rough
              ? t("rough", { meters: Math.round(value.accuracy ?? 0) })
              : typeof value.accuracy === "number"
                ? t("accurate", { meters: Math.max(5, Math.round(value.accuracy)) })
                : t("confirm"))}
        </p>
        <span className="-mx-3 -mb-2 flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={locate}
            disabled={status === "locating"}
            className="inline-flex min-h-11 items-center rounded-[10px] px-3 text-sm font-semibold underline underline-offset-4 hover:bg-tile-hover disabled:opacity-60"
          >
            {status === "locating" ? t("locating") : t("relocate")}
          </button>
          <a
            href={googleMapsUrl(value)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-[10px] px-3 text-sm font-semibold underline underline-offset-4 hover:bg-tile-hover"
          >
            {t("view")}
          </a>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="inline-flex min-h-11 items-center rounded-[10px] px-3 text-sm font-semibold text-ink-2 hover:bg-tile-hover"
          >
            {t("remove")}
          </button>
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={locate}
        disabled={status === "locating"}
        className={cn(
          "inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-[12px] border border-line-strong bg-bg px-4 text-[15px] font-semibold text-ink transition-colors hover:bg-tile sm:w-auto sm:justify-start",
          status === "locating" && "opacity-70",
        )}
      >
        <PinIcon className="h-5 w-5" />
        {status === "locating" ? t("locating") : t("button")}
      </button>
      <p className="text-[13px] leading-[18px] text-muted" role={problem ? "status" : undefined}>
        {problem ?? t("hint")}
      </p>
    </div>
  );
}

function PinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}
