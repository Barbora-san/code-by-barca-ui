import { describe, expect, it } from "vitest";
import { createPasswordRules, passwordStrength } from "../../src";

describe("passwordStrength", () => {
  it("prázdné a krátké heslo je neplatné", () => {
    expect(passwordStrength("").valid).toBe(false);
    const r = passwordStrength("Abc1!");
    expect(r.valid).toBe(false);
    expect(r.failed).toContain("min");
  });
  it("mezery na okrajích a nulový znak jsou odmítnuty", () => {
    expect(passwordStrength(" dlouhe-heslo-123 ").failed).toContain("trim");
    expect(passwordStrength("dlouhe-heslo\u0000-123").failed).toContain("nul");
  });
  it("příliš dlouhé heslo je neplatné podle maxLength", () => {
    expect(passwordStrength("a1".repeat(70)).failed).toContain("max");
    expect(passwordStrength("a1".repeat(70), { maxLength: 200 }).failed).not.toContain("max");
  });
  it("délka a různorodost zvyšují skóre, běžné vzory ho omezují", () => {
    const weak = passwordStrength("aaaaaaaaaaaaaaaa");
    const mid = passwordStrength("koník-zelený-7821");
    const strong = passwordStrength("kůň zelený běží přes 7 lesů a 3 řeky");
    expect(weak.score).toBeLessThanOrEqual(1);
    expect(mid.valid).toBe(true);
    expect(strong.score).toBe(4);
    expect(strong.score).toBeGreaterThan(mid.score - 1);
  });
  it("skóre je vždy 0–4 a vlastní minimální délka se respektuje", () => {
    for (const p of ["", "a", "password1234", "x".repeat(300)]) {
      const s = passwordStrength(p).score;
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(4);
    }
    expect(passwordStrength("abcd-1234", { minLength: 8 }).valid).toBe(true);
    expect(createPasswordRules({ minLength: 20 }).find((r) => r.id === "min")?.test("a".repeat(19))).toBe(false);
  });
});
