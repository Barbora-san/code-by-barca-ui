import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { formatMoney, type CartTotals } from "../../lib/money";

export interface CartSummaryLabels {
  subtotal?: string;
  discount?: string;
  shipping?: string;
  total?: string;
  /** Text u dopravy zdarma. */
  free?: string;
  /** Popisek DPH; dostane sazbu v procentech. */
  vat?: (ratePercent: number) => string;
}

export interface CartSummaryProps {
  /** Částky z `cartTotals()` (nejmenší jednotky). */
  totals: CartTotals;
  /** Kód měny (ISO 4217). */
  currency: string;
  /** Jazyk formátování. */
  locale?: string;
  /** Sazba DPH (0.21 = 21 %) jen pro popisek řádku DPH. Bez ní se DPH nezobrazí. */
  vatRate?: number;
  /** Doprava ještě není vybraná: řádek se nezobrazí. */
  hideShipping?: boolean;
  /** Překlad textů – výchozí je čeština. */
  labels?: CartSummaryLabels;
  /** Tlačítko pokračování, poznámka apod. pod souhrnem. */
  children?: ReactNode;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/** Souhrn košíku: mezisoučet, sleva, doprava, celkem a obsažené DPH. Slouží k zobrazení; konečnou cenu počítá server. */
export function CartSummary({ totals, currency, locale = "cs-CZ", vatRate, hideShipping, labels = {}, children, className }: CartSummaryProps) {
  const L = { subtotal: "Mezisoučet", discount: "Sleva", shipping: "Doprava", total: "Celkem", free: "Zdarma", vat: (p: number) => `z toho DPH ${p} %`, ...labels };
  const money = (n: number) => formatMoney(n, currency, locale);
  return (
    <section className={cn("cbb-cartsum", className)}>
      <dl className="cbb-cartsum__rows">
        <div><dt>{L.subtotal}</dt><dd>{money(totals.subtotal)}</dd></div>
        {totals.discount > 0 && <div className="is-discount"><dt>{L.discount}</dt><dd>−{money(totals.discount)}</dd></div>}
        {!hideShipping && <div><dt>{L.shipping}</dt><dd>{totals.shipping === 0 ? L.free : money(totals.shipping)}</dd></div>}
        <div className="is-total"><dt>{L.total}</dt><dd>{money(totals.total)}</dd></div>
        {vatRate ? <div className="is-vat"><dt>{L.vat(Math.round(vatRate * 100))}</dt><dd>{money(totals.vat)}</dd></div> : null}
      </dl>
      {children && <div className="cbb-cartsum__actions">{children}</div>}
    </section>
  );
}
