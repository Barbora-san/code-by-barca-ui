import { useState, type FormEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { errorText } from "../lib/authText";
import { Alert } from "./Alert";
import { Button } from "./Button";
import { Card } from "./Card";
import { PasswordInput } from "./PasswordInput";
import { PasswordStrength } from "./PasswordStrength";

export interface ForcedPasswordChangeFormProps {
  /** Provede změnu na serveru. Vrať neprázdnou hodnotu při úspěchu, při chybě vyhoď výjimku. */
  onChangePassword: (values: { currentPassword: string; newPassword: string }) => Promise<unknown> | unknown;
  /** Zavolá se po úspěšné změně. */
  onSuccess: (result: unknown) => Promise<void> | void;
  /** Když je zadáno, zobrazí se tlačítko „Zpět“. */
  onBack?: () => void;
  title?: ReactNode;
  description?: ReactNode;
  currentPasswordLabel?: string;
  newPasswordLabel?: string;
  /** Nejmenší délka hesla (výchozí 12, musí odpovídat serveru). */
  minLength?: number;
  /** Největší délka hesla (výchozí 128). */
  maxLength?: number;
  /** Ukazatel síly a pravidel pod novým heslem (výchozí zapnuto). */
  showStrength?: boolean;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/** Formulář pro vynucenou změnu hesla (například po prvním přihlášení). Síť řeší aplikace v `onChangePassword`. */
export function ForcedPasswordChangeForm({
  onChangePassword,
  onSuccess,
  onBack,
  title = "Změna hesla je nutná",
  description = "Před pokračováním si nastav vlastní heslo.",
  currentPasswordLabel = "Současné heslo",
  newPasswordLabel = "Nové heslo",
  minLength = 12,
  maxLength = 128,
  showStrength = true,
  className,
}: ForcedPasswordChangeFormProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (newPassword !== confirmation) return setError("Nová hesla se neshodují.");
    if (newPassword.length < minLength || newPassword.length > maxLength) return setError(`Heslo musí mít ${minLength} až ${maxLength} znaků.`);
    if (typeof onChangePassword !== "function" || typeof onSuccess !== "function") return setError("Změna hesla není v aplikaci nastavená.");
    setBusy(true);
    try {
      const result = await onChangePassword({ currentPassword, newPassword });
      if (!result) throw new Error("Server nepotvrdil změnu hesla.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmation("");
      await onSuccess(result);
    } catch (cause) {
      setError(errorText(cause, "Heslo se nepodařilo změnit."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={cn("cbb-auth", className)}>
      <Card form className="cbb-auth__card">
        <header className="cbb-auth__header">
          <h2 className="cbb-auth__title">{title}</h2>
          <p className="cbb-auth__description">{description}</p>
        </header>
        {error && <Alert variant="error" description={error} />}
        <form className="cbb-auth__form" onSubmit={submit}>
          <PasswordInput label={currentPasswordLabel} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" required />
          <PasswordInput label={newPasswordLabel} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" minLength={minLength} maxLength={maxLength} required />
          {showStrength && <PasswordStrength value={newPassword} minLength={minLength} maxLength={maxLength} />}
          <PasswordInput label="Potvrzení nového hesla" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} autoComplete="new-password" required />
          <p className="cbb-auth__hint">Použij unikátní heslo, které nepoužíváš jinde.</p>
          <Button type="submit" fullWidth loading={busy} disabled={busy || !currentPassword || newPassword.length < minLength || !confirmation}>Změnit heslo</Button>
        </form>
        {onBack && <button type="button" className="cbb-auth__link cbb-auth__back" disabled={busy} onClick={onBack}>Zpět</button>}
      </Card>
    </section>
  );
}
