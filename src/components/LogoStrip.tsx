import { cn } from "../lib/cn";
import { safeHref, safeSrc } from "../lib/safe";

export interface LogoStripItem {
  src: string;
  /** Název značky (alternativní text). */
  alt: string;
  /** Odkaz na stránku značky. */
  href?: string;
}

export interface LogoStripProps {
  items: LogoStripItem[];
  /** Výška loga v px. */
  height?: number;
  /** Černobílá loga, barva se vrátí při najetí. */
  grayscale?: boolean;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/** Pás log (technologie, partneři, klienti). Pro nekonečný posun použij `Marquee`. */
export function LogoStrip({ items, height = 40, grayscale = true, className }: LogoStripProps) {
  const visible = items.filter((it) => safeSrc(it.src));
  if (!visible.length) return null;
  return (
    <ul className={cn("cbb-logostrip", grayscale && "is-gray", className)} style={{ ["--cbb-logostrip-h" as string]: `${height}px` }}>
      {visible.map((it, i) => {
        const href = safeHref(it.href);
        const img = <img src={safeSrc(it.src)} alt={it.alt} loading="lazy" className="cbb-logostrip__img" />;
        return (
          <li key={i} className="cbb-logostrip__item">
            {href ? (
              <a href={href} {...(/^https?:/i.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {img}
              </a>
            ) : (
              img
            )}
          </li>
        );
      })}
    </ul>
  );
}
