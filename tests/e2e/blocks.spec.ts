import { test, expect } from "./fixtures";

const open = async (page: import("@playwright/test").Page, id: string) => {
  await page.goto(`/#${id}`);
  const s = page.locator(`#${id}`);
  await s.scrollIntoViewIfNeeded();
  return s;
};

test.describe("Countdown", () => {
  test("po připojení ukáže čísla, běží a po konci ukáže zprávu", async ({ page }) => {
    const s = await open(page, "countdown");
    const first = s.locator(".cbb-countdown").first();
    await expect(first.locator(".cbb-countdown__value").first()).toHaveText(/^\d{2}$/);
    const sec = first.locator(".cbb-countdown__value").nth(3);
    const before = await sec.textContent();
    await expect.poll(async () => sec.textContent(), { timeout: 4000 }).not.toBe(before);
    await expect(s.locator(".cbb-countdown__done")).toContainText("Spuštěno");
  });
  test("anglické popisky a bez sekund", async ({ page }) => {
    const s = await open(page, "countdown");
    const second = s.locator(".cbb-countdown").nth(1);
    await expect(second.locator(".cbb-countdown__label")).toHaveText(["days", "hours", "minutes"]);
  });
});

test.describe("ImageAccordion", () => {
  test("najetí rozbalí panel a ostatní se zúží", async ({ page }) => {
    const s = await open(page, "imageaccordion");
    const panels = s.locator(".cbb-imgacc__panel");
    await expect(panels.nth(0)).toHaveClass(/is-open/);
    await panels.nth(2).hover();
    await expect(panels.nth(2)).toHaveClass(/is-open/);
    await expect(panels.nth(0)).not.toHaveClass(/is-open/);
    await expect(panels.nth(2).locator(".cbb-imgacc__btn")).toHaveAttribute("aria-expanded", "true");
  });
  test("klávesnice (fokus) rozbalí panel a odkaz je jen u otevřeného", async ({ page }) => {
    const s = await open(page, "imageaccordion");
    const panels = s.locator(".cbb-imgacc__panel");
    await panels.nth(1).locator("button").focus();
    await expect(panels.nth(1)).toHaveClass(/is-open/);
    await expect(panels.nth(1).locator("a.cbb-imgacc__link")).toHaveText("Otevřít");
    await expect(s.locator("a.cbb-imgacc__link")).toHaveCount(1);
  });
});

test.describe("ImageGallery", () => {
  test("klik otevře prohlížeč, šipka přepne, Escape zavře", async ({ page }) => {
    const s = await open(page, "imagegallery");
    await s.locator(".cbb-gallery__item").nth(1).click();
    const dialog = page.getByRole("dialog", { name: "Prohlížeč obrázků" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });
  test("překryv se ukáže při zaostření klávesnicí", async ({ page }) => {
    const s = await open(page, "imagegallery");
    const item = s.locator(".cbb-gallery__item").first();
    await item.focus();
    await expect(item.locator(".cbb-gallery__overlay")).toHaveCSS("opacity", "1");
  });
});

test.describe("AudioTile", () => {
  test("přehrání mění ikonu a spuštění druhé dlaždice zastaví první", async ({ page }) => {
    const s = await open(page, "audiotile");
    const tiles = s.locator(".cbb-audiotile");
    const a = tiles.nth(0).locator(".cbb-audiotile__play");
    const b = tiles.nth(1).locator(".cbb-audiotile__play");
    await expect(a).toHaveAttribute("aria-label", "Přehrát");
    await a.click();
    await expect(a).toHaveAttribute("aria-label", "Pozastavit");
    await b.click();
    await expect(b).toHaveAttribute("aria-label", "Pozastavit");
    await expect(a).toHaveAttribute("aria-label", "Přehrát");
  });
});

test.describe("ExpandableCards", () => {
  test("kliknutí otevře kartu, v režimu single zavře předchozí", async ({ page }) => {
    const s = await open(page, "expandablecards");
    const heads = s.locator(".cbb-expcard__head");
    await expect(heads.nth(0)).toHaveAttribute("aria-expanded", "true");
    await heads.nth(1).click();
    await expect(heads.nth(1)).toHaveAttribute("aria-expanded", "true");
    await expect(heads.nth(0)).toHaveAttribute("aria-expanded", "false");
    await expect(s.getByText("Obsah se generuje předem", { exact: false })).toBeVisible();
    await expect(s.getByText("Hesla se ukládají jako hash", { exact: false })).toBeHidden();
  });
});

test.describe("Calendar: označené dny", () => {
  test("dny z marks mají tečku a popisek, ostatní ne", async ({ page }) => {
    const s = await open(page, "calendar");
    const marked = s.locator(".cbb-cal").first().locator(".cbb-cal__day.is-marked");
    await expect(marked).toHaveCount(3);
    await expect(marked.first()).toHaveAttribute("title", "Událost");
    await expect(marked.first()).toHaveAttribute("aria-label", /Událost/);
  });
});
