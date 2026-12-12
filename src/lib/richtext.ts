/**
 * Bezpečný rich text V2: Markdown (viz `markdownToHtml`) + barva, velikost a zvýraznění.
 *
 * Navíc oproti Markdownu:
 *   [color=#ff8800]text[/color]   barva textu (jen #rgb / #rrggbb)
 *   [size=lg]text[/size]          velikost písma (jen pevné stupně z `RICH_SIZES`)
 *   ==text==                      zvýraznění (marker)
 *
 * Nejdřív proběhne `markdownToHtml` (vše se escapuje, adresy se kontrolují), teprve potom se
 * ze značek, které nemohou obsahovat nic nebezpečného, vyrobí `<span>` / `<mark>`. Barva se do
 * stylu dostane jen po ověření tvaru, velikost je CSS třída – žádný text od uživatele nikdy nejde do stylu.
 */
import { markdownToHtml } from "./markdown";

/** Logické stupně velikosti písma (CSS je v `styles.css`, plynule se mění podle šířky okna). */
export const RICH_SIZES = [
  { key: "xs", label: "Drobný" },
  { key: "sm", label: "Malý" },
  { key: "lg", label: "Větší" },
  { key: "xl", label: "Velký" },
  { key: "2xl", label: "Nadpisový" },
  { key: "3xl", label: "Titulkový" },
] as const;

export type RichSize = (typeof RICH_SIZES)[number]["key"];

/** Výchozí paleta pro výběr barvy v editoru. */
export const RICH_COLORS: readonly { label: string; value: string }[] = [
  { label: "Žlutá", value: "#facc15" },
  { label: "Oranžová", value: "#fb923c" },
  { label: "Červená", value: "#f87171" },
  { label: "Růžová", value: "#f472b6" },
  { label: "Fialová", value: "#a78bfa" },
  { label: "Modrá", value: "#60a5fa" },
  { label: "Zelená", value: "#4ade80" },
  { label: "Šedá", value: "#9ca3af" },
];

const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
/** Je řetězec bezpečná barva (#rgb nebo #rrggbb)? */
export const isSafeColor = (value: unknown): value is string => typeof value === "string" && HEX.test(value.trim());

const SIZE_KEYS = RICH_SIZES.map((s) => s.key).join("|");
// obsah nesmí přesáhnout hranici bloku, jinak by vznikly špatně zanořené značky
const BODY = String.raw`((?:(?!<\/?(?:p|h[1-3]|li|ul|ol|blockquote|code)\b)[\s\S])*?)`;
const COLOR_RE = new RegExp(String.raw`\[color=(#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?)\]` + BODY + String.raw`\[\/color\]`, "g");
const SIZE_RE = new RegExp(String.raw`\[size=(${SIZE_KEYS})\]` + BODY + String.raw`\[\/size\]`, "g");
const MARK_RE = new RegExp(String.raw`==(?=\S)` + BODY + String.raw`(?<=\S)==`, "g");

/** Převede rich text na bezpečné HTML. Prázdný vstup vrátí prázdný řetězec. */
export function richTextToHtml(source: string): string {
  let html = markdownToHtml(source);
  if (!html) return "";
  // opakování zvládne zanořené značky (barva uvnitř velikosti apod.)
  for (let i = 0; i < 3; i++) {
    html = html
      .replace(COLOR_RE, (_m, color: string, inner: string) => `<span style="color:${color}">${inner}</span>`)
      .replace(SIZE_RE, (_m, key: string, inner: string) => `<span class="cbb-rt-size-${key}">${inner}</span>`)
      .replace(MARK_RE, (_m, inner: string) => `<mark class="cbb-rt-mark">${inner}</mark>`);
  }
  return html;
}
