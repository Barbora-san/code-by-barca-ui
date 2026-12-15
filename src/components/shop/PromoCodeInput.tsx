import { useId, useRef, useState } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../Button";
import { Input } from "../Field";

export interface PromoResult {
  /** Kód byl přijat. */
  ok: boolean;
  /** Zpráva pro uživatele (např. „Sleva 10 %“, „Kód neplatí“). */
  message?: string;
}

export interface PromoCodeInputProps {
  /** Ověření kódu na serveru. Komponenta kód jen odešle, o slevě rozhoduje server. */
  onApply: (code: string) => Promise<PromoResult> | PromoResult;
  /** Nejdelší povolená délka kódu. */
  maxLength?: number;
  /** Popisky a texty. */
  labels?: { input?: string; apply?: string; error?: string };
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/** Pole pro slevový kód: ošetří prázdný vstup, zabrání dvojímu odeslání a ukáže výsledek. */
export function PromoCodeInput({ onApply, maxLength = 40, labels = {}, className }: PromoCodeInputProps) {
  const L = { input: "Slevový kód", apply: "Použít", error: "Kód se nepodařilo ověřit.", ...labels };
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<PromoResult | null>(null);
  const busyRef = useRef(false);
  const id = useId();

  const submit = async () => {
    const value = code.trim();
    if (!value || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      setResult(await onApply(value));
    } catch {
      setResult({ ok: false, message: L.error });
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  return (
    <div className={cn("cbb-promo", className)}>
      <div className="cbb-promo__row">
        <Input
          id={id} aria-label={L.input} placeholder={L.input} value={code} maxLength={maxLength} autoComplete="off" spellCheck={false}
          onChange={(e) => { setCode(e.target.value); setResult(null); }}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void submit(); } }}
        />
        <Button type="button" variant="outline" onClick={() => void submit()} loading={busy} disabled={!code.trim()}>{L.apply}</Button>
      </div>
      {result?.message && <p role="status" className={cn("cbb-promo__msg", result.ok ? "is-ok" : "is-bad")}>{result.message}</p>}
    </div>
  );
}
