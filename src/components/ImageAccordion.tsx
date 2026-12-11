import { useState, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { safeHref, safeSrc } from "../lib/safe";
import { isExternalHref, useLinkComponent } from "../lib/link";

export interface ImageAccordionItem {
  /** Stabilní klíč (výchozí je pořadí). */
  id?: string | number;
  /** Adresa obrázku (http/https nebo relativní cesta; ostatní položky se vynechají). */
  src: string;
  /** Alternativní text; prázdný = dekorativní (název se pak čte z `title`). */
  alt?: string;
  /** Nadpis zobrazený po rozbalení. */
  title?: ReactNode;
  /** Text pod nadpisem. */
  text?: ReactNode;
  /** Odkaz (tlačítko „Otevřít“ u rozbaleného panelu). */
  href?: string;
}

export interface ImageAccordionProps {
  items: ImageAccordionItem[];
  /** Čím se panel rozbalí: najetím (výchozí) nebo kliknutím. Klávesnice a dotyk fungují vždy. */
  trigger?: "hover" | "click";
  /** Výška rozbaleného panelu v px (na širokém displeji i výška celé řady). */
  height?: number;
  /** Zaoblení panelů v px. */
  radius?: number;
  /** Mezera mezi panely v px. */
  gap?: number;
  /** Který panel je na začátku rozbalený. */
  defaultIndex?: number;
  /** Text odkazu u rozbaleného panelu. */
  linkLabel?: string;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/** Řada obrázků, z nichž jeden je rozbalený a ostatní jsou úzké proužky. Na úzkém displeji jsou panely pod sebou. */
export function ImageAccordion({
  items,
  trigger = "hover",
  height = 420,
  radius = 20,
  gap = 8,
  defaultIndex = 0,
  linkLabel = "Otevřít",
  className,
}: ImageAccordionProps) {
  const Link = useLinkComponent();
  const visible = items.filter((it) => safeSrc(it.src));
  const [active, setActive] = useState(defaultIndex);
  if (!visible.length) return null;
  const current = Math.min(Math.max(0, active), visible.length - 1);
  return (
    <div
      className={cn("cbb-imgacc", className)}
      style={{ gap, ["--cbb-imgacc-h" as string]: `${height}px`, ["--cbb-imgacc-r" as string]: `${radius}px` }}
    >
      {visible.map((it, i) => {
        const on = i === current;
        const href = safeHref(it.href);
        const external = href ? isExternalHref(href) : false;
        return (
          <div
            key={it.id ?? i}
            className={cn("cbb-imgacc__panel", on && "is-open")}
            onMouseEnter={trigger === "hover" ? () => setActive(i) : undefined}
          >
            <button
              type="button"
              className="cbb-imgacc__btn"
              aria-expanded={on}
              onClick={() => setActive(i)}
              onFocus={() => setActive(i)}
            >
              <img className="cbb-imgacc__img" src={safeSrc(it.src)} alt={it.alt ?? ""} loading="lazy" />
              <span className="cbb-imgacc__shade" />
              <span className="cbb-imgacc__caption">
                {it.title && <span className="cbb-imgacc__title">{it.title}</span>}
                {it.text && <span className="cbb-imgacc__text">{it.text}</span>}
              </span>
            </button>
            {on && href && (
              <Link
                href={href}
                className="cbb-imgacc__link"
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {linkLabel}
              </Link>
            )}
          </div>
        );
      })}
    </div>
  );
}
