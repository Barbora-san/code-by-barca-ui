import { useEffect, useState, type ReactNode } from "react";
import { cn } from "../lib/cn";

export type CountdownUnit = "days" | "hours" | "minutes" | "seconds";

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const MS: Record<CountdownUnit, number> = { days: 86_400_000, hours: 3_600_000, minutes: 60_000, seconds: 1000 };
const ORDER: CountdownUnit[] = ["days", "hours", "minutes", "seconds"];

/** České popisky jednotek (výchozí). */
export const COUNTDOWN_LABELS_CS: Record<CountdownUnit, string> = { days: "dní", hours: "hodin", minutes: "minut", seconds: "sekund" };
/** Anglické popisky jednotek. */
export const COUNTDOWN_LABELS_EN: Record<CountdownUnit, string> = { days: "days", hours: "hours", minutes: "minutes", seconds: "seconds" };

/** Převede datum / řetězec / časovou značku na milisekundy; neplatná hodnota vrátí `null`. */
export function parseCountdownTarget(target: Date | string | number | null | undefined): number | null {
  if (target === null || target === undefined || target === "") return null;
  const t = target instanceof Date ? target.getTime() : new Date(target).getTime();
  return Number.isFinite(t) ? t : null;
}

/** Rozloží zbývající čas (ms) na dny, hodiny, minuty a sekundy. Záporná hodnota se bere jako 0. */
export function splitRemaining(ms: number): CountdownParts {
  let rest = Math.max(0, Math.floor(ms));
  const out = {} as CountdownParts;
  for (const unit of ORDER) {
    out[unit] = Math.floor(rest / MS[unit]);
    rest -= out[unit] * MS[unit];
  }
  return out;
}

/**
 * Hook odpočtu. Na serveru i při prvním vykreslení vrací `remaining: null` (kvůli shodě s hydratací),
 * po připojení se každou vteřinu (nebo `tickMs`) přepočítává.
 */
export function useCountdown(target: Date | string | number | null | undefined, tickMs = 1000) {
  const t = parseCountdownTarget(target);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), Math.max(250, tickMs));
    return () => clearInterval(id);
  }, [tickMs]);
  if (t === null || now === null) return { remaining: null as number | null, done: false, valid: t !== null };
  const remaining = Math.max(0, t - now);
  return { remaining, done: remaining === 0, valid: true };
}

export interface CountdownProps {
  /** Cílové datum a čas (Date, ISO řetězec nebo časová značka). */
  target: Date | string | number;
  /** Nadpis nad dlaždicemi. */
  title?: ReactNode;
  /** Co se zobrazí po uplynutí času. Bez hodnoty se po konci nezobrazí nic. */
  completed?: ReactNode;
  /** Zobrazit sekundy (výchozí ano; bez nich se přepočítává jen po 15 s). */
  showSeconds?: boolean;
  /** Popisky jednotek (výchozí česky; `COUNTDOWN_LABELS_EN` pro angličtinu). */
  labels?: Partial<Record<CountdownUnit, string>>;
  /** Zavolá se jednou, když čas vyprší. */
  onComplete?: () => void;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/** Odpočet do data: dlaždice se dny, hodinami, minutami a sekundami. Barvy se řídí motivem (`--cbb-accent`). */
export function Countdown({ target, title, completed, showSeconds = true, labels, onComplete, className }: CountdownProps) {
  const { remaining, done, valid } = useCountdown(target, showSeconds ? 1000 : 15000);
  const [fired, setFired] = useState(false);
  useEffect(() => {
    if (done && !fired) {
      setFired(true);
      onComplete?.();
    }
  }, [done, fired, onComplete]);

  if (!valid) return null;
  const text = { ...COUNTDOWN_LABELS_CS, ...labels };
  if (done) {
    return completed ? (
      <div className={cn("cbb-countdown", className)}>
        {title && <div className="cbb-countdown__title">{title}</div>}
        <div className="cbb-countdown__done">{completed}</div>
      </div>
    ) : null;
  }
  const parts = remaining === null ? null : splitRemaining(remaining);
  const units = ORDER.filter((u) => showSeconds || u !== "seconds");
  const summary = parts ? units.map((u) => `${parts[u]} ${text[u]}`).join(" ") : undefined;
  return (
    <div className={cn("cbb-countdown", className)} role="timer" aria-label={typeof title === "string" ? title : undefined}>
      {title && <div className="cbb-countdown__title">{title}</div>}
      <div className="cbb-countdown__tiles" aria-hidden="true">
        {units.map((u) => (
          <div key={u} className="cbb-countdown__tile">
            <div className="cbb-countdown__value">{parts ? String(parts[u]).padStart(2, "0") : "--"}</div>
            <div className="cbb-countdown__label">{text[u]}</div>
          </div>
        ))}
      </div>
      <span className="cbb-blocks__sr">{summary}</span>
    </div>
  );
}
