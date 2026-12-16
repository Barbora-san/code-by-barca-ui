import { useState } from "react";
import { cn } from "../../lib/cn";
import { formatBytes } from "../../lib/admin";
import { safeSrc } from "../../lib/safe";
import { Button } from "../Button";

export interface MediaItem {
  id: string;
  /** Adresa náhledu; nebezpečné adresy se nevykreslí. */
  url: string;
  /** Název souboru. */
  name: string;
  /** Velikost v bajtech. */
  size?: number;
  /** Alternativní text; zobrazí se u položky. */
  alt?: string;
}

export interface MediaLibraryLabels {
  used?: string;
  select?: string;
  delete?: string;
  confirmDelete?: string;
  cancel?: string;
  empty?: string;
  quotaFull?: string;
}

export interface MediaLibraryProps {
  /** Nahrané soubory. */
  items: MediaItem[];
  /** Vybrané položky (řízené použití). Bez zadání se výběr drží uvnitř. */
  selectedIds?: string[];
  /** Změna výběru. */
  onSelectionChange?: (ids: string[]) => void;
  /** Smazání položky; ve výchozím stavu až po druhém potvrzení v komponentě. */
  onDelete?: (item: MediaItem) => Promise<void> | void;
  /** Obsazené místo v bajtech. Bez něj se ukazatel kvóty nezobrazí. */
  usedBytes?: number;
  /** Limit kvóty v bajtech. */
  limitBytes?: number;
  /** Povolit výběr více položek. */
  multiple?: boolean;
  /** Jazyk formátování. */
  locale?: string;
  /** Překlad textů – výchozí je čeština. */
  labels?: MediaLibraryLabels;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/** Správa nahraných souborů: mřížka náhledů, výběr, mazání s potvrzením a ukazatel kvóty. */
export function MediaLibrary({ items, selectedIds, onSelectionChange, onDelete, usedBytes, limitBytes, multiple, locale = "cs-CZ", labels = {}, className }: MediaLibraryProps) {
  const L = { used: "Využito", select: "Vybrat", delete: "Smazat", confirmDelete: "Opravdu smazat?", cancel: "Zrušit", empty: "Zatím žádné soubory.", quotaFull: "Úložiště je plné.", ...labels };
  const [inner, setInner] = useState<string[]>([]);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const sel = selectedIds ?? inner;
  const setSel = (ids: string[]) => { if (!selectedIds) setInner(ids); onSelectionChange?.(ids); };
  const toggle = (id: string) => setSel(sel.includes(id) ? sel.filter((x) => x !== id) : multiple ? [...sel, id] : [id]);
  const pct = limitBytes && usedBytes !== undefined ? Math.min(100, Math.max(0, Math.round((usedBytes / limitBytes) * 100))) : null;
  const del = async (item: MediaItem) => {
    if (!onDelete || busy) return;
    setBusy(true);
    try { await onDelete(item); setConfirm(null); setSel(sel.filter((x) => x !== item.id)); } finally { setBusy(false); }
  };
  return (
    <div className={cn("cbb-media", className)}>
      {pct !== null && (
        <div className="cbb-media__quota">
          <div className="cbb-media__bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={L.used}><span style={{ width: `${pct}%` }} className={cn(pct >= 90 && "is-full")} /></div>
          <span>{L.used}: {formatBytes(usedBytes!, locale)} / {formatBytes(limitBytes!, locale)}{pct >= 100 ? ` · ${L.quotaFull}` : ""}</span>
        </div>
      )}
      {items.length === 0 ? <p className="cbb-media__empty">{L.empty}</p> : (
        <ul className="cbb-media__grid">
          {items.map((it) => {
            const src = safeSrc(it.url);
            const on = sel.includes(it.id);
            return (
              <li key={it.id} className={cn("cbb-media__item", on && "is-selected")}>
                <button type="button" className="cbb-media__thumb" aria-pressed={on} aria-label={`${L.select}: ${it.name}`} onClick={() => toggle(it.id)}>
                  {src ? <img src={src} alt={it.alt ?? ""} loading="lazy" /> : <span aria-hidden="true" />}
                </button>
                <div className="cbb-media__name" title={it.name}>{it.name}</div>
                {it.size !== undefined && <div className="cbb-media__size">{formatBytes(it.size, locale)}</div>}
                {onDelete && (confirm === it.id ? (
                  <div className="cbb-media__confirm">
                    <Button size="sm" variant="destructive" loading={busy} onClick={() => del(it)}>{L.confirmDelete}</Button>
                    <Button size="sm" variant="ghost" onClick={() => setConfirm(null)}>{L.cancel}</Button>
                  </div>
                ) : <Button size="sm" variant="ghost" onClick={() => setConfirm(it.id)}>{L.delete}</Button>)}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
