import { describe, expect, it } from "vitest";
import { cardBrand, formatCardNumber, formatExpiry, luhnValid } from "../../src";

describe("CardForm pomocné funkce", () => {
  it("formátuje číslo karty", () => {
    expect(formatCardNumber("4242424242424242")).toBe("4242 4242 4242 4242");
    expect(formatCardNumber("378282246310005")).toBe("3782 822463 10005");
    expect(formatCardNumber("42a42-")).toBe("4242");
  });
  it("formátuje platnost", () => {
    expect(formatExpiry("1234")).toBe("12/34");
    expect(formatExpiry("5")).toBe("05");
    expect(formatExpiry("1")).toBe("1");
  });
  it("Luhn", () => {
    expect(luhnValid("4242 4242 4242 4242")).toBe(true);
    expect(luhnValid("4242424242424241")).toBe(false);
    expect(luhnValid("123")).toBe(false);
  });
  it("značka karty", () => {
    expect(cardBrand("4242")).toBe("visa");
    expect(cardBrand("5555")).toBe("mastercard");
    expect(cardBrand("3782")).toBe("amex");
    expect(cardBrand("9")).toBe("unknown");
  });
});
