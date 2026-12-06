import { test, expect } from "./fixtures";

const open = async (page: import("@playwright/test").Page, id: string) => {
  await page.goto(`/#${id}`);
  const s = page.locator(`#${id}`);
  await s.scrollIntoViewIfNeeded();
  return s;
};

test.describe("PasswordStrength", () => {
  test("průběžně ukazuje splněná pravidla a sílu", async ({ page }) => {
    const s = await open(page, "passwordstrength");
    const input = s.locator("input[type=password]").first();
    await input.fill("krátké");
    await expect(s.locator(".cbb-pwstrength__rule.is-bad").first()).toBeVisible();
    await input.fill("kůň zelený běží přes 7 lesů a 3 řeky");
    await expect(s.locator(".cbb-pwstrength__rule.is-bad")).toHaveCount(0);
    await expect(s.locator("[data-score='4']")).toBeVisible();
  });
});

test.describe("ConfirmWithPassword", () => {
  test("špatné heslo ukáže chybu a okno zůstane, správné ho zavře", async ({ page }) => {
    const s = await open(page, "confirmwithpassword");
    await s.getByRole("button", { name: /Smazat účet…/ }).click();
    const dialog = page.getByRole("dialog", { name: "Smazat účet?" });
    await dialog.locator("input[type=password]").fill("spatne");
    await dialog.getByRole("button", { name: "Smazat účet" }).click();
    await expect(dialog.locator(".cbb-alert--error")).toContainText("Heslo nesouhlasí");
    await dialog.locator("input[type=password]").fill("demo-heslo-1234");
    await dialog.getByRole("button", { name: "Smazat účet" }).click();
    await expect(dialog).toBeHidden();
    await expect(s.getByText(/Zadost o smazání/)).toBeVisible();
  });
  test("Escape okno zavře a heslo se po otevření nezachová", async ({ page }) => {
    const s = await open(page, "confirmwithpassword");
    await s.getByRole("button", { name: /Smazat účet…/ }).click();
    await page.getByRole("dialog", { name: "Smazat účet?" }).locator("input[type=password]").fill("něco");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Smazat účet?" })).toBeHidden();
    await s.getByRole("button", { name: /Smazat účet…/ }).click();
    await expect(page.getByRole("dialog", { name: "Smazat účet?" }).locator("input[type=password]")).toHaveValue("");
  });
});

test.describe("EditConflictNotice", () => {
  test("zobrazí upozornění a jde zavřít", async ({ page }) => {
    const s = await open(page, "editconflictnotice");
    await s.getByRole("button", { name: /412/ }).click();
    await expect(page.getByText(/někdo změnil/)).toBeVisible();
    await s.getByRole("button", { name: "Zavřít lištu" }).click();
    await expect(page.getByText(/někdo změnil/)).toBeHidden();
  });
});

test.describe("LoginForm", () => {
  test("přihlášení bez druhého faktoru a špatné heslo", async ({ page }) => {
    const s = await open(page, "loginform");
    await s.getByLabel(/Uživatelské jméno/).fill("demo");
    await s.locator("input[type=password]").fill("spatne-heslo");
    await s.getByRole("button", { name: "Přihlásit se" }).click();
    await expect(s.locator(".cbb-alert--error")).toContainText("Špatné jméno nebo heslo");
    await s.locator("input[type=password]").fill("heslo-123456");
    await s.getByRole("button", { name: "Přihlásit se" }).click();
    await expect(s.getByText("Přihlášeno jako demo.")).toBeVisible();
  });
  test("druhý faktor: špatný a správný kód", async ({ page }) => {
    const s = await open(page, "loginform");
    await s.getByLabel(/Uživatelské jméno/).fill("mfa");
    await s.locator("input[type=password]").fill("heslo-123456");
    await s.getByRole("button", { name: "Přihlásit se" }).click();
    const code = s.getByLabel(/ověřovací kód/);
    await code.fill("000000");
    await s.getByRole("button", { name: "Ověřit kód" }).click();
    await expect(s.locator(".cbb-alert--error")).toContainText("Nesprávný kód");
    await code.fill("123456");
    await s.getByRole("button", { name: "Ověřit kód" }).click();
    await expect(s.getByText("Přihlášeno jako mfa.")).toBeVisible();
  });
});

test.describe("ForcedPasswordChangeForm", () => {
  test("neshoda hesel zablokuje odeslání, správná změna projde", async ({ page }) => {
    const s = await open(page, "forcedpasswordchangeform");
    const [cur, nw, conf] = [0, 1, 2].map((i) => s.locator("input[type=password]").nth(i));
    await cur.fill("stare-heslo-1234");
    await nw.fill("kůň zelený běží přes 7 lesů");
    await conf.fill("jine");
    await s.getByRole("button", { name: "Změnit heslo" }).click();
    await expect(s.locator(".cbb-alert--error")).toBeVisible();
    await conf.fill("kůň zelený běží přes 7 lesů");
    await s.getByRole("button", { name: "Změnit heslo" }).click();
    await expect(s.getByText(/Heslo je změněno/)).toBeVisible();
  });
});

test.describe("PasswordRecoveryForm", () => {
  test("žádost o odkaz zobrazí vždy stejnou odpověď", async ({ page }) => {
    const s = await open(page, "passwordrecoveryform");
    await s.getByLabel(/Uživatelské jméno/).fill("kdokoli@example.com");
    await s.getByRole("button", { name: "Odeslat instrukce" }).click();
    await expect(s.locator(".cbb-alert").first()).toBeVisible();
  });
});

test.describe("CardForm", () => {
  test("zamčená pole nejdou měnit, jméno ano, platba projde", async ({ page }) => {
    const s = await open(page, "cardform");
    await expect(s.getByLabel(/Číslo karty/)).toHaveAttribute("readonly", "");
    await s.getByLabel(/Číslo karty/).click();
    await page.keyboard.type("1");
    await expect(s.getByLabel(/Číslo karty/)).toHaveValue("4242 4242 4242 4242");
    await s.getByLabel("Jméno na kartě").fill("");
    await s.getByRole("button", { name: /Zaplatit/ }).click();
    await expect(s.getByText("Zadej jméno na kartě.")).toBeVisible();
    await s.getByLabel("Jméno na kartě").fill("Jana Nováková");
    await s.getByRole("button", { name: /Zaplatit/ }).click();
    await expect(s.getByText(/Ukázková platba přijata \(karta •••• 4242\)/)).toBeVisible();
  });
});

test.describe("Portfolio komponenty", () => {
  test("LanguageToggle přepne jazyk a LocalizedInput drží překlady zvlášť", async ({ page }) => {
    const s = await open(page, "languagetoggle");
    await s.getByLabel(/Nadpis \(cs\)/).fill("Ahoj");
    await s.getByRole("button", { name: /Přepnout jazyk/ }).click();
    await expect(s.getByLabel(/Nadpis \(en\)/)).toHaveValue("");
    await expect(s.getByText(/Nepřeloženo/).first()).toBeVisible();
    await s.getByLabel(/Nadpis \(en\)/).fill("Hello");
    await expect(s.locator("pre", { hasText: '"title"' })).toContainText('"en": "Hello"');
    await expect(s.locator("pre", { hasText: '"title"' })).toContainText('"cs": "Ahoj"');
  });
  test("NewsletterForm vyžaduje souhlas, chyba serveru se ukáže, úspěch skryje formulář", async ({ page }) => {
    const s = await open(page, "newsletterform");
    await s.getByLabel(/e-mail/i).first().fill("chyba@example.com");
    await s.getByRole("button", { name: "Přihlásit se" }).click();
    await expect(s.locator(".cbb-alert--error")).toContainText("Pro přihlášení zaškrtni souhlas");
    await s.getByRole("checkbox").check();
    await s.getByRole("button", { name: "Přihlásit se" }).click();
    await expect(s.locator(".cbb-alert--error")).toContainText("server odmítl");
    await s.getByLabel(/e-mail/i).first().fill("ok@example.com");
    await s.getByRole("button", { name: "Přihlásit se" }).click();
    await expect(s.getByText(/Poslali jsme ti e-mail/)).toBeVisible();
  });
  test("SkipLink je vidět až po fokusu", async ({ page }) => {
    const s = await open(page, "skiplink");
    const link = s.getByRole("link", { name: "Přeskočit na obsah" });
    await link.focus();
    await expect(link).toBeInViewport();
  });
});
