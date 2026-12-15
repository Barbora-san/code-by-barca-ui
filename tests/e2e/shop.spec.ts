import { test, expect } from "./fixtures";

test("košík: počet kusů, doprava a slevový kód přepočítají souhrn", async ({ page }) => {
  await page.goto("/#shopcart");
  const s = page.locator("#shopcart");
  await s.scrollIntoViewIfNeeded();
  const total = s.locator(".cbb-cartsum__rows .is-total dd");
  const before = (await total.textContent())!;
  await s.getByRole("radio", { name: /Osobní odběr/ }).check({ force: true });
  await expect(total).not.toHaveText(before);
  await s.getByPlaceholder("Slevový kód").fill("JARO");
  await s.getByRole("button", { name: "Použít" }).click();
  await expect(s.getByRole("status")).toHaveText("Sleva 20 Kč");
  await expect(s.locator(".cbb-cartsum__rows .is-discount")).toBeVisible();
});

test("špatný slevový kód ukáže chybu", async ({ page }) => {
  await page.goto("/#shopcart");
  const s = page.locator("#shopcart");
  await s.getByPlaceholder("Slevový kód").fill("NIC");
  await s.getByRole("button", { name: "Použít" }).click();
  await expect(s.getByRole("status")).toHaveText("Kód neplatí");
});

test("nedostupná doprava jde jen zobrazit, ne vybrat; varianta jde přepnout", async ({ page }) => {
  await page.goto("/#shopcart");
  await expect(page.locator("#shopcart").getByRole("radio", { name: /Pošta/ })).toBeDisabled();
  await page.goto("/#variantpicker");
  const v = page.locator("#variantpicker");
  await v.getByRole("radio", { name: "Červená" }).check({ force: true });
  await expect(v.getByRole("radio", { name: "Červená" })).toBeChecked();
});

test("karta produktu a průběh objednávky se vykreslí", async ({ page }) => {
  await page.goto("/#productcard");
  const p = page.locator("#productcard");
  await expect(p.locator(".cbb-product")).toHaveCount(2);
  await expect(p.getByText("−23 %")).toBeVisible();
  await page.goto("/#ordertimeline");
  await expect(page.locator("#ordertimeline .is-current")).toHaveCount(1);
});
