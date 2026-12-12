import { test, expect } from "./fixtures";

const open = async (page: import("@playwright/test").Page, id: string) => {
  await page.goto(`/#${id}`);
  const s = page.locator(`#${id}`);
  await s.scrollIntoViewIfNeeded();
  return s;
};

test("MarkdownViewV2 vykreslí velikost, barvu a zvýraznění", async ({ page }) => {
  const s = await open(page, "markdownviewv2");
  await expect(s.locator(".cbb-rt-size-xl").first()).toBeVisible();
  await expect(s.locator("mark.cbb-rt-mark").first()).toBeVisible();
  await expect(s.locator('span[style*="color:#fb923c"]').first()).toBeVisible();
});

test("MarkdownEditorV2: velikost a barva obalí výběr značkou", async ({ page }) => {
  const s = await open(page, "markdowneditorv2");
  const area = s.locator("textarea").first();
  await area.fill("ahoj");
  await area.selectText();
  await s.getByRole("button", { name: "Velikost písma" }).first().click();
  await s.getByRole("button", { name: "Velký" }).click();
  await expect(area).toHaveValue("[size=xl]ahoj[/size]");
  await area.selectText();
  await s.getByRole("button", { name: "Barva textu" }).first().click();
  await s.getByRole("button", { name: "Červená" }).click();
  await expect(area).toHaveValue("[color=#f87171][size=xl]ahoj[/size][/color]");
});

test("TextCards: rozložení featured má první kartu přes celou šířku", async ({ page }) => {
  const s = await open(page, "textcards");
  const box = s.locator(".cbb-textcards--featured");
  const first = await box.locator(".cbb-textcards__card").first().boundingBox();
  const wrap = await box.boundingBox();
  expect(first!.width).toBeGreaterThan(wrap!.width * 0.95);
});

test("Callout a InfoRowsV2 jsou vidět", async ({ page }) => {
  const c = await open(page, "callout");
  await expect(c.getByRole("note").first()).toBeVisible();
  const r = await open(page, "inforowsv2");
  await expect(r.locator(".cbb-inforows__row")).toHaveCount(3);
});
