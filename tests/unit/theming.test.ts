import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(join(__dirname, "../../src/styles.css"), "utf8");

describe("přebarvení akcentu", () => {
  it("žádná komponenta nemá napevno žlutou (jen definice výchozích tokenů nahoře)", () => {
    // Odstraníme definice tokenů (--cbb-accent, --cbb-accent-hover, --cbb-accent-fg); všude jinde musí být barva odvozená z var(--cbb-accent).
    const bezTokenu = css.replace(/--cbb-accent(-hover|-fg)?:\s*#[0-9a-f]{6};/gi, "");
    expect(bezTokenu).not.toMatch(/rgba?\(\s*(250,\s*204,\s*21|234,\s*179,\s*8)/);
    expect(bezTokenu).not.toMatch(/#(facc15|fde047|eab308|ca8a04|a16207)/i);
  });
  it("průsvitné odstíny akcentu se počítají z --cbb-accent", () => {
    expect(css).toMatch(/\.cbb-btn--outline\s*\{[^}]*color-mix\(in srgb, var\(--cbb-accent\) 50%, transparent\)/);
  });
});
