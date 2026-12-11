import { type ReactNode } from "react";
import { cn } from "../lib/cn";
import { safeSrc } from "../lib/safe";
import { Lightbox, useLightbox } from "./Lightbox";

export interface ImageGalleryItem {
  src: string;
  /** Alternativní text. */
  alt?: string;
  /** Nadpis v překryvu (zobrazí se při najetí nebo zaostření). */
  title?: ReactNode;
  /** Text v překryvu. */
  text?: ReactNode;
}

export interface ImageGalleryProps {
  items: ImageGalleryItem[];
  /** Počet sloupců na širokém displeji (2–4); na úzkém jsou vždy dva. */
  columns?: 2 | 3 | 4;
  /** Poměr stran dlaždic, např. `"1 / 1"` nebo `"4 / 3"`. */
  aspect?: string;
  /** Zaoblení dlaždic v px. */
  radius?: number;
  /** Mezera v px. */
  gap?: number;
  /** Přístupný název dlaždice (např. „Zvětšit obrázek“); doplní se číslo. */
  openLabel?: string;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/** Mřížka obrázků s překryvem při najetí; klik otevře celoobrazovkový prohlížeč (`Lightbox`). */
export function ImageGallery({ items, columns = 3, aspect = "1 / 1", radius = 16, gap = 12, openLabel = "Zvětšit obrázek", className }: ImageGalleryProps) {
  const lb = useLightbox();
  const visible = items.filter((it) => safeSrc(it.src));
  if (!visible.length) return null;
  const cols = Math.min(4, Math.max(2, columns));
  return (
    <>
      <div
        className={cn("cbb-gallery", `cbb-gallery--${cols}`, className)}
        style={{ gap, ["--cbb-gallery-r" as string]: `${radius}px`, ["--cbb-gallery-aspect" as string]: aspect }}
      >
        {visible.map((it, i) => (
          <button
            key={i}
            type="button"
            className="cbb-gallery__item"
            aria-label={`${openLabel} ${i + 1}${typeof it.title === "string" ? `: ${it.title}` : ""}`}
            onClick={() => lb.open(i)}
          >
            <img src={safeSrc(it.src)} alt={it.alt ?? ""} loading="lazy" className="cbb-gallery__img" />
            {(it.title || it.text) && (
              <span className="cbb-gallery__overlay">
                {it.title && <span className="cbb-gallery__title">{it.title}</span>}
                {it.text && <span className="cbb-gallery__text">{it.text}</span>}
              </span>
            )}
          </button>
        ))}
      </div>
      <Lightbox
        {...lb.props}
        items={visible.map((it) => ({
          src: safeSrc(it.src) as string,
          alt: it.alt,
          caption: typeof it.title === "string" ? it.title : undefined,
        }))}
      />
    </>
  );
}
