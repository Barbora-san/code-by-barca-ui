import { useId } from "react";
import { cn } from "../../lib/cn";
import { isSafeColor } from "../../lib/richtext";

export interface VariantOption {
  /** Hodnota varianty (kód). */
  value: string;
  /** Popisek varianty. */
  label: string;
  /** Barva vzorku (#rgb / #rrggbb), jen u `type="swatch"`. */
  color?: string;
  /** Varianta není dostupná: zobrazí se přeškrtnutě a nejde vybrat. */
  disabled?: boolean;
}

export interface VariantPickerProps {
  /** Dostupné varianty. */
  options: VariantOption[];
  /** Vybraná varianta (řízené použití). */
  value?: string | null;
  /** Zavolá se při výběru. */
  onChange?: (value: string) => void;
  /** Vzhled: barevné vzorky nebo tlačítka s textem (velikosti, materiály). */
  type?: "swatch" | "pill";
  /** Nadpis skupiny pro čtečky obrazovky. */
  label: string;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/** Výběr varianty zboží (barva, velikost). Přístupné jako skupina přepínačů se šipkami na klávesnici. */
export function VariantPicker({ options, value, onChange, type = "pill", label, className }: VariantPickerProps) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className={cn("cbb-variants", `cbb-variants--${type}`, className)}>
      {options.map((o) => {
        const checked = value === o.value;
        const color = type === "swatch" && o.color && isSafeColor(o.color) ? o.color.trim() : undefined;
        return (
          <label key={o.value} className={cn("cbb-variants__opt", checked && "is-checked", o.disabled && "is-disabled")} title={o.label}>
            <input type="radio" name={name} className="cbb-variants__input" value={o.value} checked={checked} disabled={o.disabled} onChange={() => onChange?.(o.value)} />
            {type === "swatch"
              ? <><span className="cbb-variants__swatch" style={color ? { background: color } : undefined} /><span className="cbb-blocks__sr">{o.label}</span></>
              : <span className="cbb-variants__pill">{o.label}</span>}
          </label>
        );
      })}
    </div>
  );
}
