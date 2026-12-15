import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  CartLine, CartSummary, OrderTimeline, PriceTag, ProductCard, ShippingOptions, StockBadge, VariantPicker,
  cartTotals, discountPercent, formatMoney,
} from "../../src";

describe("money", () => {
  it("formátuje částky z nejmenších jednotek podle měny", () => {
    expect(formatMoney(12990, "CZK").replace(/\s/g, " ")).toBe("129,90 Kč");
    expect(formatMoney(1500, "JPY", "ja-JP")).toContain("1,500");
    expect(formatMoney(NaN, "CZK")).toContain("0,00");
    expect(formatMoney(100, "NENÍ", "cs-CZ")).toContain("1.00");
  });
  it("souhrn košíku počítá v celých číslech", () => {
    const t = cartTotals([{ unitPrice: 1999, qty: 3 }, { unitPrice: 10, qty: 1 }], { discount: 500, shipping: 9900, vatRate: 0.21 });
    expect(t).toMatchObject({ subtotal: 6007, discount: 500, shipping: 9900, total: 15407, items: 4 });
    expect(t.vat).toBe(Math.round(15407 - 15407 / 1.21));
  });
  it("sleva nejde přes mezisoučet a špatné vstupy se ošetří", () => {
    expect(cartTotals([{ unitPrice: 100, qty: 1 }], { discount: 99999 }).total).toBe(0);
    const t = cartTotals([{ unitPrice: -5, qty: 2 }, { unitPrice: 10.6, qty: -1 }, { unitPrice: NaN, qty: 1 }]);
    expect(t.subtotal).toBe(0);
    expect(t.items).toBe(3); // počítají se kusy, záporné počty se bere jako 0
  });
  it("procento slevy", () => {
    expect(discountPercent(800, 1000)).toBe(20);
    expect(discountPercent(1000, 800)).toBe(0);
    expect(discountPercent(1, 100000)).toBe(99);
  });
});

describe("komponenty e-shopu (SSR)", () => {
  it("PriceTag ukáže slevu jen když je původní cena vyšší", () => {
    expect(renderToString(h(PriceTag, { price: 800, compareAt: 1000, currency: "CZK" })).replace(/<!-- -->/g, "")).toContain("−20 %");
    expect(renderToString(h(PriceTag, { price: 800, compareAt: 700, currency: "CZK" }))).not.toContain("cbb-price__pct");
  });
  it("StockBadge rozliší stavy", () => {
    expect(renderToString(h(StockBadge, { stock: 0 }))).toContain("Vyprodáno");
    expect(renderToString(h(StockBadge, { stock: 2 }))).toContain("Poslední kusy (2)");
    expect(renderToString(h(StockBadge, { stock: 50 }))).toContain("Skladem");
    expect(renderToString(h(StockBadge, { stock: null }))).toContain("Na objednávku");
  });
  it("VariantPicker nevloží nebezpečnou barvu do stylu", () => {
    const html = renderToString(h(VariantPicker, { label: "Barva", type: "swatch", options: [{ value: "a", label: "A", color: "#ff0000" }, { value: "b", label: "B", color: "red;background:url(x)" }] }));
    expect(html).toContain("background:#ff0000");
    expect(html).not.toContain("url(x)");
    expect(html).toContain('role="radiogroup"');
  });
  it("CartLine nevykreslí nebezpečný obrázek a spočítá cenu řádku", () => {
    const html = renderToString(h(CartLine, { title: "Kniha", unitPrice: 25000, qty: 2, currency: "CZK", image: "javascript:alert(1)" }));
    expect(html).not.toContain("javascript:");
    expect(html.replace(/&nbsp;|\s/g, "")).toContain("500,00Kč");
  });
  it("CartSummary ukáže dopravu zdarma a slevu", () => {
    const html = renderToString(h(CartSummary, { totals: cartTotals([{ unitPrice: 1000, qty: 1 }], { discount: 100 }), currency: "CZK", vatRate: 0.21 }));
    expect(html).toContain("Zdarma");
    expect(html).toContain("is-discount");
    expect(html).toContain("z toho DPH 21 %");
  });
  it("ShippingOptions: zdarma a skupina přepínačů", () => {
    const html = renderToString(h(ShippingOptions, { label: "Doprava", currency: "CZK", options: [{ id: "a", label: "Osobně", price: 0 }, { id: "b", label: "Kurýr", price: 9900 }] }));
    expect(html).toContain("Zdarma");
    expect(html).toContain('role="radiogroup"');
  });
  it("OrderTimeline označí hotové, aktuální a zrušené kroky", () => {
    const steps = [{ key: "a", label: "Přijatá" }, { key: "b", label: "Zabalená" }, { key: "c", label: "Odeslaná" }];
    const ok = renderToString(h(OrderTimeline, { steps, current: "b" }));
    expect(ok).toContain("is-done");
    expect(ok).toContain("is-current");
    expect(ok).toContain("is-pending");
    expect(renderToString(h(OrderTimeline, { steps, current: "b", cancelled: true }))).toContain("is-cancelled");
    expect(renderToString(h(OrderTimeline, { steps, current: "x" }))).not.toContain("is-done");
  });
  it("ProductCard: bezpečné adresy a poměr stran", () => {
    const html = renderToString(h(ProductCard, { title: "T", image: "javascript:x", href: "javascript:alert(1)", imageRatio: "1;background:red" }));
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain("background:red");
    expect(html).toContain("aspect-ratio:4 / 3");
    expect(renderToString(h(ProductCard, { title: "T", href: "https://a.cz", imageRatio: "3 / 4" }))).toContain('rel="noopener noreferrer"');
  });
});
