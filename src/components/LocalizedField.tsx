import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { Input, Textarea } from "./Field";

/** Hodnota pole s překlady: `{ cs: "…", en: "…" }`. */
export type LocalizedValue = Record<string, string>;

interface Common {
  /** Překlady podle jazyka. */
  value?: LocalizedValue | null;
  /** Dostane celý objekt s upraveným aktuálním jazykem. */
  onChange: (value: LocalizedValue) => void;
  /** Jazyk, který se právě edituje. */
  lang: string;
  /** Výchozí jazyk (zobrazí se návštěvníkovi, když chybí překlad). */
  defaultLang: string;
  label?: string;
  hint?: string;
  missingText?: string;
}

function info(value: LocalizedValue | null | undefined, lang: string, defaultLang: string, missingText?: string) {
  const safe = value ?? {};
  const text = safe[lang] ?? "";
  const missing = lang !== defaultLang && !text && !!safe[defaultLang];
  return { safe, text, hint: missing ? (missingText ?? "Nepřeloženo: návštěvníkům se zatím zobrazí výchozí jazyk.") : undefined };
}

export type LocalizedInputProps = Common & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "lang">;
export type LocalizedTextareaProps = Common & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange" | "lang">;

/** Pole pro text, který jde přeložit: edituje vždy jen jazyk `lang`, ostatní překlady zůstanou beze změny. */
export function LocalizedInput({ value, onChange, lang, defaultLang, label, hint, missingText, ...rest }: LocalizedInputProps) {
  const i = info(value, lang, defaultLang, missingText);
  return <Input {...rest} label={label} hint={i.hint ?? hint} value={i.text} onChange={(e) => onChange({ ...i.safe, [lang]: e.target.value })} />;
}

/** Víceřádková varianta `LocalizedInput`. */
export function LocalizedTextarea({ value, onChange, lang, defaultLang, label, hint, missingText, ...rest }: LocalizedTextareaProps) {
  const i = info(value, lang, defaultLang, missingText);
  return <Textarea {...rest} label={label} hint={i.hint ?? hint} value={i.text} onChange={(e) => onChange({ ...i.safe, [lang]: e.target.value })} />;
}
