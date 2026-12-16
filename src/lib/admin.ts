/** Pomocné čisté funkce pro administrační komponenty. */

/** Z řetězce User-Agent vytáhne přibližný prohlížeč a systém. Nic neověřuje, slouží jen k lidsky čitelnému popisu. */
export function describeUserAgent(ua?: string | null): { browser: string; os: string } {
  const s = (ua ?? "").slice(0, 300);
  const browser = /Edg\//.test(s) ? "Edge" : /OPR\/|Opera/.test(s) ? "Opera" : /Firefox\//.test(s) ? "Firefox"
    : /Chrome\//.test(s) ? "Chrome" : /Safari\//.test(s) ? "Safari" : "";
  const os = /Windows/.test(s) ? "Windows" : /Android/.test(s) ? "Android" : /iPhone|iPad|iOS/.test(s) ? "iOS"
    : /Mac OS X|Macintosh/.test(s) ? "macOS" : /Linux/.test(s) ? "Linux" : "";
  return { browser, os };
}

export type DiffOp = { type: "same" | "add" | "del"; text: string };

/**
 * Řádkový rozdíl dvou textů (nejdelší společná posloupnost). Pro velké vstupy (součin řádků > `maxCells`)
 * se místo výpočtu vrátí celý starý text jako smazaný a celý nový jako přidaný, aby se prohlížeč nezasekl.
 */
export function lineDiff(before: string, after: string, maxCells = 250_000): DiffOp[] {
  const a = before === "" ? [] : before.split("\n");
  const b = after === "" ? [] : after.split("\n");
  if (a.length * b.length > maxCells) return [...a.map((text) => ({ type: "del" as const, text })), ...b.map((text) => ({ type: "add" as const, text }))];
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out: DiffOp[] = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { out.push({ type: "same", text: a[i] }); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) out.push({ type: "del", text: a[i++] });
    else out.push({ type: "add", text: b[j++] });
  }
  while (i < a.length) out.push({ type: "del", text: a[i++] });
  while (j < b.length) out.push({ type: "add", text: b[j++] });
  return out;
}

/** Velikost souboru čitelně: 1,5 MB. */
export function formatBytes(bytes: number, locale = "cs-CZ"): string {
  const n = Number.isFinite(bytes) && bytes > 0 ? bytes : 0;
  const units = ["B", "kB", "MB", "GB", "TB"];
  let i = 0, v = n;
  while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: i === 0 ? 0 : 1 }).format(v)} ${units[i]}`;
}

/** Datum a čas pro výpis; neplatné datum vrátí prázdný řetězec. */
export function formatDateTime(value: string | number | Date | null | undefined, locale = "cs-CZ"): string {
  if (value === null || value === undefined || value === "") return "";
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? "" : new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(d);
}
