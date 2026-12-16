import { test, expect } from "./fixtures";

test("SessionList: odhlášení jedné relace a všech ostatních", async ({ page }) => {
  await page.goto("/#sessionlist");
  const s = page.locator("#sessionlist");
  await s.scrollIntoViewIfNeeded();
  await expect(s.locator(".cbb-sessions__item")).toHaveCount(3);
  await s.getByRole("button", { name: "Odhlásit", exact: true }).first().click();
  await expect(s.locator(".cbb-sessions__item")).toHaveCount(2);
  await s.getByRole("button", { name: "Odhlásit všude jinde" }).click();
  await expect(s.locator(".cbb-sessions__item")).toHaveCount(1);
  await expect(s.getByRole("button", { name: "Odhlásit všude jinde" })).toHaveCount(0);
});

test("AuditLogList: hledání a filtr výsledku", async ({ page }) => {
  await page.goto("/#auditloglist");
  const s = page.locator("#auditloglist");
  await s.scrollIntoViewIfNeeded();
  await expect(s.locator(".cbb-audit tbody tr")).toHaveCount(4);
  await s.getByPlaceholder("Hledat v záznamech").fill("záloha");
  await expect(s.locator(".cbb-audit tbody tr")).toHaveCount(1);
  await s.getByPlaceholder("Hledat v záznamech").fill("");
  await s.getByLabel("Výsledek").selectOption("denied");
  await expect(s.locator(".cbb-audit tbody tr")).toHaveCount(1);
});

test("VersionHistory: porovnání ukáže přidané řádky", async ({ page }) => {
  await page.goto("/#versionhistory");
  const s = page.locator("#versionhistory");
  await s.scrollIntoViewIfNeeded();
  await s.locator(".cbb-versions__item").nth(2).click();
  await expect(s.locator(".cbb-versions__line.is-add").first()).toBeVisible();
  await expect(s.getByRole("button", { name: "Obnovit tuto verzi" })).toBeVisible();
});

test("MediaLibrary: výběr a mazání s potvrzením", async ({ page }) => {
  await page.goto("/#medialibrary");
  const s = page.locator("#medialibrary");
  await s.scrollIntoViewIfNeeded();
  await s.getByRole("button", { name: /Vybrat: logo.png/ }).click();
  await expect(s.locator(".cbb-media__item.is-selected")).toHaveCount(1);
  await s.getByRole("button", { name: "Smazat" }).first().click();
  await s.getByRole("button", { name: "Opravdu smazat?" }).click();
  await expect(s.locator(".cbb-media__item")).toHaveCount(3);
});

test("OutboxQueue: zkusit znovu změní stav na čekající", async ({ page }) => {
  await page.goto("/#outboxqueue");
  const s = page.locator("#outboxqueue");
  await s.scrollIntoViewIfNeeded();
  await s.getByRole("button", { name: "Zkusit znovu" }).click();
  await expect(s.getByRole("button", { name: "Zkusit znovu" })).toHaveCount(0);
});
