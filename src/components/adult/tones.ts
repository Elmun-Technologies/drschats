/*
  The four Dolphi moods on the night ground of /couples: a neon colour for
  large type, rings and the glow around the chosen card (no green, owner's
  decision 2026-12-11); Ultra Comfort blue, Sensual Touch amber and Sweet
  Pleasure strawberry red follow their tubes. Literal classes so Tailwind sees them; `glow` feeds
  the `--glow` custom property of `.couples-glow` / `.couples-pack-glow`.
*/
export type CouplesTone = "ice" | "blue" | "amber" | "berry" | "magenta" | "neutral";

export const COUPLES_TONES: Record<CouplesTone, { text: string; bg: string; border: string; glow: string }> = {
  ice: { text: "text-neon-ice", bg: "bg-neon-ice", border: "border-neon-ice", glow: "var(--color-neon-ice)" },
  blue: { text: "text-neon-blue", bg: "bg-neon-blue", border: "border-neon-blue", glow: "var(--color-neon-blue)" },
  magenta: { text: "text-neon-magenta", bg: "bg-neon-magenta", border: "border-neon-magenta", glow: "var(--color-neon-magenta)" },
  amber: { text: "text-neon-amber", bg: "bg-neon-amber", border: "border-neon-amber", glow: "var(--color-neon-amber)" },
  berry: { text: "text-neon-berry", bg: "bg-neon-berry", border: "border-neon-berry", glow: "var(--color-neon-berry)" },
  neutral: { text: "text-white", bg: "bg-white", border: "border-white", glow: "rgba(255,255,255,0.6)" },
};

export function couplesTone(tone: string | undefined): CouplesTone {
  return tone && tone in COUPLES_TONES ? (tone as CouplesTone) : "neutral";
}
