import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import { Alert } from "./Alert";
import { Button } from "./Button";
import { Dialog } from "./Dialog";
import { PasswordInput } from "./PasswordInput";

export interface ConfirmWithPasswordProps {
  /** Zda je okno otevřené. */
  open: boolean;
  /** Zavolá se při zavření (Zrušit, Esc) i po úspěšném potvrzení. */
  onClose: () => void;
  /**
   * Provede citlivou akci s heslem. Když vyhodí chybu, okno zůstane otevřené a zobrazí její `message`.
   * Heslo se po zavření okna z paměti komponenty maže.
   */
  onConfirm: (password: string) => unknown | Promise<unknown>;
  /** Nadpis okna. */
  title?: ReactNode;
  /** Vysvětlení, co se stane. */
  description?: ReactNode;
  /** Text potvrzovacího tlačítka. */
  confirmLabel?: ReactNode;
  /** Text tlačítka Zrušit. */
  cancelLabel?: ReactNode;
  /** Popisek pole. */
  passwordLabel?: string;
  /** `destructive` pro mazání a podobné nevratné akce. */
  variant?: "primary" | "destructive";
  /** Text chyby, když akce selže bez vlastní zprávy. */
  fallbackError?: string;
}

/** Okno „zadej znovu heslo“ pro citlivé akce (export dat, smazání účtu, změna e-mailu). Potvrzení řeší aplikace v `onConfirm`. */
export function ConfirmWithPassword({
  open,
  onClose,
  onConfirm,
  title = "Potvrď heslem",
  description,
  confirmLabel = "Potvrdit",
  cancelLabel = "Zrušit",
  passwordLabel = "Heslo",
  variant = "primary",
  fallbackError = "Akci se nepodařilo provést.",
}: ConfirmWithPasswordProps) {
  const formId = useId();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) {
      setPassword("");
      setError("");
      setBusy(false);
    }
  }, [open]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!password || busy) return;
    setBusy(true);
    setError("");
    try {
      await onConfirm(password);
      onClose();
    } catch (cause) {
      setError((cause as { message?: string } | null)?.message || fallbackError);
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={() => !busy && onClose()}
      title={title}
      description={description}
      size="sm"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={busy}>{cancelLabel}</Button>
          <Button type="submit" form={formId} size="sm" variant={variant === "destructive" ? "destructive" : "primary"} loading={busy} disabled={busy || !password}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="cbb-confirmpw">
        <PasswordInput label={passwordLabel} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" autoFocus required />
        {error && <Alert variant="error" description={error} />}
      </form>
    </Dialog>
  );
}
