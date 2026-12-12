import type { ComponentType } from "react";
import { cn } from "../lib/cn";
import { safeSrc } from "../lib/safe";
import {
  AlertTriangleIcon, CheckCircleIcon, CodeIcon, HeartIcon, HomeIcon, InfoIcon, LayersIcon, MailIcon,
  PaletteIcon, SettingsIcon, SparklesIcon, StarIcon, TagIcon, UserIcon, XCircleIcon, type IconProps,
} from "./Icons";

/** Ikony, které jde vybrat podle názvu (`kind: "preset"`). */
export const ICON_PRESETS = {
  info: InfoIcon, warning: AlertTriangleIcon, success: CheckCircleIcon, error: XCircleIcon,
  star: StarIcon, heart: HeartIcon, sparkles: SparklesIcon, code: CodeIcon, layers: LayersIcon,
  palette: PaletteIcon, mail: MailIcon, user: UserIcon, home: HomeIcon, tag: TagIcon, settings: SettingsIcon,
} satisfies Record<string, ComponentType<IconProps>>;

export type IconPresetName = keyof typeof ICON_PRESETS;

/** Popis ikony: vestavěná (podle názvu), emoji, obrázek, nebo žádná. */
export type IconSpec =
  | { kind: "preset"; value: IconPresetName | (string & {}) }
  | { kind: "emoji"; value: string }
  | { kind: "image"; value: string; alt?: string }
  | { kind: "none" };

export interface IconSlotProps {
  /** Co se zobrazí. Neznámý název nebo nebezpečná adresa obrázku se nezobrazí. */
  icon?: IconSpec | null;
  /** Velikost v px. */
  size?: number;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/** Jednotné místo pro ikonu: vestavěná ikona, emoji nebo obrázek. Obrázek jde jen z bezpečné adresy. */
export function IconSlot({ icon, size = 22, className }: IconSlotProps) {
  if (!icon || icon.kind === "none") return null;
  let content = null;
  if (icon.kind === "preset") {
    const Cmp = (ICON_PRESETS as Record<string, ComponentType<IconProps>>)[icon.value];
    content = Cmp ? <Cmp size={size} aria-hidden="true" /> : null;
  } else if (icon.kind === "emoji") {
    const text = [...icon.value.trim()].slice(0, 4).join("");
    content = text ? <span className="cbb-iconslot__emoji" aria-hidden="true">{text}</span> : null;
  } else {
    const src = safeSrc(icon.value);
    content = src ? <img className="cbb-iconslot__img" src={src} alt={icon.alt ?? ""} loading="lazy" /> : null;
  }
  if (!content) return null;
  return (
    <span className={cn("cbb-iconslot", className)} style={{ ["--cbb-iconslot-size" as string]: `${size}px` }}>
      {content}
    </span>
  );
}
