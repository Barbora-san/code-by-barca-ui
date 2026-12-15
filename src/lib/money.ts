/**
 * Peníze v nejmenších jednotkách (haléře, centy) jako celá čísla – žádné chyby zaokrouhlení u desetinných čísel.
 * Všechny funkce jsou čisté a nic nepředpokládají o měně ani jazyku; ty se předávají z projektu.
 */

/** Počet desetinných míst měny (CZK 2, JPY 0). Zjistí se z `Intl`, takže funguje pro libovolnou měnu. */
export function currencyDigits(currency: string, locale = "cs-CZ"): number {
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;
  } catch {
    return 2;
  }
}

/** Naformátuje částku v nejmenších jednotkách, např. `12990` → „129,90 Kč“. Neplatná měna se zobrazí jako obyčejné číslo. */
export function formatMoney(minor: number, currency: string, locale = "cs-CZ"): string {
  const digits = currencyDigits(currency, locale);
  const value = (Number.isFinite(minor) ? minor : 0) / 10 ** digits;
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
  } catch {
    return `${value.toFixed(digits)} ${currency}`;
  }
}

export interface CartLineInput {
  /** Cena za kus v nejmenších jednotkách (včetně DPH). */
  unitPrice: number;
  /** Počet kusů (celé číslo ≥ 0). */
  qty: number;
}

export interface CartTotalsOptions {
  /** Sleva v nejmenších jednotkách; nikdy nesníží mezisoučet pod nulu. */
  discount?: number;
  /** Doprava a platba v nejmenších jednotkách. */
  shipping?: number;
  /** Sazba DPH jako desetinné číslo (0.21 = 21 %); DPH se jen vyčíslí z celkové ceny, nepřičítá se. */
  vatRate?: number;
}

export interface CartTotals {
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  /** DPH obsažené v `total`. */
  vat: number;
  /** Celkový počet kusů. */
  items: number;
}

const int = (n: unknown): number => (typeof n === "number" && Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0);

/**
 * Spočítá souhrn košíku. Vstupy se ošetří (záporná, neplatná a desetinná čísla se zaokrouhlí na celá ≥ 0),
 * sleva nejde přes mezisoučet. Slouží jen k zobrazení: konečnou cenu vždy musí spočítat a ověřit server.
 */
export function cartTotals(lines: readonly CartLineInput[], options: CartTotalsOptions = {}): CartTotals {
  let subtotal = 0;
  let items = 0;
  for (const l of lines) {
    const qty = int(l.qty);
    subtotal += int(l.unitPrice) * qty;
    items += qty;
  }
  const discount = Math.min(int(options.discount), subtotal);
  const shipping = int(options.shipping);
  const total = subtotal - discount + shipping;
  const rate = typeof options.vatRate === "number" && options.vatRate > 0 && Number.isFinite(options.vatRate) ? options.vatRate : 0;
  const vat = rate ? Math.round(total - total / (1 + rate)) : 0;
  return { subtotal, discount, shipping, total, vat, items };
}

/** Procento slevy proti původní ceně (0–99), jinak 0. */
export function discountPercent(price: number, compareAt?: number): number {
  const p = int(price);
  const c = int(compareAt);
  if (!c || c <= p) return 0;
  return Math.min(99, Math.round(((c - p) / c) * 100));
}
