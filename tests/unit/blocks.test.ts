import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  AudioTile, Calendar, Countdown, ExpandableCards, ImageAccordion, ImageGallery, LogoStrip,
  cssUrl, parseCountdownTarget, safeHref, safeSrc, splitRemaining,
} from "../../src";

describe("odpočet: čisté funkce", () => {
  it("rozloží čas na dny, hodiny, minuty, sekundy", () => {
    expect(splitRemaining(2 * 86_400_000 + 3 * 3_600_000 + 4 * 60_000 + 5000)).toEqual({ days: 2, hours: 3, minutes: 4, seconds: 5 });
    expect(splitRemaining(0)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
  it("záporný čas bere jako nulu", () => {
    expect(splitRemaining(-5000)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
  it("neplatné datum vrátí null", () => {
    expect(parseCountdownTarget("")).toBeNull();
    expect(parseCountdownTarget(null)).toBeNull();
    expect(parseCountdownTarget("nesmysl")).toBeNull();
    expect(parseCountdownTarget("2030-01-01T10:00")).toBeTypeOf("number");
    expect(parseCountdownTarget(new Date(0))).toBe(0);
  });
});

describe("bezpečné adresy", () => {
  it("odkazy: jen http(s), mailto, tel a relativní", () => {
    expect(safeHref("https://a.cz/x")).toBe("https://a.cz/x");
    expect(safeHref("/projekty")).toBe("/projekty");
    expect(safeHref("#kontakt")).toBe("#kontakt");
    expect(safeHref("mailto:a@b.cz")).toBe("mailto:a@b.cz");
    expect(safeHref("javascript:alert(1)")).toBeUndefined();
    expect(safeHref(" JaVaScRiPt:alert(1)")).toBeUndefined();
    expect(safeHref("//evil.example")).toBeUndefined();
    expect(safeHref("data:text/html,<script>")).toBeUndefined();
    expect(safeHref("")).toBeUndefined();
    expect(safeHref(undefined)).toBeUndefined();
  });
  it("obrázky a zvuk: http(s), relativní, blob a obrázkové data URI", () => {
    expect(safeSrc("https://cdn.cz/a.jpg")).toBeDefined();
    expect(safeSrc("/a.jpg")).toBeDefined();
    expect(safeSrc("blob:http://localhost/abc")).toBeDefined();
    expect(safeSrc("data:image/svg+xml;charset=utf-8,%3Csvg")).toBeDefined();
    expect(safeSrc("data:text/html;base64,AAAA")).toBeUndefined();
    expect(safeSrc("javascript:alert(1)")).toBeUndefined();
    expect(safeSrc("//evil.example/a.jpg")).toBeUndefined();
    expect(safeSrc("a.jpg")).toBeUndefined();
  });
  it("cssUrl escapuje uvozovky", () => {
    expect(cssUrl('https://a.cz/x".jpg')).toBe('url("https://a.cz/x\\".jpg")');
  });
});

describe("vykreslení na serveru", () => {
  const items = [{ src: "https://a.cz/1.jpg", alt: "Jedna", title: "T", text: "X" }, { src: "javascript:alert(1)", alt: "Špatná" }];
  it("Countdown (před připojením ukáže zástupné hodnoty)", () => {
    const html = renderToString(h(Countdown, { target: "2999-01-01T00:00", title: "Za chvíli" }));
    expect(html).toContain("cbb-countdown");
    expect(html).toContain("--");
  });
  it("Countdown s neplatným datem nic nevykreslí", () => {
    expect(renderToString(h(Countdown, { target: "nesmysl" }))).toBe("");
  });
  it("ImageAccordion vynechá nebezpečné adresy", () => {
    const html = renderToString(h(ImageAccordion, { items }));
    expect(html).toContain("1.jpg");
    expect(html).not.toContain("javascript:");
  });
  it("ImageAccordion bez platných obrázků nevykreslí nic", () => {
    expect(renderToString(h(ImageAccordion, { items: [{ src: "javascript:x" }] }))).toBe("");
  });
  it("ImageGallery", () => {
    const html = renderToString(h(ImageGallery, { items }));
    expect(html).toContain("cbb-gallery");
    expect(html).not.toContain("javascript:");
  });
  it("AudioTile: nebezpečná adresa stopy = nic", () => {
    expect(renderToString(h(AudioTile, { src: "javascript:x", title: "A" }))).toBe("");
    expect(renderToString(h(AudioTile, { src: "https://a.cz/s.mp3", title: "A", layout: "wide" }))).toContain("cbb-audiotile--wide");
  });
  it("ExpandableCards: obsah v DOM, ale propojený s tlačítkem", () => {
    const html = renderToString(h(ExpandableCards, { items: [{ title: "A", content: "Obsah" }], defaultOpen: [0] }));
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain("Obsah");
  });
  it("LogoStrip: odkaz s javascript: se zahodí, obrázek zůstane", () => {
    const html = renderToString(h(LogoStrip, { items: [{ src: "https://a.cz/l.svg", alt: "L", href: "javascript:x" }] }));
    expect(html).toContain("l.svg");
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain("<a ");
  });
  it("Calendar s označenými dny: tečka a popisek", () => {
    const d = new Date(2026, 11, 24);
    const html = renderToString(h(Calendar, { selected: d, marks: [{ date: d, label: "Štědrý den" }] }));
    expect(html).toContain("is-marked");
    expect(html).toContain("Štědrý den");
  });
});
