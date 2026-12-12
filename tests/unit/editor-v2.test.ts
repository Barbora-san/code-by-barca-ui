import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  Callout, IconSlot, InfoRowsV2, MarkdownEditorV2, MarkdownViewV2, TextCards, isSafeColor, richTextToHtml,
} from "../../src";

describe("richTextToHtml", () => {
  it("barva, velikost a zvýraznění", () => {
    expect(richTextToHtml("[color=#ff8800]a[/color]")).toContain('<span style="color:#ff8800">a</span>');
    expect(richTextToHtml("[size=lg]a[/size]")).toContain('<span class="cbb-rt-size-lg">a</span>');
    expect(richTextToHtml("==a==")).toContain('<mark class="cbb-rt-mark">a</mark>');
  });
  it("značky se dají zanořit a kombinovat s Markdownem", () => {
    const html = richTextToHtml("[size=xl][color=#fff]**ahoj**[/color][/size]");
    expect(html).toContain("cbb-rt-size-xl");
    expect(html).toContain("color:#fff");
    expect(html).toContain("<strong>ahoj</strong>");
  });
  it("nepovolená barva ani velikost se nevykreslí jako styl", () => {
    for (const bad of ["[color=red]a[/color]", "[color=#12]a[/color]", '[color=#fff;background:url(x)]a[/color]', "[size=999px]a[/size]", "[size=lg;x]a[/size]"]) {
      const html = richTextToHtml(bad);
      expect(html).not.toContain("<span");
    }
  });
  it("HTML a nebezpečné adresy zůstávají zneškodněné", () => {
    const html = richTextToHtml('<script>alert(1)</script> [x](javascript:alert(1)) [color=#fff]<img src=x onerror=alert(1)>[/color]');
    expect(html).not.toContain("<script");
    expect(html).not.toContain("<img");
    expect(html).not.toContain('href="javascript');
    expect(html).toContain("&lt;script&gt;");
  });
  it("značky se nepřesahují přes odstavce (správné zanoření)", () => {
    const html = richTextToHtml("[color=#fff]a\n\nb[/color]");
    expect(html).not.toContain("<span");
  });
  it("prázdný vstup", () => {
    expect(richTextToHtml("")).toBe("");
    expect(isSafeColor("#abc")).toBe(true);
    expect(isSafeColor("#abcd")).toBe(false);
    expect(isSafeColor("red")).toBe(false);
  });
});

describe("komponenty V2 (vykreslení na serveru)", () => {
  it("MarkdownViewV2 vykreslí rich text a prázdný text", () => {
    expect(renderToString(h(MarkdownViewV2, { source: "[size=lg]ahoj[/size]" }))).toContain("cbb-rt-size-lg");
    expect(renderToString(h(MarkdownViewV2, { source: "", emptyText: "nic" }))).toContain("nic");
  });
  it("MarkdownEditorV2 má nástroje velikost, barva a zvýraznění", () => {
    const html = renderToString(h(MarkdownEditorV2, { defaultValue: "x" }));
    expect(html).toContain('aria-label="Velikost písma"');
    expect(html).toContain('aria-label="Barva textu"');
    expect(html).toContain('aria-label="Zvýraznění"');
  });
  it("Callout: role, nadpis, bezpečná barva a omezení šířky proužku", () => {
    const ok = renderToString(h(Callout, { variant: "tip", title: "Tip", color: "#123456", barWidth: 99 }, "text"));
    expect(ok).toContain('role="note"');
    expect(ok).toContain("--cbb-callout-color:#123456");
    expect(ok).toContain("--cbb-callout-bar:12px");
    const bad = renderToString(h(Callout, { color: "red;background:url(x)" }, "t"));
    expect(bad).not.toContain("--cbb-callout-color");
  });
  it("IconSlot: neznámá ikona a nebezpečný obrázek se nevykreslí", () => {
    expect(renderToString(h(IconSlot, { icon: { kind: "preset", value: "neexistuje" } }))).toBe("");
    expect(renderToString(h(IconSlot, { icon: { kind: "image", value: "javascript:alert(1)" } }))).toBe("");
    expect(renderToString(h(IconSlot, { icon: { kind: "image", value: "https://a.cz/i.png" } }))).toContain("<img");
    expect(renderToString(h(IconSlot, { icon: { kind: "emoji", value: "🚀" } }))).toContain("🚀");
    expect(renderToString(h(IconSlot, { icon: { kind: "none" } }))).toBe("");
  });
  it("InfoRowsV2: šířka levého sloupce je omezená na 15–50 %", () => {
    const rows = [{ label: "Rok", text: "**2026**" }];
    expect(renderToString(h(InfoRowsV2, { rows, leftWidth: 5 }))).toContain("--cbb-inforows-left:15%");
    expect(renderToString(h(InfoRowsV2, { rows, leftWidth: 90 }))).toContain("--cbb-inforows-left:50%");
    expect(renderToString(h(InfoRowsV2, { rows }))).toContain("<strong>2026</strong>");
  });
  it("TextCards: layout a počet sloupců", () => {
    const cards = [{ title: "A", text: "a" }, { title: "B", text: "b", wide: true }];
    const html = renderToString(h(TextCards, { cards, layout: "featured", columns: 9 }));
    expect(html).toContain("cbb-textcards--featured");
    expect(html).toContain("--cbb-textcards-cols:4");
    expect(html).toContain("is-wide");
  });
});
