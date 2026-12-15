import { useId, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { formatMoney } from "../../lib/money";

export interface ShippingOption {
  /** Kód způsobu dopravy. */
  id: string;
  /** Název (Zásilkovna, osobní odběr…). */
  label: ReactNode;
  /** Doplňující popis (termín, místo). */
  description?: ReactNode;
  /** Cena v nejmenších jednotkách; 0 = zdarma. */
  price: number;
  /** Nedostupná možnost. */
  disabled?: boolean;
}

export interface ShippingOptionsProps {
  /** Dostupné možnosti. */
  options: ShippingOption[];
  /** Vybraná možnost (`id`). */
  value?: string | null;
  /** Zavolá se při výběru. */
  onChange?: (id: string) => void;
  /** Kód měny (ISO 4217). */
  currency: string;
  /** Jazyk formátování. */
  locale?: string;
  /** Nadpis skupiny pro čtečky obrazovky. */
  label: string;
  /** Text místo ceny 0. */
  freeLabel?: string;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/** Výběr dopravy nebo platby jako karty s cenou. Přístupné jako skupina přepínačů. */
export function ShippingOptions({ options, value, onChange, currency, locale = "cs-CZ", label, freeLabel = "Zdarma", className }: ShippingOptionsProps) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className={cn("cbb-shipopts", className)}>
      {options.map((o) => (
        <label key={o.id} className={cn("cbb-shipopts__opt", value === o.id && "is-checked", o.disabled && "is-disabled")}>
          <input type="radio" name={name} className="cbb-variants__input" value={o.id} checked={value === o.id} disabled={o.disabled} onChange={() => onChange?.(o.id)} />
          <span className="cbb-shipopts__text">
            <span className="cbb-shipopts__label">{o.label}</span>
            {o.description && <span className="cbb-shipopts__desc">{o.description}</span>}
          </span>
          <span className="cbb-shipopts__price">{o.price === 0 ? freeLabel : formatMoney(o.price, currency, locale)}</span>
        </label>
      ))}
    </div>
  );
}
