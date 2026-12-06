import { useState, type FormEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { errorText } from "../lib/authText";
import { Alert } from "./Alert";
import { Button } from "./Button";
import { Card } from "./Card";
import { Input } from "./Field";
import { PasswordInput } from "./PasswordInput";
import { PasswordStrength } from "./PasswordStrength";

export interface PasswordRecoveryFormProps {
  /** Jednorázový token z odkazu v e-mailu. Aplikace ho přečte z adresy, odstraní z historie a předá sem; komponenta adresu nečte. Bez tokenu je to formulář „požádat o odkaz“. */
  token?: string;
  /** Doplňková bezpečnostní otázka (když ji účet má). */
  question?: string;
  /** Požádá server o odkaz. Odpověď je pro uživatele vždy stejná, ať účet existuje, nebo ne. */
  onRequest?: (args: { identifier: string }) => Promise<{ message?: string } | void> | { message?: string } | void;
  /** Dokončí obnovení s novým heslem. Vrať neprázdnou hodnotu při úspěchu. */
  onComplete?: (args: { token: string; newPassword: string; securityAnswer: string | null }) => Promise<{ message?: string } | null | undefined> | { message?: string } | null | undefined;
  /** Zavolá se po úspěšném obnovení. */
  onSuccess?: (result: unknown) => Promise<void> | void;
  /** Když je zadáno, zobrazí se tlačítko „Zpět“. */
  onBack?: () => void;
  title?: ReactNode;
  identifierLabel?: string;
  /** Obecná odpověď po žádosti o odkaz (neprozrazuje, zda účet existuje). */
  genericRequestMessage?: string;
  minLength?: number;
  maxLength?: number;
  /** Ukazatel síly a pravidel pod novým heslem (výchozí zapnuto). */
  showStrength?: boolean;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/** Obnova zapomenutého hesla: žádost o odkaz a nastavení nového hesla. Síť, adresu i token řeší aplikace. */
export function PasswordRecoveryForm({
  token = "",
  question = "",
  onRequest,
  onComplete,
  onSuccess,
  onBack,
  title = "Obnovení hesla",
  identifierLabel = "Uživatelské jméno nebo e-mail",
  genericRequestMessage = "Pokud účet existuje a má ověřený e-mail, pošleme instrukce.",
  minLength = 12,
  maxLength = 128,
  showStrength = true,
  className,
}: PasswordRecoveryFormProps) {
  const [identifier, setIdentifier] = useState("");
  const [answer, setAnswer] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const completeMode = typeof token === "string" && token.length > 0;

  const requestReset = async (event: FormEvent) => {
    event.preventDefault();
    if (typeof onRequest !== "function") return setError("Obnovení hesla není v aplikaci nastavené.");
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await onRequest({ identifier: identifier.trim() });
      setMessage((result && result.message) || genericRequestMessage);
    } catch {
      setMessage(genericRequestMessage); // chyby neprozrazují, zda účet existuje
    } finally {
      setBusy(false);
    }
  };

  const completeReset = async (event: FormEvent) => {
    event.preventDefault();
    if (password !== confirmation) return setError("Hesla se neshodují.");
    if (password.length < minLength || password.length > maxLength) return setError(`Heslo musí mít ${minLength} až ${maxLength} znaků.`);
    if (typeof onComplete !== "function" || typeof onSuccess !== "function") return setError("Dokončení obnovení není v aplikaci nastavené.");
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await onComplete({ token, newPassword: password, securityAnswer: question ? answer : null });
      if (!result) throw new Error("Server nepotvrdil změnu hesla.");
      await onSuccess(result);
      setMessage(result.message || "Heslo bylo změněno. Přihlas se novým heslem.");
      setPassword("");
      setConfirmation("");
      setAnswer("");
    } catch (cause) {
      setError(errorText(cause, "Heslo se nepodařilo změnit. Odkaz mohl vypršet."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={cn("cbb-auth", className)}>
      <Card form className="cbb-auth__card">
        <header className="cbb-auth__header">
          <h2 className="cbb-auth__title">{completeMode ? "Nové heslo" : title}</h2>
          <p className="cbb-auth__description">
            {completeMode ? "Zvol nové unikátní heslo pro svůj účet." : "Zadej uživatelské jméno nebo e-mail. Odpověď bude stejná bez ohledu na to, zda účet existuje."}
          </p>
        </header>
        {error && <Alert variant="error" description={error} />}
        {message && <Alert variant="success" description={message} />}

        {!completeMode ? (
          <form className="cbb-auth__form" onSubmit={requestReset}>
            <Input label={identifierLabel} value={identifier} onChange={(e) => setIdentifier(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={254} required />
            <Button type="submit" fullWidth loading={busy} disabled={busy || !identifier.trim()}>Odeslat instrukce</Button>
          </form>
        ) : (
          <form className="cbb-auth__form" onSubmit={completeReset}>
            <PasswordInput label="Nové heslo" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={minLength} maxLength={maxLength} required />
            {showStrength && <PasswordStrength value={password} minLength={minLength} maxLength={maxLength} />}
            {question && <Input label={question} value={answer} onChange={(e) => setAnswer(e.target.value)} autoComplete="off" maxLength={256} required />}
            <PasswordInput label="Potvrzení hesla" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} autoComplete="new-password" minLength={minLength} maxLength={maxLength} required />
            <p className="cbb-auth__hint">Použij heslo, které nepoužíváš jinde.{question ? " Odpověď na doplňkovou otázku je také nutná." : ""}</p>
            <Button type="submit" fullWidth loading={busy} disabled={busy || password.length < minLength || !confirmation || (Boolean(question) && !answer.trim())}>Nastavit nové heslo</Button>
          </form>
        )}
        {onBack && <button type="button" className="cbb-auth__link cbb-auth__back" disabled={busy} onClick={onBack}>Zpět</button>}
      </Card>
    </section>
  );
}
