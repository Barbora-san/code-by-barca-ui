import type { ButtonHTMLAttributes } from "react";
import { cn } from "../lib/cn";

export interface LanguageToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "value"> {
  /** Právě aktivní jazyk (např. `cs`). */
  value: string;
  /** Dostupné jazyky; při jednom nebo žádném se přepínač neukáže. */
  languages: string[];
  /** Dostane jazyk, na který se přepíná (další v pořadí). */
  onChange: (next: string) => void;
}

/** Přepínač jazyka pro návštěvníka: ukazuje aktivní kód a po kliknutí přepne na další jazyk v seznamu. Schová se, když není co přepínat. */
export function LanguageToggle({ value, languages, onChange, className, ...rest }: LanguageToggleProps) {
  if (!languages || languages.length <= 1) return null;
  const next = languages[(Math.max(languages.indexOf(value), 0) + 1) % languages.length];
  return (
    <button
      type="button"
      className={cn("cbb-langtoggle", className)}
      aria-label={`Přepnout jazyk (${next.toUpperCase()})`}
      onClick={() => onChange(next)}
      {...rest}
    >
      <span aria-hidden="true">🌐</span> {value.toUpperCase()}
    </button>
  );
}
