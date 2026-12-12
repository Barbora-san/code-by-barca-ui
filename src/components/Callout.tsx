import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { isSafeColor } from "../lib/richtext";
import { IconSlot, type IconSpec } from "./IconSlot";

export type CalloutVariant = "info" | "tip" | "success" | "warning" | "caution" | "note";

export interface CalloutProps {
  /** Předvolba barvy a výchozí ikony. */
  variant?: CalloutVariant;
  /** Nadpis (tučně). */
  title?: ReactNode;
  /** Obsah; třeba `MarkdownViewV2`. */
  children?: ReactNode;
  /** Vlastní ikona. `{ kind: "none" }` ikonu skryje; bez zadání se vezme výchozí podle `variant`. */
  icon?: IconSpec;
  /** Vlastní barva proužku a ikony (#rgb / #rrggbb), přepíše barvu předvolby. */
  color?: string;
  /** Šířka postranního proužku v px (0–12). */
  barWidth?: number;
  /** Jemně vybarvené pozadí. */
  tinted?: boolean;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

const DEFAULT_ICON: Record<CalloutVariant, IconSpec> = {
  info: { kind: "preset", value: "info" }, tip: { kind: "preset", value: "sparkles" },
  success: { kind: "preset", value: "success" }, warning: { kind: "preset", value: "warning" },
  caution: { kind: "preset", value: "error" }, note: { kind: "preset", value: "tag" },
};

/**
 * Zvýrazněný odstavec s barevným proužkem a ikonou (tip, upozornění, poznámka…).
 * Na rozdíl od `Alert` je určený k obsahu stránky (delší text), ne ke stavovým hláškám.
 */
export function Callout({ variant = "info", title, children, icon, color, barWidth = 4, tinted = true, className }: CalloutProps) {
  const spec = icon ?? DEFAULT_ICON[variant];
  const safe = color && isSafeColor(color) ? color.trim() : undefined;
  const width = Math.min(12, Math.max(0, Number.isFinite(barWidth) ? barWidth : 4));
  const style: Record<string, string> = { "--cbb-callout-bar": `${width}px` };
  if (safe) style["--cbb-callout-color"] = safe;
  return (
    <div role="note" className={cn("cbb-callout", `cbb-callout--${variant}`, tinted && "is-tinted", className)} style={style}>
      {spec.kind !== "none" && <IconSlot icon={spec} size={22} className="cbb-callout__icon" />}
      <div className="cbb-callout__body">
        {title && <p className="cbb-callout__title">{title}</p>}
        {children}
      </div>
    </div>
  );
}
