import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { IconSlot, type IconSpec } from "./IconSlot";
import { MarkdownViewV2 } from "./MarkdownViewV2";

export interface InfoRowsV2Row {
  /** Levý sloupec: text (štítek), nebo ikona/emoji/obrázek. */
  label?: ReactNode;
  /** Ikona nebo emoji vlevo místo textu (`label` se pak použije jako popisek pro čtečky). */
  icon?: IconSpec;
  /** Pravý sloupec: bohatý text (Markdown + barva a velikost). */
  text?: string;
  /** Pravý sloupec jako vlastní obsah (má přednost před `text`). */
  content?: ReactNode;
}

export interface InfoRowsV2Props {
  /** Řádky seznamu. */
  rows: InfoRowsV2Row[];
  /** Šířka levého sloupce v % (15–50). */
  leftWidth?: number;
  /** Oddělovací čáry mezi řádky. */
  bordered?: boolean;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/**
 * Verze 2 řádků „štítek – hodnota“: vlevo text nebo ikona, vpravo bohatý text, nastavitelná šířka sloupce.
 * (Původní `InfoRow` zůstává beze změny.)
 */
export function InfoRowsV2({ rows, leftWidth = 30, bordered = true, className }: InfoRowsV2Props) {
  const w = Math.min(50, Math.max(15, Number.isFinite(leftWidth) ? leftWidth : 30));
  return (
    <dl className={cn("cbb-inforows", bordered && "is-bordered", className)} style={{ ["--cbb-inforows-left" as string]: `${w}%` }}>
      {rows.map((r, i) => (
        <div key={i} className="cbb-inforows__row">
          <dt className="cbb-inforows__left">
            {r.icon && r.icon.kind !== "none" ? <IconSlot icon={r.icon} size={22} /> : null}
            {r.label ? <span className={cn(r.icon && r.icon.kind !== "none" && "cbb-blocks__sr")}>{r.label}</span> : null}
          </dt>
          <dd className="cbb-inforows__right">{r.content ?? <MarkdownViewV2 source={r.text ?? ""} />}</dd>
        </div>
      ))}
    </dl>
  );
}
