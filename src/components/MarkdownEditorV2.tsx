import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { useControllable } from "../lib/floating";
import { Field } from "./Field";
import { ImageIcon, LinkIcon } from "./Icons";
import { MarkdownViewV2 } from "./MarkdownViewV2";
import { RICH_COLORS, RICH_SIZES, isSafeColor } from "../lib/richtext";

/** Nástroje v liště editoru. */
export type MarkdownToolV2 =
  | "h1" | "h2" | "bold" | "italic" | "mark" | "size" | "color" | "sup" | "sub" | "code" | "link" | "image" | "ul" | "ol" | "quote";

export interface MarkdownEditorV2Labels {
  /** Popisek karty s psaním. */
  write: string;
  /** Popisek karty s náhledem. */
  preview: string;
  /** Text v náhledu, když je pole prázdné. */
  empty: string;
  /** Popisek lišty nástrojů (čtečky obrazovky). */
  toolbar: string;
  /** Popisek tlačítka nadpisu. */
  h1: string; h2: string; bold: string; italic: string; mark: string; size: string; color: string; sup: string; sub: string;
  /** Popisek tlačítka bez barvy / bez velikosti v nabídce. */
  reset: string;
  /** Popisek tlačítka kódu. */
  code: string; link: string; image: string; ul: string; ol: string; quote: string;
  /** Výchozí text vložený místo prázdného výběru. */
  placeholders: { bold: string; italic: string; mark: string; size: string; color: string; sup: string; sub: string; code: string; link: string; image: string; item: string; heading: string; quote: string };
}

const CS: MarkdownEditorV2Labels = {
  write: "Psát", preview: "Náhled", empty: "Náhled se zobrazí tady…", toolbar: "Formátování",
  h1: "Nadpis 1", h2: "Nadpis 2", bold: "Tučné (Ctrl+B)", italic: "Kurzíva (Ctrl+I)", mark: "Zvýraznění", size: "Velikost písma", color: "Barva textu", reset: "Původní", sup: "Horní index", sub: "Dolní index",
  code: "Kód", link: "Odkaz (Ctrl+K)", image: "Obrázek", ul: "Odrážky", ol: "Číslovaný seznam", quote: "Citace",
  placeholders: { bold: "tučný text", italic: "kurzíva", mark: "zvýrazněno", size: "text", color: "text", sup: "horní", sub: "dolní", code: "kód", link: "text odkazu", image: "popis obrázku", item: "položka", heading: "Nadpis", quote: "citace" },
};

export interface MarkdownEditorV2Props {
  /** Řízená hodnota (Markdown text). */
  value?: string;
  /** Počáteční hodnota (neřízené použití). */
  defaultValue?: string;
  /** Zavolá se při změně, dostane novou hodnotu. */
  onChange?: (value: string) => void;
  /** Popisek / text. */
  label?: ReactNode;
  /** Nápověda pod polem. */
  hint?: ReactNode;
  /** Chybová hláška – zvýrazní pole červeně a připojí text pod něj. */
  error?: ReactNode;
  /** Text zobrazený v prázdném poli. */
  placeholder?: string;
  /** Počet viditelných řádků. */
  rows?: number;
  /** Které nástroje se v liště zobrazí a v jakém pořadí. Výchozí jsou všechny. */
  tools?: MarkdownToolV2[];
  /** Paleta barev v nabídce (jen tvar #rgb / #rrggbb, ostatní se přeskočí). */
  colors?: readonly { label: string; value: string }[];
  /** Velikost písma v editoru i náhledu. */
  size?: "small" | "normal" | "lead";
  /** Se kterým panelem editor začíná. */
  defaultView?: "write" | "preview";
  /** Přepsání textů (čeština je výchozí). Stačí zadat jen to, co měníš. */
  labels?: Partial<Omit<MarkdownEditorV2Labels, "placeholders">> & { placeholders?: Partial<MarkdownEditorV2Labels["placeholders"]> };
  /** Zakáže prvek (nejde ho použít, je ztlumený). */
  disabled?: boolean;
  /** Jméno pole pro odeslání formuláře. */
  name?: string;
  /** Atribut `id` prvku (pro propojení s `<label htmlFor>`). */
  id?: string;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

const ALL_TOOLS: MarkdownToolV2[] = ["h1", "h2", "bold", "italic", "mark", "size", "color", "sup", "sub", "code", "link", "image", "ul", "ol", "quote"];

/** Pozice výběru, kterou nastavíme po vykreslení. */
type Sel = [number, number];

/**
 * Verze 2 komponenty `MarkdownEditor`: navíc zvýraznění, velikost a barva písma. Markdown editor s lištou nástrojů, klávesovými zkratkami (Ctrl/⌘ + B, I, K), pokračováním seznamů
 * na Enter a přepínačem Psát / Náhled. Náhled používá bezpečné vykreslení `MarkdownViewV2`.
 */
export function MarkdownEditorV2({
  value, defaultValue = "", onChange, label, hint, error, placeholder, rows = 10, tools = ALL_TOOLS,
  colors = RICH_COLORS, size = "normal", defaultView = "write", labels, disabled, name, id, className,
}: MarkdownEditorV2Props) {
  const auto = useId();
  const areaId = id ?? auto;
  const [text, setText] = useControllable<string>(value, defaultValue, onChange);
  const [view, setView] = useState<"write" | "preview">(defaultView);
  const [menu, setMenu] = useState<"size" | "color" | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const pending = useRef<Sel | null>(null);
  const L: MarkdownEditorV2Labels = { ...CS, ...labels, placeholders: { ...CS.placeholders, ...labels?.placeholders } };

  useLayoutEffect(() => {
    if (pending.current && area.current) {
      area.current.focus();
      area.current.setSelectionRange(...pending.current);
      pending.current = null;
    }
  });

  const commit = (next: string, sel: Sel) => {
    pending.current = sel;
    setText(next);
  };

  const wrap = (before: string, after: string, placeholderText: string) => {
    const el = area.current;
    if (!el) return;
    const { selectionStart: a, selectionEnd: b } = el;
    // Už obalený výběr → odeber značky (přepínání).
    if (a >= before.length && text.slice(a - before.length, a) === before && text.slice(b, b + after.length) === after) {
      commit(text.slice(0, a - before.length) + text.slice(a, b) + text.slice(b + after.length), [a - before.length, b - before.length]);
      return;
    }
    const picked = text.slice(a, b) || placeholderText;
    commit(text.slice(0, a) + before + picked + after + text.slice(b), [a + before.length, a + before.length + picked.length]);
  };

  const prefixLines = (kind: "h1" | "h2" | "ul" | "ol" | "quote", fallback: string) => {
    const el = area.current;
    if (!el) return;
    const { selectionStart: a, selectionEnd: b } = el;
    const from = text.lastIndexOf("\n", a - 1) + 1;
    const nl = text.indexOf("\n", b);
    const to = nl === -1 ? text.length : nl;
    const block = text.slice(from, to) || fallback;
    const rx = { h1: /^# /, h2: /^## /, ul: /^- /, ol: /^\d+\. /, quote: /^> / }[kind];
    const lines = block.split("\n");
    const allHave = lines.every((l) => rx.test(l));
    const next = lines
      .map((l, i) => {
        const bare = l.replace(/^(#{1,3} |- |\d+\. |> )/, "");
        if (allHave) return bare;
        return (kind === "h1" ? "# " : kind === "h2" ? "## " : kind === "ul" ? "- " : kind === "ol" ? `${i + 1}. ` : "> ") + bare;
      })
      .join("\n");
    commit(text.slice(0, from) + next + text.slice(to), [from, from + next.length]);
  };

  /** Obalí výběr značkou [name=value]…[/name]; existující značku stejného druhu nejdřív odstraní. */
  const tag = (name: "size" | "color", value: string | null, placeholderText: string) => {
    const el = area.current;
    if (!el) return;
    const { selectionStart: a, selectionEnd: b } = el;
    const picked = (text.slice(a, b) || placeholderText).replace(new RegExp(`\\[\\/?${name}(?:=[^\\]]*)?\\]`, "g"), "");
    const open = value ? `[${name}=${value}]` : "";
    const close = value ? `[/${name}]` : "";
    commit(text.slice(0, a) + open + picked + close + text.slice(b), [a + open.length, a + open.length + picked.length]);
    setMenu(null);
  };

  const link = (image: boolean) => {
    const el = area.current;
    if (!el) return;
    const { selectionStart: a, selectionEnd: b } = el;
    const picked = text.slice(a, b) || (image ? L.placeholders.image : L.placeholders.link);
    const head = (image ? "![" : "[") + picked + "](";
    const url = "https://";
    commit(text.slice(0, a) + head + url + ")" + text.slice(b), [a + head.length, a + head.length + url.length]);
  };

  const run = (tool: MarkdownToolV2) => {
    const p = L.placeholders;
    switch (tool) {
      case "bold": return wrap("**", "**", p.bold);
      case "italic": return wrap("*", "*", p.italic);
      case "mark": return wrap("==", "==", p.mark);
      case "size": return setMenu((m) => (m === "size" ? null : "size"));
      case "color": return setMenu((m) => (m === "color" ? null : "color"));
      case "sup": return wrap("^", "^", p.sup);
      case "sub": return wrap("~", "~", p.sub);
      case "code": return wrap("`", "`", p.code);
      case "link": return link(false);
      case "image": return link(true);
      case "h1": case "h2": return prefixLines(tool, p.heading);
      case "ul": case "ol": return prefixLines(tool, p.item);
      case "quote": return prefixLines("quote", p.quote);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const mod = e.ctrlKey || e.metaKey;
    const k = e.key.toLowerCase();
    if (mod && !e.shiftKey && !e.altKey && (k === "b" || k === "i" || k === "k")) {
      e.preventDefault();
      run(k === "b" ? "bold" : k === "i" ? "italic" : "link");
      return;
    }
    // Enter v seznamu: pokračuj další odrážkou; prázdná odrážka seznam ukončí.
    if (e.key === "Enter" && !e.shiftKey && !mod && !e.altKey) {
      const el = e.currentTarget;
      if (el.selectionStart !== el.selectionEnd) return;
      const pos = el.selectionStart;
      const start = text.lastIndexOf("\n", pos - 1) + 1;
      const lineBefore = text.slice(start, pos);
      const m = lineBefore.match(/^(\s*)(-|\d+\.) (.*)$/);
      if (!m) return;
      e.preventDefault();
      if (!m[3]) {
        commit(text.slice(0, start) + text.slice(pos), [start, start]);
        return;
      }
      const marker = m[2] === "-" ? "-" : `${parseInt(m[2], 10) + 1}.`;
      const ins = `\n${m[1]}${marker} `;
      commit(text.slice(0, pos) + ins + text.slice(pos), [pos + ins.length, pos + ins.length]);
    }
  };

  const toolBtn: Record<MarkdownToolV2, ReactNode> = {
    h1: "H1", h2: "H2", bold: <b>B</b>, italic: <i>I</i>, mark: <mark className="cbb-rt-mark">A</mark>, size: "Aa", color: <span className="cbb-md-editor__colordot" aria-hidden="true" />,
    sup: <>x<sup>2</sup></>, sub: <>x<sub>2</sub></>, code: <code>{"</>"}</code>,
    link: <LinkIcon size={15} />, image: <ImageIcon size={15} />, ul: "•", ol: "1.", quote: "”",
  };
  const gaps = new Set<MarkdownToolV2>(["bold", "size", "code", "ul"]);

  return (
    <Field label={label} hint={hint} error={error} htmlFor={areaId} className={className}>
      <div className={cn("cbb-md-editor", error && "is-invalid", disabled && "is-disabled")}>
        <div className="cbb-md-editor__bar">
          <div className="cbb-md-editor__tools" role="toolbar" aria-label={L.toolbar} aria-controls={areaId}>
            {tools.map((t) => (
              <span key={t} className="cbb-md-editor__slot">
                {gaps.has(t) && tools.indexOf(t) > 0 && <i className="cbb-md-editor__sep" aria-hidden="true" />}
                <button
                  type="button"
                  className="cbb-md-editor__tool"
                  title={L[t]}
                  aria-label={L[t]}
                  disabled={disabled || view !== "write"}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => run(t)}
                >
                  {toolBtn[t]}
                </button>
              </span>
            ))}
          </div>
          <div className="cbb-md-editor__views" role="tablist">
            {(["write", "preview"] as const).map((v) => (
              <button
                key={v}
                type="button"
                role="tab"
                aria-selected={view === v}
                className={cn("cbb-md-editor__view", view === v && "is-active")}
                onClick={() => setView(v)}
              >
                {L[v]}
              </button>
            ))}
          </div>
        </div>
        {view === "write" && menu && (
          <div className="cbb-md-editor__menu" role="group" aria-label={L[menu]}>
            {menu === "size"
              ? <>
                  <button type="button" className="cbb-md-editor__opt" onMouseDown={(e) => e.preventDefault()} onClick={() => tag("size", null, L.placeholders.size)}>{L.reset}</button>
                  {RICH_SIZES.map((s) => (
                    <button key={s.key} type="button" className={cn("cbb-md-editor__opt", `cbb-rt-size-${s.key}`)} onMouseDown={(e) => e.preventDefault()} onClick={() => tag("size", s.key, L.placeholders.size)}>{s.label}</button>
                  ))}
                </>
              : <>
                  <button type="button" className="cbb-md-editor__opt" onMouseDown={(e) => e.preventDefault()} onClick={() => tag("color", null, L.placeholders.color)}>{L.reset}</button>
                  {colors.filter((c) => isSafeColor(c.value)).map((c) => (
                    <button key={c.value} type="button" className="cbb-md-editor__swatch" title={c.label} aria-label={c.label} style={{ background: c.value }} onMouseDown={(e) => e.preventDefault()} onClick={() => tag("color", c.value, L.placeholders.color)} />
                  ))}
                </>}
          </div>
        )}
        {view === "write" ? (
          <textarea
            ref={area}
            id={areaId}
            name={name}
            rows={rows}
            value={text}
            disabled={disabled}
            placeholder={placeholder}
            aria-invalid={error ? true : undefined}
            className={cn("cbb-md-editor__area", `cbb-md--${size}`)}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
          />
        ) : (
          <div className="cbb-md-editor__preview" style={{ minHeight: `${rows * 1.6 + 1.5}em` }}>
            <MarkdownViewV2 source={text} size={size} emptyText={L.empty} />
            {name && <input type="hidden" name={name} value={text} />}
          </div>
        )}
      </div>
    </Field>
  );
}
