import Image from "next/image";
import { CARRIERS, type CarrierId } from "@/lib/config/carriers";
import { cn } from "@/lib/utils";

/** A delivery partner's own logo at a given height; its name is the accessible label. */
export function CarrierMark({ id, height = 28, className }: { id: CarrierId; height?: number; className?: string }) {
  const carrier = CARRIERS[id];
  return (
    <Image
      src={carrier.src}
      alt={carrier.label}
      width={Math.round(height * carrier.ratio)}
      height={height}
      unoptimized
      className={cn("block shrink-0", className)}
      style={{ height, width: "auto" }}
    />
  );
}
