import { useMemo } from "react";
import { cn } from "../lib/cn";
import { richTextToHtml } from "../lib/richtext";

export interface MarkdownViewV2Props {
  /** Text k vykreslení: Markdown + `[color=#hex]`, `[size=lg]` a `==zvýraznění==`. */
  source: string;
  /** Velikost základního písma: malý, normální nebo úvodní (velký) text. */
  size?: "small" | "normal" | "lead";
  /** Text, který se zobrazí, když je `source` prázdný. */
  emptyText?: string;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/**
 * Verze 2 komponenty `MarkdownView`: navíc umí barvu, velikost písma a zvýraznění.
 * Vstup se escapuje, adresy a barvy se kontrolují a velikosti jsou pevné stupně, takže je výstup bezpečný.
 */
export function MarkdownViewV2({ source, size = "normal", emptyText, className }: MarkdownViewV2Props) {
  const html = useMemo(() => richTextToHtml(source), [source]);
  if (!html && emptyText) return <p className={cn("cbb-md cbb-md--empty", className)}>{emptyText}</p>;
  return <div className={cn("cbb-md", `cbb-md--${size}`, className)} dangerouslySetInnerHTML={{ __html: html }} />;
}
