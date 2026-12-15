import { cn } from "../../lib/cn";
import { discountPercent, formatMoney } from "../../lib/money";

export interface PriceTagProps {
  /** Aktuální cena v nejmenších jednotkách (haléře, centy). */
  price: number;
  /** Původní cena před slevou (nejmenší jednotky); zobrazí se přeškrtnutě a procento slevy. */
  compareAt?: number;
  /** Kód měny (ISO 4217). */
  currency: string;
  /** Jazyk formátování (výchozí `cs-CZ`). */
  locale?: string;
  /** Text před původní cenou pro čtečky obrazovky. */
  compareAtLabel?: string;
  /** Velikost: malá, běžná nebo velká. */
  size?: "sm" | "md" | "lg";
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/** Cena s volitelnou původní cenou a procentem slevy. Částky se formátují přes `Intl`, ceny jsou celá čísla. */
export function PriceTag({ price, compareAt, currency, locale = "cs-CZ", compareAtLabel = "Původní cena", size = "md", className }: PriceTagProps) {
  const pct = discountPercent(price, compareAt);
  return (
    <span className={cn("cbb-price", `cbb-price--${size}`, className)}>
      <span className="cbb-price__now">{formatMoney(price, currency, locale)}</span>
      {pct > 0 && (
        <>
          <s className="cbb-price__old"><span className="cbb-blocks__sr">{compareAtLabel}: </span>{formatMoney(compareAt!, currency, locale)}</s>
          <span className="cbb-price__pct">−{pct} %</span>
        </>
      )}
    </span>
  );
}
