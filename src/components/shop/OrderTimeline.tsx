import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { CheckIcon, XIcon } from "../Icons";

export interface OrderStep {
  /** Unikátní klíč kroku. */
  key: string;
  /** Název (Přijatá, Zabalená, Odeslaná…). */
  label: ReactNode;
  /** Datum nebo doplňující text (např. čas změny). */
  meta?: ReactNode;
}

export interface OrderTimelineProps {
  /** Kroky v pořadí, v jakém objednávka probíhá. */
  steps: OrderStep[];
  /** Klíč aktuálního kroku; předchozí jsou hotové, další čekají. Neznámý klíč = nic není hotové. */
  current: string;
  /** Objednávka byla zrušena: aktuální krok se označí jako zrušený. */
  cancelled?: boolean;
  /** Text pro čtečky: hotovo / probíhá / čeká / zrušeno. */
  statusLabels?: { done?: string; current?: string; pending?: string; cancelled?: string };
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/** Průběh objednávky nebo vyřizování po krocích (vodorovně na širokém, svisle na úzkém displeji). */
export function OrderTimeline({ steps, current, cancelled, statusLabels = {}, className }: OrderTimelineProps) {
  const S = { done: "Hotovo", current: "Probíhá", pending: "Čeká", cancelled: "Zrušeno", ...statusLabels };
  const idx = steps.findIndex((s) => s.key === current);
  return (
    <ol className={cn("cbb-ordertl", className)}>
      {steps.map((s, i) => {
        const state = idx < 0 ? "pending" : i < idx ? "done" : i === idx ? (cancelled ? "cancelled" : "current") : "pending";
        return (
          <li key={s.key} className={cn("cbb-ordertl__step", `is-${state}`)} aria-current={state === "current" || state === "cancelled" ? "step" : undefined}>
            <span className="cbb-ordertl__dot" aria-hidden="true">{state === "done" ? <CheckIcon size={14} /> : state === "cancelled" ? <XIcon size={14} /> : i + 1}</span>
            <span className="cbb-ordertl__text">
              <span className="cbb-ordertl__label">{s.label}<span className="cbb-blocks__sr"> – {S[state]}</span></span>
              {s.meta && <span className="cbb-ordertl__meta">{s.meta}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
