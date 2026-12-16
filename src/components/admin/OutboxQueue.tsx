import { useState } from "react";
import { cn } from "../../lib/cn";
import { formatDateTime } from "../../lib/admin";
import { Badge, type BadgeVariant } from "../Badge";
import { Button } from "../Button";

export type OutboxStatus = "pending" | "sent" | "failed";

export interface OutboxItem {
  id: string;
  /** Příjemce; vhodné předat už zkrácený (j***@example.com). */
  to: string;
  /** Předmět zprávy. */
  subject: string;
  status: OutboxStatus;
  /** Počet pokusů o odeslání. */
  attempts?: number;
  /** Čas dalšího pokusu (u čekajících). */
  next_attempt_at?: string | number | Date | null;
  /** Čas odeslání (u odeslaných). */
  sent_at?: string | number | Date | null;
  /** Poslední chyba; zobrazí se jako text, nikdy ne HTML. Nedávejte do ní tajné údaje. */
  last_error?: string | null;
}

export interface OutboxQueueLabels {
  pending?: string;
  sent?: string;
  failed?: string;
  retry?: string;
  attempts?: string;
  next?: string;
  empty?: string;
}

export interface OutboxQueueProps {
  /** Zprávy ve frontě. */
  items: OutboxItem[];
  /** Opakované odeslání neúspěšné zprávy. Bez něj se tlačítko nezobrazí. */
  onRetry?: (item: OutboxItem) => Promise<void> | void;
  /** Jazyk formátování dat. */
  locale?: string;
  /** Překlad textů – výchozí je čeština. */
  labels?: OutboxQueueLabels;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

const VARIANT: Record<OutboxStatus, BadgeVariant> = { pending: "info", sent: "success", failed: "destructive" };

/** Fronta odchozích e-mailů se stavy a opakováním neúspěšných zpráv. */
export function OutboxQueue({ items, onRetry, locale = "cs-CZ", labels = {}, className }: OutboxQueueProps) {
  const L = { pending: "Čeká", sent: "Odesláno", failed: "Selhalo", retry: "Zkusit znovu", attempts: "Pokusů", next: "Další pokus", empty: "Fronta je prázdná.", ...labels };
  const [busy, setBusy] = useState<string | null>(null);
  const retry = async (it: OutboxItem) => {
    if (!onRetry || busy) return;
    setBusy(it.id);
    try { await onRetry(it); } finally { setBusy(null); }
  };
  if (!items.length) return <p className={cn("cbb-outbox__empty", className)}>{L.empty}</p>;
  return (
    <ul className={cn("cbb-outbox", className)}>
      {items.map((it) => (
        <li key={it.id} className="cbb-outbox__item">
          <div className="cbb-outbox__main">
            <span className="cbb-outbox__subject">{it.subject}</span>
            <span className="cbb-outbox__meta">
              {it.to}
              {it.attempts !== undefined ? ` · ${L.attempts}: ${it.attempts}` : ""}
              {it.status === "pending" && it.next_attempt_at ? ` · ${L.next}: ${formatDateTime(it.next_attempt_at, locale)}` : ""}
              {it.status === "sent" && it.sent_at ? ` · ${formatDateTime(it.sent_at, locale)}` : ""}
            </span>
            {it.status === "failed" && it.last_error && <span className="cbb-outbox__error">{it.last_error}</span>}
          </div>
          <Badge variant={VARIANT[it.status]}>{L[it.status]}</Badge>
          {it.status === "failed" && onRetry && <Button size="sm" variant="outline" loading={busy === it.id} disabled={!!busy && busy !== it.id} onClick={() => retry(it)}>{L.retry}</Button>}
        </li>
      ))}
    </ul>
  );
}
