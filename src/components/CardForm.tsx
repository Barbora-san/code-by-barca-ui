import { useState, type FormEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Alert } from "./Alert";
import { Button } from "./Button";
import { Card } from "./Card";
import { Input } from "./Field";

export interface CardValues {
  number: string;
  name: string;
  /** Platnost ve tvaru `MM/RR`. */
  expiry: string;
  cvc: string;
}

export type CardField = keyof CardValues;

export interface CardFormProps {
  /** Předvyplněné hodnoty (například testovací karta v ukázce). */
  defaultValues?: Partial<CardValues>;
  /** Pole, která uživatel nemůže měnit (zamčená). Hodnota se přesto odešle. */
  lockedFields?: CardField[];
  /** Zavolá se s hodnotami po úspěšné kontrole. Vyhozená chyba se zobrazí ve formuláři. Číslo karty zůstává jen v paměti formuláře. */
  onSubmit: (values: CardValues) => void | Promise<void>;
  /** Kontrolovat číslo karty Luhnovým algoritmem (výchozí ano; testovací karty ho splňují). */
  validateLuhn?: boolean;
  /** Skrýt pole „jméno na kartě“. */
  hideName?: boolean;
  /** Ukázka bez skutečných plateb: zobrazí upozornění, že se nic nestrhává. Výchozí `true`. */
  demo?: boolean;
  /** Vlastní text upozornění pro demo režim. */
  demoNotice?: ReactNode;
  submitLabel?: ReactNode;
  disabled?: boolean;
  className?: string;
}

const digits = (s: string) => s.replace(/\D/g, "");

/** Naformátuje číslo karty po čtyřech číslicích (AMEX 4-6-5). */
export function formatCardNumber(value: string): string {
  const d = digits(value).slice(0, 19);
  if (/^3[47]/.test(d)) {
    return [d.slice(0, 4), d.slice(4, 10), d.slice(10, 15)].filter(Boolean).join(" ");
  }
  return d.replace(/(.{4})/g, "$1 ").trim();
}

/** Naformátuje platnost na `MM/RR`. */
export function formatExpiry(value: string): string {
  let d = digits(value).slice(0, 4);
  if (d.length === 1 && Number(d) > 1) d = "0" + d;
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

/** Luhnova kontrolní číslice (odhalí překlepy, nic neříká o existenci karty). */
export function luhnValid(number: string): boolean {
  const d = digits(number);
  if (d.length < 12) return false;
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return sum % 10 === 0;
}

/** Značka karty podle začátku čísla (jen pro ikonu / popisek). */
export function cardBrand(number: string): "visa" | "mastercard" | "amex" | "unknown" {
  const d = digits(number);
  if (/^4/.test(d)) return "visa";
  if (/^(5[1-5]|2[2-7])/.test(d)) return "mastercard";
  if (/^3[47]/.test(d)) return "amex";
  return "unknown";
}

const BRAND_LABEL = { visa: "Visa", mastercard: "Mastercard", amex: "American Express", unknown: "" } as const;

function expiryProblem(expiry: string): string | null {
  const m = /^(\d{2})\/(\d{2})$/.exec(expiry);
  if (!m) return "Platnost zadej ve tvaru MM/RR.";
  const month = Number(m[1]);
  if (month < 1 || month > 12) return "Měsíc platnosti musí být 01 až 12.";
  const now = new Date();
  const year = 2000 + Number(m[2]);
  if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) return "Platnost karty vypršela.";
  return null;
}

/**
 * Formulář pro zadání platební karty (číslo, jméno, platnost, CVC) s formátováním, kontrolou a možností zamknout vybraná pole.
 * Určený hlavně pro ukázkové platby: výchozí `demo` ukáže upozornění, že se nic nestrhává.
 * Skutečné karty zpracovávej přes pole poskytovatele plateb (např. Stripe Elements), nikdy přes vlastní formulář a server.
 */
export function CardForm({
  defaultValues, lockedFields = [], onSubmit, validateLuhn = true, hideName = false, demo = true, demoNotice,
  submitLabel = "Zaplatit", disabled, className,
}: CardFormProps) {
  const [values, setValues] = useState<CardValues>({
    number: formatCardNumber(defaultValues?.number ?? ""),
    name: defaultValues?.name ?? "",
    expiry: formatExpiry(defaultValues?.expiry ?? ""),
    cvc: digits(defaultValues?.cvc ?? "").slice(0, 4),
  });
  const [touched, setTouched] = useState<Partial<Record<CardField, boolean>>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const locked = (f: CardField) => lockedFields.includes(f);
  const brand = cardBrand(values.number);
  const cvcLength = brand === "amex" ? 4 : 3;

  const problems: Partial<Record<CardField, string>> = {};
  const nd = digits(values.number);
  if (nd.length < 12 || (validateLuhn && !luhnValid(nd))) problems.number = "Zkontroluj číslo karty.";
  if (!hideName && !values.name.trim()) problems.name = "Zadej jméno na kartě.";
  const ep = expiryProblem(values.expiry);
  if (ep) problems.expiry = ep;
  if (digits(values.cvc).length !== cvcLength) problems.cvc = `CVC má ${cvcLength} číslice.`;

  const show = (f: CardField) => (touched[f] ? problems[f] : undefined);
  const set = (f: CardField, v: string) => { if (!locked(f)) setValues((o) => ({ ...o, [f]: v })); };
  const blur = (f: CardField) => setTouched((o) => ({ ...o, [f]: true }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError("");
    setTouched({ number: true, name: true, expiry: true, cvc: true });
    if (Object.keys(problems).length) return;
    setBusy(true);
    try {
      await onSubmit({ ...values, number: nd });
    } catch (cause) {
      setFormError(cause instanceof Error && cause.message ? cause.message : "Platbu se nepodařilo dokončit.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card form className={cn("cbb-cardform", className)}>
      {demo && <Alert variant="info" description={demoNotice ?? "Ukázková platba: nic se nestrhává. Použij testovací kartu."} />}
      {formError && <Alert variant="error" description={formError} />}
      <form className="cbb-cardform__form" onSubmit={submit} noValidate>
        <Input
          label={<>Číslo karty{brand !== "unknown" && <span className="cbb-cardform__brand"> · {BRAND_LABEL[brand]}</span>}</>}
          value={values.number} onChange={(e) => set("number", formatCardNumber(e.target.value))} onBlur={() => blur("number")}
          inputMode="numeric" autoComplete="cc-number" placeholder="1234 5678 9012 3456" maxLength={23}
          readOnly={locked("number")} error={show("number")} disabled={disabled}
        />
        {!hideName && (
          <Input
            label="Jméno na kartě" value={values.name} onChange={(e) => set("name", e.target.value)} onBlur={() => blur("name")}
            autoComplete="cc-name" maxLength={80} readOnly={locked("name")} error={show("name")} disabled={disabled}
          />
        )}
        <div className="cbb-cardform__row">
          <Input
            label="Platnost" value={values.expiry} onChange={(e) => set("expiry", formatExpiry(e.target.value))} onBlur={() => blur("expiry")}
            inputMode="numeric" autoComplete="cc-exp" placeholder="MM/RR" maxLength={5}
            readOnly={locked("expiry")} error={show("expiry")} disabled={disabled}
          />
          <Input
            label="CVC" value={values.cvc} onChange={(e) => set("cvc", digits(e.target.value).slice(0, cvcLength))} onBlur={() => blur("cvc")}
            inputMode="numeric" autoComplete="cc-csc" placeholder={"•".repeat(cvcLength)} maxLength={cvcLength}
            readOnly={locked("cvc")} error={show("cvc")} disabled={disabled}
          />
        </div>
        <Button type="submit" fullWidth loading={busy} disabled={busy || disabled}>{submitLabel}</Button>
      </form>
    </Card>
  );
}
