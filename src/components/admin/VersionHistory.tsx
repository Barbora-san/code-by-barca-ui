import { useMemo, useState } from "react";
import { cn } from "../../lib/cn";
import { formatDateTime, lineDiff } from "../../lib/admin";
import { Button } from "../Button";

export interface ContentVersion {
  id: string;
  /** Čas uložení. */
  at: string | number | Date;
  /** Kdo verzi uložil. */
  author?: string;
  /** Krátký popis změny. */
  note?: string;
  /** Celý text verze (plain text / Markdown zdroj). */
  text: string;
}

export interface VersionHistoryLabels {
  versions?: string;
  current?: string;
  compareWith?: string;
  restore?: string;
  noChanges?: string;
  empty?: string;
}

export interface VersionHistoryProps {
  /** Verze obsahu. Pořadí je jedno, řadí se od nejnovější. */
  versions: ContentVersion[];
  /** Obnovení vybrané verze. Bez něj se tlačítko nezobrazí; o změně rozhoduje a ukládá hostitel. */
  onRestore?: (version: ContentVersion) => void;
  /** Jazyk formátování dat. */
  locale?: string;
  /** Překlad textů – výchozí je čeština. */
  labels?: VersionHistoryLabels;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/** Historie verzí obsahu s řádkovým porovnáním proti nejnovější verzi. Text se vykresluje jako text, nikdy jako HTML. */
export function VersionHistory({ versions, onRestore, locale = "cs-CZ", labels = {}, className }: VersionHistoryProps) {
  const L = { versions: "Verze", current: "Aktuální", compareWith: "Změny oproti aktuální verzi", restore: "Obnovit tuto verzi", noChanges: "Beze změn.", empty: "Žádné uložené verze.", ...labels };
  const sorted = useMemo(() => [...versions].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()), [versions]);
  const [selected, setSelected] = useState<string | null>(null);
  const latest = sorted[0];
  const chosen = sorted.find((v) => v.id === selected) ?? latest;
  const diff = useMemo(() => (chosen && latest && chosen.id !== latest.id ? lineDiff(chosen.text, latest.text) : null), [chosen, latest]);
  if (!sorted.length) return <p className={cn("cbb-versions__empty", className)}>{L.empty}</p>;
  return (
    <div className={cn("cbb-versions", className)}>
      <ul className="cbb-versions__list" aria-label={L.versions}>
        {sorted.map((v, i) => (
          <li key={v.id}>
            <button type="button" className={cn("cbb-versions__item", chosen?.id === v.id && "is-selected")} aria-pressed={chosen?.id === v.id} onClick={() => setSelected(v.id)}>
              <span className="cbb-versions__when">{formatDateTime(v.at, locale)}{i === 0 && <em> · {L.current}</em>}</span>
              <span className="cbb-versions__who">{[v.author, v.note].filter(Boolean).join(" · ")}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="cbb-versions__view">
        {diff ? (
          <>
            <p className="cbb-versions__hint">{L.compareWith}</p>
            {diff.some((d) => d.type !== "same") ? (
              <pre className="cbb-versions__diff">{diff.map((d, i) => (
                <span key={i} className={cn("cbb-versions__line", `is-${d.type}`)}>{d.type === "add" ? "+ " : d.type === "del" ? "− " : "  "}{d.text}{"\n"}</span>
              ))}</pre>
            ) : <p>{L.noChanges}</p>}
            {onRestore && chosen && <Button variant="outline" size="sm" onClick={() => onRestore(chosen)}>{L.restore}</Button>}
          </>
        ) : <pre className="cbb-versions__diff">{chosen?.text}</pre>}
      </div>
    </div>
  );
}
