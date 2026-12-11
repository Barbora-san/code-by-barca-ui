import { useId, useState, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { ChevronDownIcon } from "./Icons";

export interface ExpandableCardItem {
  /** Stabilní klíč (výchozí je pořadí). */
  id?: string | number;
  /** Ikona nebo emoji v barevném čtverci vlevo. */
  icon?: ReactNode;
  title: ReactNode;
  /** Krátký náhled pod nadpisem (po rozbalení se zobrazí celý). */
  preview?: ReactNode;
  /** Obsah, který se po kliknutí rozbalí. */
  content: ReactNode;
}

export interface ExpandableCardsProps {
  items: ExpandableCardItem[];
  /** `single` = naráz jedna otevřená karta (výchozí), `multiple` = libovolně. */
  mode?: "single" | "multiple";
  /** Klíče karet otevřených na začátku. */
  defaultOpen?: (string | number)[];
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/** Rozbalovací karty ve stylu oznámení: ikona, nadpis, náhled a plynule se otevírající obsah. */
export function ExpandableCards({ items, mode = "single", defaultOpen, className }: ExpandableCardsProps) {
  const base = useId();
  const [open, setOpen] = useState<(string | number)[]>(defaultOpen ?? []);
  if (!items.length) return null;
  const toggle = (key: string | number) =>
    setOpen((cur) => (cur.includes(key) ? cur.filter((k) => k !== key) : mode === "multiple" ? [...cur, key] : [key]));
  return (
    <div className={cn("cbb-expcards", className)}>
      {items.map((it, i) => {
        const key = it.id ?? i;
        const isOpen = open.includes(key);
        const panel = `${base}-p-${i}`;
        return (
          <div key={key} className={cn("cbb-expcard", isOpen && "is-open")}>
            <button type="button" className="cbb-expcard__head" aria-expanded={isOpen} aria-controls={panel} onClick={() => toggle(key)}>
              {it.icon && <span className="cbb-expcard__icon" aria-hidden="true">{it.icon}</span>}
              <span className="cbb-expcard__main">
                <span className="cbb-expcard__title">{it.title}</span>
                {it.preview && <span className="cbb-expcard__preview">{it.preview}</span>}
              </span>
              <ChevronDownIcon size={20} className="cbb-expcard__chevron" aria-hidden="true" />
            </button>
            <div id={panel} role="region" className="cbb-expcard__panel">
              <div className="cbb-expcard__inner">
                <div className="cbb-expcard__content">{it.content}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
