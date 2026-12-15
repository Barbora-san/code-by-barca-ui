import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { safeHref, safeSrc } from "../../lib/safe";
import { isExternalHref, useLinkComponent } from "../../lib/link";

export interface ProductCardProps {
  /** Název produktu. */
  title: ReactNode;
  /** Adresa obrázku; nebezpečné adresy se nevykreslí. */
  image?: string;
  /** Alternativní text obrázku (prázdný = dekorativní). */
  imageAlt?: string;
  /** Odkaz na detail. Bez něj je karta bez odkazu. */
  href?: string;
  /** Štítek v rohu obrázku (Novinka, −20 %). */
  badge?: ReactNode;
  /** Krátký popis nebo podtitul (autor, značka). */
  subtitle?: ReactNode;
  /** Cena – obvykle `<PriceTag />`. */
  price?: ReactNode;
  /** Hodnocení – obvykle `<Rating readOnly />`. */
  rating?: ReactNode;
  /** Dostupnost – obvykle `<StockBadge />`. */
  stock?: ReactNode;
  /** Akce (tlačítko do košíku, oblíbené). */
  actions?: ReactNode;
  /** Poměr stran obrázku, např. `3 / 4` pro knihy, `1` pro čtverec. */
  imageRatio?: string;
  /** Vodorovné rozložení (obrázek vlevo) pro seznamy. */
  horizontal?: boolean;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

const RATIO = /^\d+(?:\.\d+)?(?:\s*\/\s*\d+(?:\.\d+)?)?$/;

/**
 * Skládací karta produktu: obrázek, štítek, název, cena, hodnocení, dostupnost a akce se předávají
 * jako obsah, takže stejnou kartu lze použít v každém e-shopu (knihy, oblečení, jídlo…).
 */
export function ProductCard({ title, image, imageAlt = "", href, badge, subtitle, price, rating, stock, actions, imageRatio = "4 / 3", horizontal, className }: ProductCardProps) {
  const Link = useLinkComponent();
  const src = image ? safeSrc(image) : undefined;
  const url = href ? safeHref(href) : undefined;
  const ratio = RATIO.test(imageRatio.trim()) ? imageRatio.trim() : "4 / 3";
  const titleNode = url
    ? <Link href={url} className="cbb-product__link" {...(isExternalHref(url) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{title}</Link>
    : title;
  return (
    <article className={cn("cbb-product", horizontal && "is-horizontal", className)}>
      <div className="cbb-product__media" style={{ aspectRatio: ratio }}>
        {src && <img className="cbb-product__img" src={src} alt={imageAlt} loading="lazy" />}
        {badge && <span className="cbb-product__badge">{badge}</span>}
      </div>
      <div className="cbb-product__body">
        <h3 className="cbb-product__title">{titleNode}</h3>
        {subtitle && <p className="cbb-product__sub">{subtitle}</p>}
        {rating}
        {stock}
        {price && <div className="cbb-product__price">{price}</div>}
        {actions && <div className="cbb-product__actions">{actions}</div>}
      </div>
    </article>
  );
}
