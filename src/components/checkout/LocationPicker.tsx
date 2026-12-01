"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { googleMapsUrl, inUzbekistan, normalisePoint, type GeoPoint, type ReverseAddress } from "@/lib/checkout/location";
import { cn } from "@/lib/utils";

type Status = "idle" | "locating" | "denied" | "outside" | "failed";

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
          setStatus("outside");
          return;
        }
        onChange(point);
        setStatus("idle");
        fetch("/api/geo/reverse", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ lat: point.lat, lng: point.lng, locale }),
        })
          .then((res) => (res.ok ? (res.json() as Promise<ReverseAddress>) : null))
          .then((address) => {
            if (address) onAddress(address);
          })
          .catch(() => {
            // The pin is already on the order; the street is typed by hand.
          });
      },
      (err) => setStatus(err.code === err.PERMISSION_DENIED ? "denied" : "failed"),
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 },
    );
  }

  if (value) {
    return (
      <div className="flex flex-col gap-1 rounded-[14px] bg-tile px-4 py-3 sm:flex-row sm:items-center sm:gap-4">
        <span className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
          <PinIcon className="mt-px h-5 w-5 shrink-0 sm:mt-0" />
          <span className="text-sm leading-5 text-ink">
            <span className="font-semibold">{t("added")}</span>{" "}
            <span className="text-ink-2">{t("addedNote")}</span>
          </span>
        </span>
        <span className="-mx-3 flex items-center gap-1 sm:mx-0">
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
      <p className="text-[13px] leading-[18px] text-muted" role={status === "idle" || status === "locating" ? undefined : "status"}>
        {status === "denied" ? t("denied") : status === "outside" ? t("outside") : status === "failed" ? t("failed") : t("hint")}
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
