import { useEffect, useState, type ReactNode } from "react";
import { AlertBar } from "./AlertBar";

const DEFAULT_TEXTS: Record<number, string> = {
  412: "Tento záznam mezitím někdo změnil, tvoje úprava se proto neuložila. Načti stránku znovu, ať nepřepíšeš cizí změny.",
  428: "Záznam se nepodařilo bezpečně uložit (chybí kontrola verze). Načti stránku znovu a zkus to ještě jednou.",
};

export interface EditConflictNoticeProps {
  /** Řízený režim: stav odpovědi serveru (412 = záznam se mezitím změnil, 428 = chybí kontrola verze); `null` lištu skryje. */
  status?: number | null;
  /** Neřízený režim: název události na `window`, jejíž `detail.status` lištu zobrazí (aplikace ji vyšle při 412/428). */
  eventName?: string;
  /** Vlastní texty podle stavu. */
  texts?: Partial<Record<number, ReactNode>>;
  /** Text tlačítka (výchozí „Načíst znovu“). */
  reloadLabel?: ReactNode;
  /** Co se stane po kliknutí na tlačítko (výchozí `window.location.reload()`). */
  onReload?: () => void;
  /** Zavolá se po zavření lišty. */
  onDismiss?: () => void;
}

/**
 * Lišta „záznam mezitím změnil někdo jiný“: ukáže se, když server odmítl uložení kvůli konfliktu verzí
 * (hlavička If-Match), a nabídne načtení aktuálních dat, aby se cizí změny nepřepsaly.
 */
export function EditConflictNotice({ status: controlled, eventName, texts, reloadLabel = "Načíst znovu", onReload, onDismiss }: EditConflictNoticeProps) {
  const [fromEvent, setFromEvent] = useState<number | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!eventName) return;
    const handler = (event: Event) => {
      const status = (event as CustomEvent<{ status?: number }>).detail?.status;
      setFromEvent(typeof status === "number" ? status : 412);
      setDismissed(false);
    };
    window.addEventListener(eventName, handler);
    return () => window.removeEventListener(eventName, handler);
  }, [eventName]);

  useEffect(() => setDismissed(false), [controlled]);

  const status = controlled !== undefined ? controlled : fromEvent;
  if (status == null || dismissed) return null;
  const text = texts?.[status] ?? DEFAULT_TEXTS[status] ?? DEFAULT_TEXTS[412];
  return (
    <AlertBar
      variant="warning"
      position="top"
      action={{ label: reloadLabel, onClick: onReload ?? (() => window.location.reload()) }}
      onDismiss={() => {
        setDismissed(true);
        onDismiss?.();
      }}
    >
      {text}
    </AlertBar>
  );
}
