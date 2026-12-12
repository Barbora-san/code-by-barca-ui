import { useState } from "react";
import { Callout, IconSlot, InfoRowsV2, MarkdownEditorV2, MarkdownViewV2, TextCards } from "../../src";
import { Col } from "../ui";
import { img } from "../img";
import type { Doc } from "./types";

const SAMPLE = "# Nadpis\nBěžný text, **tučně**, ==zvýrazněno== a [size=xl]velký[/size] nebo [color=#fb923c]oranžový[/color] text. H^2^O, a~1~.";

function EditorDemo() {
  const [v, setV] = useState(SAMPLE);
  return (
    <Col gap={16}>
      <div style={{ width: "100%" }}><MarkdownEditorV2 label="Text" value={v} onChange={setV} rows={6} /></div>
    </Col>
  );
}

export const EDITOR_V2_DOCS: Doc[] = [
  {
    id: "markdownviewv2", name: "MarkdownViewV2",
    desc: <>Verze 2 komponenty <code>MarkdownView</code>: navíc <code>[size=lg]</code>, <code>[color=#hex]</code> a <code>==zvýraznění==</code>. Původní komponenta zůstává. Barva jde jen ve tvaru #rgb / #rrggbb a velikost jen z pevných stupňů (xs, sm, lg, xl, 2xl, 3xl); zbytek je escapovaný.</>,
    props: ["MarkdownViewV2"], preview: <div style={{ width: "100%" }}><MarkdownViewV2 source={SAMPLE} /></div>, block: true,
    code: `<MarkdownViewV2 source="Text s [size=xl]velkým[/size] a [color=#fb923c]barevným[/color] slovem, ==zvýrazněním==." />

// jen HTML řetězec
const html = richTextToHtml(source);`,
  },
  {
    id: "markdowneditorv2", name: "MarkdownEditorV2",
    desc: <>Verze 2 editoru: kromě původních nástrojů přidává zvýraznění, velikost a barvu písma (nabídka pod lištou). Paletu barev lze předat v <code>colors</code>.</>,
    props: ["MarkdownEditorV2"], preview: <EditorDemo />, block: true,
    code: `const [text, setText] = useState("");
<MarkdownEditorV2 label="Text" value={text} onChange={setText} colors={[{ label: "Modrá", value: "#60a5fa" }]} />`,
  },
  {
    id: "callout", name: "Callout",
    desc: <>Zvýrazněný odstavec s barevným proužkem a ikonou pro tipy, upozornění a poznámky v obsahu stránky. Předvolby <code>info, tip, success, warning, caution, note</code>, vlastní barva a šířka proužku.</>,
    props: ["Callout"], block: true,
    preview: (
      <Col gap={12}>
        <Callout variant="tip" title="Tip"><MarkdownViewV2 source="Text se **zvýrazněním**." size="small" /></Callout>
        <Callout variant="warning" title="Pozor">Něco, co je dobré vědět.</Callout>
        <Callout variant="note" color="#a78bfa" barWidth={8} icon={{ kind: "emoji", value: "📌" }} title="Vlastní">Fialový proužek a emoji.</Callout>
      </Col>
    ),
    code: `<Callout variant="tip" title="Tip">Text</Callout>
<Callout color="#a78bfa" barWidth={8} icon={{ kind: "emoji", value: "📌" }}>Vlastní</Callout>`,
  },
  {
    id: "iconslot", name: "IconSlot",
    desc: "Jednotné místo pro ikonu: vestavěná (podle názvu), emoji nebo obrázek. Nebezpečné adresy obrázku a neznámé názvy se nevykreslí.",
    props: ["IconSlot"],
    preview: (
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <IconSlot icon={{ kind: "preset", value: "star" }} size={28} />
        <IconSlot icon={{ kind: "emoji", value: "🚀" }} size={28} />
        <IconSlot icon={{ kind: "image", value: img("A", 64, 64, 200), alt: "" }} size={28} />
      </div>
    ),
    code: `<IconSlot icon={{ kind: "preset", value: "star" }} />
<IconSlot icon={{ kind: "emoji", value: "🚀" }} />
<IconSlot icon={{ kind: "image", value: "/ikona.png" }} />`,
  },
  {
    id: "inforowsv2", name: "InfoRowsV2",
    desc: <>Řádky „štítek – hodnota“ s bohatým textem vpravo, ikonou nebo textem vlevo a nastavitelnou šířkou sloupce. Původní <code>InfoRow</code> zůstává.</>,
    props: ["InfoRowsV2"], block: true,
    preview: (
      <div style={{ width: "100%" }}>
        <InfoRowsV2 leftWidth={25} rows={[
          { label: "Role", text: "**Vývoj** a návrh" },
          { label: "Rok", icon: { kind: "preset", value: "tag" }, text: "[color=#4ade80]2026[/color]" },
          { label: "Web", text: "[code-by-barca.cz](https://code-by-barca.cz)" },
        ]} />
      </div>
    ),
    code: `<InfoRowsV2 leftWidth={25} bordered rows={[
  { label: "Role", text: "**Vývoj** a návrh" },
  { label: "Rok", icon: { kind: "preset", value: "tag" }, text: "2026" },
]} />`,
  },
  {
    id: "textcards", name: "TextCards",
    desc: <>Textové karty s ikonou a bohatým textem v rozloženích <code>grid</code>, <code>two_one</code>, <code>one_two</code>, <code>three_one</code>, <code>featured</code>; jednotlivá karta může být <code>wide</code>. Na úzkém displeji jsou karty pod sebou.</>,
    props: ["TextCards"], block: true,
    preview: (
      <Col gap={24}>
        {(["grid", "two_one", "featured"] as const).map((layout) => (
          <div key={layout} style={{ width: "100%" }}>
            <TextCards layout={layout} cards={[
              { title: "Rychlé", text: "Bez **zbytečností**.", icon: { kind: "preset", value: "sparkles" } },
              { title: "Bezpečné", text: "Vše se [size=lg]escapuje[/size].", icon: { kind: "emoji", value: "🔒" } },
              { title: "Univerzální", text: "Stejné všude." },
            ]} />
          </div>
        ))}
      </Col>
    ),
    code: `<TextCards layout="featured" cards={[
  { title: "Rychlé", text: "Bez **zbytečností**.", icon: { kind: "preset", value: "sparkles" } },
  { title: "Široká", text: "…", wide: true },
]} />`,
  },
];
