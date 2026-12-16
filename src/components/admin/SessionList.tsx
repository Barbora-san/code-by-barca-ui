import { useState } from "react";
import { cn } from "../../lib/cn";
import { describeUserAgent, formatDateTime } from "../../lib/admin";
import { Button } from "../Button";
import { Badge } from "../Badge";

export interface SessionItem {
  /** Identifikátor relace. */
  id: string;
  /** Poslední použití (ISO řetězec nebo datum). */
  last_used_at?: string | number | Date | null;
  /** Vytvoření relace. */
  created_at?: string | number | Date | null;
  /** Hlavička User-Agent; zobrazí se jako „Chrome · Windows“. */
  user_agent?: string | null;
  /** Je to relace, ve které uživatel právě je. */
  is_current?: boolean;
}

export interface SessionListLabels {
  current?: string;
  lastUsed?: string;
  signedIn?: string;
  unknownDevice?: string;
  revoke?: string;
  revokeOthers?: string;
  empty?: string;
}

export interface SessionListProps {
  /** Aktivní relace (z backendu, např. `list_sessions`). */
  sessions: SessionItem[];
  /** Odhlášení jedné relace; vrací slib, během něj je tlačítko zablokované. */
  onRevoke?: (id: string) => Promise<void> | void;
  /** „Odhlásit všude jinde“; tlačítko se zobrazí, jen když existují další relace. */
  onRevokeOthers?: () => Promise<void> | void;
  /** Jazyk formátování dat. */
  locale?: string;
  /** Překlad textů – výchozí je čeština. */
  labels?: SessionListLabels;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/** Seznam přihlášených zařízení s odhlášením jedné relace nebo všech ostatních. Zobrazuje jen to, co vrátí backend. */
export function SessionList({ sessions, onRevoke, onRevokeOthers, locale = "cs-CZ", labels = {}, className }: SessionListProps) {
  const L = { current: "Toto zařízení", lastUsed: "Naposledy", signedIn: "Přihlášeno", unknownDevice: "Neznámé zařízení", revoke: "Odhlásit", revokeOthers: "Odhlásit všude jinde", empty: "Žádné aktivní relace.", ...labels };
  const [busy, setBusy] = useState<string | null>(null);
  const run = async (key: string, fn?: () => Promise<void> | void) => {
    if (!fn || busy) return;
    setBusy(key);
    try { await fn(); } finally { setBusy(null); }
  };
  const others = sessions.some((s) => !s.is_current);
  if (!sessions.length) return <p className={cn("cbb-sessions__empty", className)}>{L.empty}</p>;
  return (
    <div className={cn("cbb-sessions", className)}>
      <ul className="cbb-sessions__list">
        {sessions.map((s) => {
          const { browser, os } = describeUserAgent(s.user_agent);
          const device = [browser, os].filter(Boolean).join(" · ") || L.unknownDevice;
          return (
            <li key={s.id} className={cn("cbb-sessions__item", s.is_current && "is-current")}>
              <div className="cbb-sessions__info">
                <span className="cbb-sessions__device">{device}{s.is_current && <Badge variant="success">{L.current}</Badge>}</span>
                <span className="cbb-sessions__meta">{L.lastUsed}: {formatDateTime(s.last_used_at, locale) || "–"}{s.created_at ? ` · ${L.signedIn}: ${formatDateTime(s.created_at, locale)}` : ""}</span>
              </div>
              {!s.is_current && onRevoke && (
                <Button size="sm" variant="outline" loading={busy === s.id} disabled={!!busy && busy !== s.id} onClick={() => run(s.id, () => onRevoke(s.id))}>{L.revoke}</Button>
              )}
            </li>
          );
        })}
      </ul>
      {others && onRevokeOthers && (
        <Button variant="destructive" loading={busy === "others"} disabled={!!busy && busy !== "others"} onClick={() => run("others", onRevokeOthers)}>{L.revokeOthers}</Button>
      )}
    </div>
  );
}
