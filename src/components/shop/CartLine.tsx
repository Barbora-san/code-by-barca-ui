import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { formatMoney } from "../../lib/money";
import { safeSrc } from "../../lib/safe";
import { NumberInput } from "../NumberInput";
import { XIcon } from "../Icons";

export interface CartLineProps {
  /** Název produktu. */
  title: ReactNode;
  /** Doplněk pod názvem (varianta, velikost). */
  detail?: ReactNode;
  /** Adresa obrázku; nebezpečné adresy se nevykreslí. */
  image?: string;
  /** Cena za kus v nejmenších jednotkách. */
  unitPrice: number;
  /** Počet kusů. */
  qty: number;
  /** Nejmenší počet (výchozí 1). */
  minQty?: number;
  /** Největší počet (např. skladem). */
  maxQty?: number;
  /** Změna počtu kusů. */
  onQtyChange?: (qty: number) => void;
  /** Odebrání řádku. Bez něj se tlačítko nezobrazí. */
  onRemove?: () => void;
  /** Kód měny (ISO 4217). */
  currency: string;
  /** Jazyk formátování. */
  locale?: string;
  /** Popisek tlačítka odebrání (čtečky obrazovky). */
  removeLabel?: string;
  /** Popisek pole s počtem kusů. */
  qtyLabel?: string;
  /** Jen pro čtení (shrnutí objednávky): počet se zobrazí jako „2×“. */
  readOnly?: boolean;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/** Řádek košíku nebo objednávky: obrázek, název, počet kusů a cena řádku. */
export function CartLine({
  title, detail, image, unitPrice, qty, minQty = 1, maxQty, onQtyChange, onRemove, currency, locale = "cs-CZ",
  removeLabel = "Odebrat z košíku", qtyLabel = "Počet kusů", readOnly, className,
}: CartLineProps) {
  const src = image ? safeSrc(image) : undefined;
  return (
    <div className={cn("cbb-cartline", className)}>
      {src ? <img className="cbb-cartline__img" src={src} alt="" loading="lazy" /> : <span className="cbb-cartline__img" aria-hidden="true" />}
      <div className="cbb-cartline__main">
        <div className="cbb-cartline__title">{title}</div>
        {detail && <div className="cbb-cartline__detail">{detail}</div>}
        {readOnly
          ? <div className="cbb-cartline__detail">{qty}× {formatMoney(unitPrice, currency, locale)}</div>
          : <div className="cbb-cartline__qty"><NumberInput label={<span className="cbb-blocks__sr">{qtyLabel}</span>} value={qty} min={minQty} max={maxQty} step={1} precision={0} onChange={(v) => v !== null && onQtyChange?.(v)} /></div>}
      </div>
      <div className="cbb-cartline__price">{formatMoney(unitPrice * qty, currency, locale)}</div>
      {!readOnly && onRemove && (
        <button type="button" className="cbb-cartline__remove" onClick={onRemove} aria-label={removeLabel}><XIcon size={16} /></button>
      )}
    </div>
  );
}
