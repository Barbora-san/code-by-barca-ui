import { useState, type FormEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Alert } from "./Alert";
import { Button } from "./Button";
import { Card } from "./Card";
import { Input } from "./Field";
import { PasswordInput } from "./PasswordInput";
import { errorText } from "../lib/authText";

export type MfaMethod = "passkey" | "totp" | "recovery";

/** Odpověď přihlášení heslem, která žádá druhý faktor. */
export interface MfaRequired {
  mfa_required: true;
  mfa_token: string;
  username?: string;
  methods: MfaMethod[];
}

export interface LoginFormProps {
  /** Přihlášení heslem. Vrať hotovou relaci, nebo `{ mfa_required: true, mfa_token, methods }`. */
  onPasswordLogin: (credentials: { username: string; password: string }) => Promise<unknown> | unknown;
  /** Passkey jako druhý faktor (WebAuthn řeší aplikace). Vrať hotovou relaci. */
  onPasskeyLogin?: (args: { mfaToken: string }) => Promise<unknown> | unknown;
  /** Šestimístný kód z ověřovací aplikace. Vrať hotovou relaci. */
  onTotpLogin?: (args: { mfaToken: string; code: string }) => Promise<unknown> | unknown;
  /** Jednorázový záložní kód. Vrať hotovou relaci. */
  onRecoveryCodeLogin?: (args: { mfaToken: string; code: string }) => Promise<unknown> | unknown;
  /** Zavolá se s hotovou relací; aplikace uloží token a přesměruje. */
  onSuccess: (session: unknown) => Promise<void> | void;
  /** Když je zadáno, zobrazí se odkaz „Zapomenuté heslo?“. */
  onPasswordRecovery?: () => void;
  /** Když je zadáno, zobrazí se tlačítko „Zpět“. */
  onBack?: () => void;
  title?: ReactNode;
  description?: ReactNode;
  usernameLabel?: string;
  passwordLabel?: string;
  recoveryLabel?: string;
  totpLabel?: string;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

interface Mfa {
  token: string;
  username: string;
  methods: MfaMethod[];
}

/**
 * Přihlašovací formulář s druhým faktorem (passkey, TOTP, záložní kód). Sám nic nesíťuje, neukládá tokeny ani
 * nepřesměrovává: vše řeší aplikace přes `on…` funkce, formulář drží jen krátkodobý stav v paměti.
 */
export function LoginForm({
  onPasswordLogin,
  onPasskeyLogin,
  onTotpLogin,
  onRecoveryCodeLogin,
  onSuccess,
  onPasswordRecovery,
  onBack,
  title = "Přihlášení",
  description = "Přihlas se ke svému účtu.",
  usernameLabel = "Uživatelské jméno nebo e-mail",
  passwordLabel = "Heslo",
  recoveryLabel = "Jednorázový záložní kód",
  totpLabel = "Šestimístný ověřovací kód",
  className,
}: LoginFormProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [mfa, setMfa] = useState<Mfa | null>(null);
  const [method, setMethod] = useState<"choose" | "totp" | "recovery">("choose");
  const [totpCode, setTotpCode] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const complete = async (result: unknown) => {
    if (typeof onSuccess !== "function") throw new Error("Aplikace musí dodat onSuccess.");
    await onSuccess(result);
  };

  const finishMfa = async (callback: ((args: never) => unknown) | undefined, payload: Record<string, string>, fallback: string) => {
    if (typeof callback !== "function") {
      setError("Tato metoda ověření není v aplikaci nastavená.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await (callback as (a: unknown) => unknown)({ mfaToken: mfa!.token, ...payload });
      if (result) {
        await complete(result);
        setMfa(null);
      }
    } catch (cause) {
      setError(errorText(cause, fallback));
    } finally {
      setBusy(false);
    }
  };

  const submitPassword = async (event: FormEvent) => {
    event.preventDefault();
    if (typeof onPasswordLogin !== "function") {
      setError("Přihlášení není v aplikaci nastavené.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = (await onPasswordLogin({ username: username.trim(), password })) as Partial<MfaRequired> | null | undefined;
      if (result?.mfa_required) {
        if (typeof result.mfa_token !== "string" || !result.mfa_token) throw new Error("Server nevrátil platný token druhého kroku.");
        const methods = (Array.isArray(result.methods) ? result.methods : []).filter((m): m is MfaMethod => ["passkey", "totp", "recovery"].includes(m));
        if (!methods.length) throw new Error("Účet vyžaduje druhý faktor, ale server nenabídl žádnou metodu.");
        setMfa({ token: result.mfa_token, username: result.username || username.trim(), methods });
        setMethod(methods.includes("passkey") ? "choose" : methods.includes("totp") ? "totp" : "recovery");
        setPassword("");
        setTotpCode("");
        setRecoveryCode("");
      } else if (result) {
        await complete(result);
      } else {
        throw new Error("Přihlášení nevrátilo platnou odpověď.");
      }
    } catch (cause) {
      setError(errorText(cause, "Přihlášení se nezdařilo. Zkontroluj přihlašovací údaje."));
    } finally {
      setBusy(false);
    }
  };

  const backToPassword = () => {
    setMfa(null);
    setMethod("choose");
    setTotpCode("");
    setRecoveryCode("");
    setError("");
  };

  const methods = mfa?.methods ?? [];
  const toChoose = () => {
    setMethod("choose");
    setError("");
  };

  return (
    <section className={cn("cbb-auth", className)}>
      <Card form className="cbb-auth__card">
        <header className="cbb-auth__header">
          <h2 className="cbb-auth__title">{mfa ? "Potvrzení přihlášení" : title}</h2>
          <p className="cbb-auth__description">{mfa ? `Účet ${mfa.username} vyžaduje druhý krok ověření.` : description}</p>
        </header>

        {error && <Alert variant="error" description={error} />}

        {!mfa ? (
          <form className="cbb-auth__form" onSubmit={submitPassword}>
            <Input label={usernameLabel} name="username" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={254} required />
            <PasswordInput label={passwordLabel} name="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
            <Button type="submit" fullWidth loading={busy} disabled={busy || !username.trim() || !password}>Přihlásit se</Button>
            {onPasswordRecovery && (
              <button type="button" className="cbb-auth__link" disabled={busy} onClick={onPasswordRecovery}>Zapomenuté heslo?</button>
            )}
          </form>
        ) : method === "totp" ? (
          <form className="cbb-auth__form" onSubmit={(e) => { e.preventDefault(); finishMfa(onTotpLogin, { code: totpCode }, "Ověřovací kód se nepodařilo ověřit."); }}>
            <Input label={totpLabel} value={totpCode} onChange={(e) => setTotpCode(e.target.value.replace(/[^0-9]/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000" required />
            <Button type="submit" fullWidth loading={busy} disabled={busy || totpCode.length !== 6}>Ověřit kód</Button>
            <button type="button" className="cbb-auth__link" disabled={busy} onClick={toChoose}>Zpět k metodám ověření</button>
          </form>
        ) : method === "recovery" ? (
          <form className="cbb-auth__form" onSubmit={(e) => { e.preventDefault(); finishMfa(onRecoveryCodeLogin, { code: recoveryCode.trim() }, "Záložní kód se nepodařilo ověřit."); }}>
            <Input label={recoveryLabel} value={recoveryCode} onChange={(e) => setRecoveryCode(e.target.value.toUpperCase())} autoComplete="one-time-code" autoCapitalize="characters" maxLength={64} required />
            <Button type="submit" fullWidth loading={busy} disabled={busy || !recoveryCode.trim()}>Ověřit záložní kód</Button>
            <button type="button" className="cbb-auth__link" disabled={busy} onClick={toChoose}>Zpět k metodám ověření</button>
          </form>
        ) : (
          <div className="cbb-auth__methods">
            {methods.includes("passkey") && (
              <Button fullWidth loading={busy} disabled={busy || typeof onPasskeyLogin !== "function"} onClick={() => finishMfa(onPasskeyLogin, {}, "Přihlášení pomocí passkey se nezdařilo.")}>Pokračovat s passkey</Button>
            )}
            {methods.includes("totp") && (
              <Button fullWidth variant="secondary" disabled={busy} onClick={() => { setMethod("totp"); setError(""); }}>Použít ověřovací aplikaci</Button>
            )}
            {methods.includes("recovery") && (
              <Button fullWidth variant="ghost" disabled={busy} onClick={() => { setMethod("recovery"); setError(""); }}>Použít záložní kód</Button>
            )}
          </div>
        )}

        {mfa && <button type="button" className="cbb-auth__link cbb-auth__back" disabled={busy} onClick={backToPassword}>Zpět k přihlášení heslem</button>}
        {!mfa && onBack && <button type="button" className="cbb-auth__link cbb-auth__back" disabled={busy} onClick={onBack}>Zpět</button>}
      </Card>
    </section>
  );
}
