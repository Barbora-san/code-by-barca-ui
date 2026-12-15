import { useState } from "react";
import {
  Button, CartLine, CartSummary, OrderTimeline, PriceTag, ProductCard, PromoCodeInput, Rating, ShippingOptions,
  StockBadge, VariantPicker, cartTotals,
} from "../../src";
import { Col } from "../ui";
import { img } from "../img";
import type { Doc } from "./types";

const SHIP = [
  { id: "pickup", label: "Osobní odběr", description: "Dnes od 14:00", price: 0 },
  { id: "courier", label: "Kurýr", description: "Do 2 pracovních dnů", price: 9900 },
  { id: "post", label: "Pošta", description: "Nedostupné", price: 7900, disabled: true },
];

function CartDemo() {
  const [qty, setQty] = useState(2);
  const [ship, setShip] = useState("courier");
  const [discount, setDiscount] = useState(0);
  const shipPrice = SHIP.find((s) => s.id === ship)?.price ?? 0;
  const totals = cartTotals([{ unitPrice: 25900, qty }], { discount, shipping: shipPrice, vatRate: 0.12 });
  return (
    <div style={{ display: "grid", gap: 20, width: "100%", maxWidth: 560 }}>
      <CartLine title="Kronika stříbrného lesa" detail="Pevná vazba" image={img("K", 160, 160, 40)} unitPrice={25900} qty={qty} maxQty={5} onQtyChange={setQty} onRemove={() => setQty(1)} currency="CZK" />
      <ShippingOptions label="Doprava" options={SHIP} value={ship} onChange={setShip} currency="CZK" />
      <PromoCodeInput onApply={(c) => (c.toUpperCase() === "JARO" ? (setDiscount(2000), { ok: true, message: "Sleva 20 Kč" }) : { ok: false, message: "Kód neplatí" })} />
      <CartSummary totals={totals} currency="CZK" vatRate={0.12}><Button fullWidth>Pokračovat</Button></CartSummary>
    </div>
  );
}

export const SHOP_DOCS: Doc[] = [
  {
    id: "pricetag", name: "PriceTag",
    desc: <>Cena z <b>nejmenších jednotek</b> (haléře, centy; celá čísla bez chyb zaokrouhlení) s přeškrtnutou původní cenou a procentem slevy. Formát podle měny a jazyka.</>,
    props: ["PriceTag"],
    preview: <Col gap={12}><PriceTag price={25900} currency="CZK" /><PriceTag price={19900} compareAt={25900} currency="CZK" size="lg" /><PriceTag price={1999} currency="EUR" locale="de-DE" size="sm" /></Col>,
    code: `<PriceTag price={19900} compareAt={25900} currency="CZK" />   // 199,00 Kč  −23 %`,
  },
  {
    id: "stockbadge", name: "StockBadge", desc: "Štítek dostupnosti: skladem, poslední kusy, vyprodáno, na objednávku.", props: ["StockBadge"],
    preview: <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><StockBadge stock={40} /><StockBadge stock={3} /><StockBadge stock={0} /><StockBadge stock={null} /></div>,
    code: `<StockBadge stock={3} lowThreshold={5} />`,
  },
  {
    id: "variantpicker", name: "VariantPicker", desc: "Výběr varianty zboží – barevné vzorky nebo tlačítka s textem. Nedostupná varianta jde přeškrtnout.", props: ["VariantPicker"],
    preview: (() => {
      const V = () => {
        const [c, setC] = useState<string | null>("b"); const [s, setS] = useState<string | null>("m");
        return <Col gap={14}>
          <VariantPicker label="Barva" type="swatch" value={c} onChange={setC} options={[{ value: "a", label: "Černá", color: "#111111" }, { value: "b", label: "Modrá", color: "#3b82f6" }, { value: "c", label: "Červená", color: "#ef4444" }]} />
          <VariantPicker label="Velikost" value={s} onChange={setS} options={[{ value: "s", label: "S" }, { value: "m", label: "M" }, { value: "l", label: "L", disabled: true }]} />
        </Col>;
      };
      return <V />;
    })(),
    code: `<VariantPicker label="Velikost" value={size} onChange={setSize} options={[{ value: "s", label: "S" }, { value: "l", label: "L", disabled: true }]} />`,
  },
  {
    id: "shopcart", name: "Košík (CartLine, CartSummary, ShippingOptions, PromoCodeInput)",
    desc: <>Skládací části košíku. Částky se počítají funkcí <code>cartTotals()</code> v celých číslech; slouží jen k zobrazení, <b>konečnou cenu vždy počítá a ověřuje server</b>. Komponenty nikdy nesbírají údaje o platební kartě.</>,
    props: ["CartLine", "CartSummary", "ShippingOptions", "PromoCodeInput"], block: true, preview: <CartDemo />,
    code: `const totals = cartTotals(lines, { discount, shipping, vatRate: 0.21 });
<CartLine title="Kniha" unitPrice={25900} qty={qty} onQtyChange={setQty} onRemove={remove} currency="CZK" />
<ShippingOptions label="Doprava" options={options} value={ship} onChange={setShip} currency="CZK" />
<PromoCodeInput onApply={(code) => api.checkCode(code)} />   // vrací { ok, message }
<CartSummary totals={totals} currency="CZK" vatRate={0.21}><Button fullWidth>Pokračovat</Button></CartSummary>`,
  },
  {
    id: "ordertimeline", name: "OrderTimeline", desc: "Průběh objednávky po krocích; vodorovně na širokém, svisle na úzkém displeji. Umí zrušenou objednávku.", props: ["OrderTimeline"], block: true,
    preview: (
      <div style={{ width: "100%" }}><OrderTimeline current="packed" steps={[
        { key: "new", label: "Přijatá", meta: "12. 12." }, { key: "paid", label: "Zaplacená", meta: "12. 12." }, { key: "packed", label: "Zabalená", meta: "13. 12." }, { key: "sent", label: "Odeslaná" }, { key: "done", label: "Doručená" },
      ]} /></div>
    ),
    code: `<OrderTimeline current="packed" steps={[{ key: "new", label: "Přijatá" }, { key: "packed", label: "Zabalená" }, { key: "sent", label: "Odeslaná" }]} />`,
  },
  {
    id: "productcard", name: "ProductCard",
    desc: "Skládací karta produktu. Cena, hodnocení, dostupnost a akce se předávají jako obsah, takže stejnou kartu lze použít v každém e-shopu (knihy, oblečení, jídlo). Poměr stran obrázku se nastavuje.",
    props: ["ProductCard"], block: true,
    preview: (
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", width: "100%" }}>
        <ProductCard image={img("Kniha", 300, 400, 30)} imageRatio="3 / 4" badge="Novinka" title="Kronika stříbrného lesa" subtitle="J. Novák" href="#productcard"
          rating={<Rating readOnly value={4.5} precision={0.5} size={16} />} stock={<StockBadge stock={3} />}
          price={<PriceTag price={19900} compareAt={25900} currency="CZK" />} actions={<Button size="sm" fullWidth>Do košíku</Button>} />
        <ProductCard image={img("Tričko", 300, 300, 200)} imageRatio="1" title="Tričko s dinosaurem" price={<PriceTag price={59000} currency="CZK" />} stock={<StockBadge stock={20} />} actions={<Button size="sm" variant="outline" fullWidth>Detail</Button>} />
      </div>
    ),
    code: `<ProductCard image={src} imageRatio="3 / 4" badge="Novinka" title="Kniha" href="/kniha"
  rating={<Rating readOnly value={4.5} />} stock={<StockBadge stock={3} />}
  price={<PriceTag price={19900} compareAt={25900} currency="CZK" />}
  actions={<Button size="sm">Do košíku</Button>} />`,
  },
];
