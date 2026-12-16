import { useMemo, useState } from "react";
import { cn } from "../../lib/cn";
import { formatDateTime } from "../../lib/admin";
import { Badge, type BadgeVariant } from "../Badge";

export interface AuditEntry {
  id: string;
  /** Čas události. */
  at: string | number | Date;
  /** Kdo akci provedl (uživatelské jméno, „system“). */
  actor?: string;
  /** Kód akce, např. `login.success`, `article.publish`. */
  action: string;
  /** Čeho se akce týkala. */
  target?: string;
  /** Výsledek: úspěch, odmítnuto nebo chyba. */
  outcome?: "success" | "denied" | "error";
  /** Doplňující údaje (IP je vhodné předat už zkrácenou). */
  detail?: string;
}

export interface AuditLogListLabels {
  search?: string;
  allOutcomes?: string;
  success?: string;
  denied?: string;
  error?: string;
  empty?: string;
  time?: string;
  actor?: string;
  action?: string;
  target?: string;
  result?: string;
}

export interface AuditLogListProps {
  /** Záznamy; řadí se od nejnovějších. */
  entries: AuditEntry[];
  /** Jazyk formátování dat. */
  locale?: string;
  /** Kolik záznamů se ukáže najednou (tlačítko „Zobrazit další“ přidá stejný počet). */
  pageSize?: number;
  /** Překlad textů a popisků – výchozí je čeština. */
  labels?: AuditLogListLabels;
  /** Překlad kódu akce na lidský popis; bez něj se ukáže kód. */
  describeAction?: (action: string) => string;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

const VARIANT: Record<NonNullable<AuditEntry["outcome"]>, BadgeVariant> = { success: "success", denied: "warning", error: "destructive" };

/** Přehled auditních záznamů s hledáním a filtrem výsledku. Obsah se vykresluje jako text (žádné HTML). */
export function AuditLogList({ entries, locale = "cs-CZ", pageSize = 25, labels = {}, describeAction, className }: AuditLogListProps) {
  const L = { search: "Hledat v záznamech", allOutcomes: "Všechny výsledky", success: "Úspěch", denied: "Odmítnuto", error: "Chyba", empty: "Žádné záznamy.", time: "Čas", actor: "Kdo", action: "Akce", target: "Cíl", result: "Výsledek", ...labels };
  const [q, setQ] = useState("");
  const [outcome, setOutcome] = useState("");
  const [shown, setShown] = useState(pageSize);
  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return [...entries]
      .filter((e) => (!outcome || e.outcome === outcome) && (!needle || [e.actor, e.action, e.target, e.detail, describeAction?.(e.action)].some((v) => v?.toLowerCase().includes(needle))))
      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
  }, [entries, q, outcome, describeAction]);
  return (
    <div className={cn("cbb-audit", className)}>
      <div className="cbb-audit__bar">
        <input className="cbb-audit__search" type="search" placeholder={L.search} aria-label={L.search} value={q} onChange={(e) => { setQ(e.target.value); setShown(pageSize); }} />
        <select className="cbb-audit__select" aria-label={L.result} value={outcome} onChange={(e) => { setOutcome(e.target.value); setShown(pageSize); }}>
          <option value="">{L.allOutcomes}</option>
          <option value="success">{L.success}</option>
          <option value="denied">{L.denied}</option>
          <option value="error">{L.error}</option>
        </select>
      </div>
      {rows.length === 0 ? <p className="cbb-audit__empty">{L.empty}</p> : (
        <div className="cbb-audit__scroll">
          <table className="cbb-audit__table">
            <thead><tr><th scope="col">{L.time}</th><th scope="col">{L.actor}</th><th scope="col">{L.action}</th><th scope="col">{L.target}</th><th scope="col">{L.result}</th></tr></thead>
            <tbody>
              {rows.slice(0, shown).map((e) => (
                <tr key={e.id}>
                  <td className="cbb-audit__time">{formatDateTime(e.at, locale)}</td>
                  <td>{e.actor ?? "–"}</td>
                  <td><span className="cbb-audit__action">{describeAction?.(e.action) ?? e.action}</span>{e.detail && <span className="cbb-audit__detail">{e.detail}</span>}</td>
                  <td>{e.target ?? "–"}</td>
                  <td>{e.outcome ? <Badge variant={VARIANT[e.outcome]}>{L[e.outcome]}</Badge> : "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {rows.length > shown && <button type="button" className="cbb-audit__more" onClick={() => setShown((n) => n + pageSize)}>+ {rows.length - shown}</button>}
    </div>
  );
}
