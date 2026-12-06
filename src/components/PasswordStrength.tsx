import { useId, useMemo, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { CheckCircleIcon, XCircleIcon } from "./Icons";

export interface PasswordRule {
  /** Stabilní identifikátor pravidla. */
  id: string;
  /** Text v seznamu pravidel. */
  label: ReactNode;
  /** Vrátí `true`, pokud heslo pravidlo splňuje. */
  test: (password: string) => boolean;
}

export interface PasswordStrengthOptions {
  /** Nejmenší počet znaků (výchozí 12). */
  minLength?: number;
  /** Největší počet znaků (výchozí 128). */
  maxLength?: number;
}

/** Pravidla hesla shodná s backendovou utilitou `passwords` (délka, bez mezer na okrajích, bez znaku NUL). */
export function createPasswordRules({ minLength = 12, maxLength = 128 }: PasswordStrengthOptions = {}): PasswordRule[] {
  return [
    { id: "min", label: `Alespoň ${minLength} znaků`, test: (p) => [...p].length >= minLength },
    { id: "max", label: `Nejvýše ${maxLength} znaků`, test: (p) => [...p].length <= maxLength },
    { id: "trim", label: "Nezačíná ani nekončí mezerou", test: (p) => p.trim() === p },
    { id: "nul", label: "Neobsahuje zakázaný znak", test: (p) => !p.includes("\u0000") },
  ];
}

export interface PasswordStrengthResult {
  /** `true`, pokud heslo splňuje všechna povinná pravidla. */
  valid: boolean;
  /** Odhad 0–4 (0 = prázdné / nepřijatelné, 4 = velmi dobré). Je to jen nápověda, rozhoduje server. */
  score: 0 | 1 | 2 | 3 | 4;
  /** Identifikátory nesplněných pravidel. */
  failed: string[];
}

const COMMON = /(password|heslo|qwerty|qwertz|123456|abcdef|letmein|admin|iloveyou)/i;

/**
 * Posoudí heslo: povinná pravidla (`valid`) a hrubý odhad kvality (`score`).
 * Odhad zohledňuje délku, rozmanitost znaků, opakování a běžné vzory; není to náhrada kontroly na serveru.
 */
export function passwordStrength(password: string, options: PasswordStrengthOptions = {}, rules?: PasswordRule[]): PasswordStrengthResult {
  const list = rules ?? createPasswordRules(options);
  const failed = list.filter((r) => !r.test(password)).map((r) => r.id);
  if (!password) return { valid: false, score: 0, failed };
  if (failed.length) return { valid: false, score: password.length >= 8 && failed.length === 1 ? 1 : 0, failed };
  const chars = [...password];
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) => re.test(password)).length;
  const unique = new Set(chars).size;
  let score = chars.length >= 20 ? 4 : chars.length >= 16 ? 3 : 2;
  if (kinds < 2 && chars.length < 20) score -= 1;
  if (unique <= Math.max(4, chars.length / 4) || COMMON.test(password)) score = Math.min(score, 1);
  return { valid: true, score: Math.max(1, Math.min(4, score)) as 1 | 2 | 3 | 4, failed };
}

const LABELS = ["", "Slabé", "Dostačující", "Dobré", "Velmi dobré"] as const;

export interface PasswordStrengthProps extends PasswordStrengthOptions {
  /** Posuzované heslo. */
  value: string;
  /** Vlastní pravidla místo výchozích (musí odpovídat tomu, co hlídá server). */
  rules?: PasswordRule[];
  /** Zobrazí barevný ukazatel síly (výchozí zapnuto). */
  showMeter?: boolean;
  /** Zobrazí seznam pravidel (výchozí zapnuto). */
  showRules?: boolean;
  /** Popisky stupňů 1–4. */
  labels?: readonly [string, string, string, string];
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/** Ukazatel síly hesla a kontrolní seznam pravidel; hodí se pod pole „Nové heslo“. Heslo nikam neodesílá ani neukládá. */
export function PasswordStrength({ value, minLength, maxLength, rules, showMeter = true, showRules = true, labels, className }: PasswordStrengthProps) {
  const id = useId();
  const list = useMemo(() => rules ?? createPasswordRules({ minLength, maxLength }), [rules, minLength, maxLength]);
  const result = useMemo(() => passwordStrength(value, {}, list), [value, list]);
  const text = labels ?? (LABELS.slice(1) as unknown as readonly [string, string, string, string]);
  const label = result.score ? text[result.score - 1] : "";
  return (
    <div className={cn("cbb-pwstrength", className)} data-score={result.score}>
      {showMeter && (
        <div className="cbb-pwstrength__meter">
          <div className="cbb-pwstrength__bars" aria-hidden="true">
            {[1, 2, 3, 4].map((n) => (
              <span key={n} className={cn("cbb-pwstrength__bar", result.valid && n <= result.score && "is-on")} />
            ))}
          </div>
          <span className="cbb-pwstrength__label" id={`${id}-l`} role="status" aria-live="polite">
            {value ? (result.valid ? `Síla hesla: ${label}` : "Heslo zatím nesplňuje pravidla") : ""}
          </span>
        </div>
      )}
      {showRules && (
        <ul className="cbb-pwstrength__rules" aria-label="Pravidla hesla">
          {list.map((rule) => {
            const ok = rule.test(value);
            const pending = !value;
            return (
              <li key={rule.id} className={cn("cbb-pwstrength__rule", !pending && (ok ? "is-ok" : "is-bad"))}>
                <span className="cbb-pwstrength__icon" aria-hidden="true">
                  {!pending && (ok ? <CheckCircleIcon size={14} /> : <XCircleIcon size={14} />)}
                </span>
                {rule.label}
                <span className="cbb-pwstrength__sr">{pending ? "" : ok ? " – splněno" : " – nesplněno"}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
