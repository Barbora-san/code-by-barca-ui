import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AuditLogList, MediaLibrary, OutboxQueue, SessionList, VersionHistory, describeUserAgent, formatBytes, lineDiff } from "../../src";

describe("admin lib", () => {
  it("describeUserAgent", () => {
    expect(describeUserAgent("Mozilla/5.0 (Windows NT 10.0) Chrome/120 Safari/537")).toEqual({ browser: "Chrome", os: "Windows" });
    expect(describeUserAgent("Mozilla/5.0 (iPhone) Safari/604")).toEqual({ browser: "Safari", os: "iOS" });
    expect(describeUserAgent(null)).toEqual({ browser: "", os: "" });
  });
  it("lineDiff najde přidané a smazané řádky", () => {
    expect(lineDiff("a\nb\nc", "a\nc\nd")).toEqual([
      { type: "same", text: "a" }, { type: "del", text: "b" }, { type: "same", text: "c" }, { type: "add", text: "d" },
    ]);
    expect(lineDiff("", "x")).toEqual([{ type: "add", text: "x" }]);
    expect(lineDiff("a", "a").every((d) => d.type === "same")).toBe(true);
  });
  it("lineDiff u obrovských vstupů nepočítá matici", () => {
    const big = Array.from({ length: 2000 }, (_, i) => `r${i}`).join("\n");
    const out = lineDiff(big, big + "\nx", 1000);
    expect(out.some((d) => d.type === "same")).toBe(false);
  });
  it("formatBytes", () => {
    expect(formatBytes(0)).toContain("0");
    expect(formatBytes(1536).replace(/\s/g, " ")).toBe("1,5 kB");
    expect(formatBytes(-5)).toContain("0");
  });
});

describe("admin komponenty (SSR)", () => {
  it("SessionList: aktuální relace nejde odhlásit a tlačítko ‚jinde‘ je jen s dalšími", () => {
    const one = renderToString(h(SessionList, { sessions: [{ id: "a", is_current: true }], onRevoke: () => {}, onRevokeOthers: () => {} }));
    expect(one).not.toContain("Odhlásit všude jinde");
    expect(one).toContain("Toto zařízení");
    const two = renderToString(h(SessionList, { sessions: [{ id: "a", is_current: true }, { id: "b", user_agent: "Firefox/1 Linux" }], onRevoke: () => {}, onRevokeOthers: () => {} }));
    expect(two).toContain("Odhlásit všude jinde");
    expect(two).toContain("Firefox · Linux");
  });
  it("AuditLogList vykreslí obsah jako text", () => {
    const html = renderToString(h(AuditLogList, { entries: [{ id: "1", at: "2026-12-01T10:00:00Z", action: "<img src=x onerror=alert(1)>", actor: "admin", outcome: "denied" }] }));
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;img");
    expect(html).toContain("Odmítnuto");
  });
  it("VersionHistory neobsahuje HTML z verzí", () => {
    const html = renderToString(h(VersionHistory, { versions: [{ id: "1", at: "2026-12-01", text: "<script>x</script>" }] }));
    expect(html).not.toContain("<script>");
  });
  it("MediaLibrary nevykreslí nebezpečné adresy a ukáže kvótu", () => {
    const html = renderToString(h(MediaLibrary, { items: [{ id: "1", url: "javascript:alert(1)", name: "a.png", size: 1024 }], usedBytes: 950, limitBytes: 1000 }));
    expect(html).not.toContain("javascript:");
    expect(html).toContain('aria-valuenow="95"');
    expect(html).toContain("is-full");
  });
  it("OutboxQueue: tlačítko znovu jen u selhaných, chyba jako text", () => {
    const html = renderToString(h(OutboxQueue, { onRetry: () => {}, items: [
      { id: "1", to: "a@b.cz", subject: "S", status: "failed", last_error: "<b>x</b>" },
      { id: "2", to: "c@d.cz", subject: "T", status: "sent" },
    ] }));
    expect(html.match(/Zkusit znovu/g)?.length).toBe(1);
    expect(html).not.toContain("<b>x</b>");
  });
});
