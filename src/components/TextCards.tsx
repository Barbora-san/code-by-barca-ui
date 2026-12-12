import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { IconSlot, type IconSpec } from "./IconSlot";
import { MarkdownViewV2 } from "./MarkdownViewV2";

export type TextCardsLayout = "grid" | "two_one" | "one_two" | "three_one" | "featured";

export interface TextCard {
  /** Nadpis karty. */
  title?: ReactNode;
  /** Bohatý text (Markdown + barva a velikost). */
  text?: string;
  /** Vlastní obsah (má přednost před `text`). */
  content?: ReactNode;
  /** Ikona, emoji nebo obrázek nad nadpisem. */
  icon?: IconSpec;
  /** Karta zabere v mřížce dva sloupce. */
  wide?: boolean;
}

export interface TextCardsProps {
  /** Karty. */
  cards: TextCard[];
  /**
   * Rozložení: `grid` – stejné sloupce, `two_one` – široký + úzký, `one_two` – úzký + široký,
   * `three_one` – tři zúžené + jeden široký, `featured` – první karta přes celou šířku.
   */
  layout?: TextCardsLayout;
  /** Počet sloupců u `grid` (1–4). */
  columns?: number;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/** Textové karty s ikonou a bohatým textem v několika rozloženích; na úzkém displeji jsou pod sebou. */
export function TextCards({ cards, layout = "grid", columns = 3, className }: TextCardsProps) {
  const cols = Math.min(4, Math.max(1, Math.round(Number.isFinite(columns) ? columns : 3)));
  return (
    <div className={cn("cbb-textcards", `cbb-textcards--${layout}`, className)} style={{ ["--cbb-textcards-cols" as string]: String(cols) }}>
      {cards.map((c, i) => (
        <article key={i} className={cn("cbb-textcards__card", c.wide && "is-wide")}>
          {c.icon && c.icon.kind !== "none" && <IconSlot icon={c.icon} size={28} className="cbb-textcards__icon" />}
          {c.title && <h3 className="cbb-textcards__title">{c.title}</h3>}
          {c.content ?? <MarkdownViewV2 source={c.text ?? ""} size="small" />}
        </article>
      ))}
    </div>
  );
}
