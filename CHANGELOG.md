# Changelog

Formát vychází z [Keep a Changelog](https://keepachangelog.com/cs/1.1.0/), verzování podle [SemVer](https://semver.org/lang/cs/).

## [Nevydáno]

### Přidáno
- **Administrace:** `SessionList` (odhlásit jinde), `AuditLogList`, `VersionHistory` (řádkové porovnání), `MediaLibrary` (kvóta, potvrzení mazání), `OutboxQueue` a pomocné funkce `lineDiff`, `describeUserAgent`, `formatBytes`, `formatDateTime`. Vše vykresluje data jako text.
- **E-shop:** `PriceTag`, `StockBadge`, `VariantPicker`, `CartLine`, `CartSummary`, `ShippingOptions`, `PromoCodeInput`, `OrderTimeline`, skládací `ProductCard` a `lib/money` (`formatMoney`, `cartTotals`, `discountPercent`; ceny v nejmenších jednotkách jako celá čísla). Komponenty nesbírají údaje o platební kartě; konečnou cenu musí počítat server.
- **Verze 2 pro bohatý text a textové bloky** (původní komponenty beze změny): `MarkdownViewV2` a `MarkdownEditorV2` (navíc `[size=…]`, `[color=#hex]`, `==zvýraznění==`; velikosti jsou pevné plynulé stupně, barva jen #rgb/#rrggbb, vše ostatní se escapuje), `richTextToHtml`, `Callout` (proužek + ikona, předvolby), `IconSlot` (vestavěná ikona / emoji / obrázek), `InfoRowsV2` a `TextCards` (rozložení grid, two_one, one_two, three_one, featured). Přeneseno z editoru Portfolia.
- **Bloky pro prezentaci:** `Countdown` (+ `useCountdown`, `splitRemaining`, `COUNTDOWN_LABELS_EN`), `ImageAccordion`, `ImageGallery` (mřížka s překryvem a `Lightboxem`), `AudioTile` (čtvercová i podélná dlaždice, spuštění jedné pozastaví ostatní), `ExpandableCards` a `LogoStrip`. Bez závislostí, bez napevno daných barev (vše z `--cbb-accent` a motivu), s popisky pro čtečky a ohledem na omezený pohyb.
- **`Calendar` má `marks`:** označené dny (tečka pod číslem, popisek jako tooltip i `aria-label`), použitelné pro události a termíny.
- **Bezpečné adresy:** nové `safeHref`, `safeSrc` a `cssUrl`. Nové komponenty zahazují `javascript:`, `data:text/html` a podobné adresy a do CSS `url()` zapisují adresu s escapováním.
- **Přihlášení a bezpečnost:** `LoginForm` (heslo a druhý faktor: passkey, kód z aplikace, záložní kód), `ForcedPasswordChangeForm`, `PasswordRecoveryForm`, `PasswordStrength` (+ čisté funkce `passwordStrength`, `createPasswordRules`), `ConfirmWithPassword` (okno „zadej znovu heslo“ pro citlivé akce) a `EditConflictNotice` (lišta při konfliktu verzí 412 / 428). Formuláře nesíťují, neukládají tokeny ani nepřesměrovávají: vše řeší aplikace přes callbacky. Pravidla hesla (12–128 znaků, bez mezer na okrajích) odpovídají backendové utilitě `passwords`; rozhoduje vždy server.
- **`CardForm`** (+ `formatCardNumber`, `formatExpiry`, `luhnValid`, `cardBrand`): formulář platební karty s formátováním, kontrolou a zamykáním vybraných polí (`lockedFields`) a předvyplněním; určený pro ukázkové platby.
- **Z Portfolia:** `SkipLink`, `LanguageToggle`, `LocalizedInput` / `LocalizedTextarea` (pole s překlady `{cs, en}`) a `NewsletterForm` (double opt-in, souhlas, honeypot, stav „server se probouzí“). Všechny bez závislosti na kontextech aplikace; jazyk, odeslání i texty se předávají přes props.
- Demo sekce „Přihlášení a bezpečnost“, jednotkové testy (`passwordStrength`, vykreslení na serveru) a e2e testy (`auth.spec.ts`).
- Záměrně chybí `TotpQr` (QR kód pro nastavení aplikace s kódy): vyžaduje generátor QR, což by porušilo „žádné závislosti“.

### Opraveno
- **Přebarvení akcentu:** průsvitné odstíny žluté byly v `styles.css` napevno (například okraj tlačítka `outline`, záře, fokus, rozsahy v kalendáři), takže po změně `--cbb-accent` zůstávaly nažloutlé. Nově se všechny odvozují z `--cbb-accent` (`color-mix`). Výchozí vzhled se prakticky nemění (porovnáno po pixelech: liší se jen několik jednopixelových linek o odstín). Vyžaduje prohlížeč s podporou `color-mix` (Chrome 111, Safari 16.2, Firefox 113; knihovna už `:has` používala).

## [1.0.0] – 2026-10-11

První veřejná verze. Obsah knihovny:

### Přidáno
- **Základ:** tlačítka, štítky, formulářová pole, výběry, přepínače, karty, tabulky, navigace, překryvy, toasty, cookie lišta, kalendář a výběry data a času (DatePicker, DateTimePicker, DateRangePicker).
- **Efekty a interaktivní prvky:** FlipCard, TiltCard (celá karta i jednotlivé vrstvy), BeforeAfter, Folder (varianty `stack` a `spread`), Wallet3D, FloatingInput, Marquee, AudioVisualizer.
- **Data:** DataTable, TodoList, filtry (`useFilter`, FilterPills, FilterDropdown), grafy (AreaChart, LineChart, BarChart, RadarChart) s tabulkou pro čtečky obrazovky.
- **Platby:** PaymentSummary, PromoQRCard.
- **Základy 2:** Spinner (ring, dots, bars, pulse, custom), NumberInput, PasswordInput, Rating, MultiSelect.
- **Motiv:** světlý, tmavý a systémový režim (`ThemeToggle`, `useTheme`, `getThemeInitScript`), ovládání přes `data-theme` nebo třídu `cbb-light`.
- **Ovládání:** CommandPalette (Ctrl/⌘ + K), `useHotkey`.
- **Editory:** MarkdownEditor, MarkdownView (bezpečné vykreslení) a `markdownToHtml`, TableEditor (vkládání z Excelu).
- **Hudba:** MusicPlayer (mini lišta, fullscreen, fronta), MiniPlayer, FullscreenPlayer, PlayerQueue, MusicPlayerProvider a `useMusicPlayer`: náhodné pořadí, opakování (vypnuto, vše, jedna), přeřazování fronty, uložená hlasitost, ovládání v systému. Bez serveru; vlastní data se napojují přes callbacky.
- **Hooky:** `useDebounce`, `useMediaQuery`, `useLocalStorage`, `useCopyToClipboard`, `useDisclosure`, `useFocusTrap` (použitý v Dialog, Sheet, AlertDialog).
- Demo a dokumentace s živými ukázkami, kódem a tabulkami parametrů generovanými z typů.
- Testy: jednotkové (Vitest, vykreslení na serveru, kontrola balíčku) a e2e (Playwright). Popis v [docs/TESTING.md](docs/TESTING.md).
