import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Alert } from "./Alert";
import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import { Input } from "./Field";

export interface NewsletterSubmission {
  email: string;
  name: string;
  /** Hodnota skrytého pole pro boty; aplikace ji má poslat serveru, který nechá přihlášení tiše selhat, pokud není prázdná. */
  website: string;
  consent: true;
}

export interface NewsletterFormProps {
  /** Odešle přihlášení na server. Chyba (Error) se ukáže ve formuláři; po úspěchu se zobrazí zpráva o potvrzovacím e-mailu. */
  onSubmit: (data: NewsletterSubmission) => void | Promise<void>;
  title?: ReactNode;
  lead?: ReactNode;
  nameLabel?: string;
  emailLabel?: string;
  submitLabel?: string;
  /** Text souhlasu (zaškrtávací pole je povinné). */
  consentLabel?: ReactNode;
  consentRequiredText?: string;
  /** Vysvětlení zpracování údajů pod formulářem (odkaz na zásady si doplní aplikace). */
  privacy?: ReactNode;
  doneText?: ReactNode;
  errorText?: string;
  /** Text po `wakingAfterMs`, když server odpovídá pomalu (například se probouzí). */
  wakingText?: string;
  wakingAfterMs?: number;
  /** Zrušení čekání po této době (výchozí 90 s). */
  timeoutMs?: number;
  className?: string;
}

/** Přihlášení k odběru s dvojitým potvrzením (double opt-in): povinný souhlas, skryté pole pro boty a stav „server se probouzí“. Nesíťuje, vše řeší `onSubmit`. */
export function NewsletterForm({
  onSubmit, title = "Newsletter", lead, nameLabel = "Jméno (nepovinné)", emailLabel = "Tvůj e-mail", submitLabel = "Přihlásit se",
  consentLabel = "Souhlasím se zasíláním newsletteru na tento e-mail. Souhlas mohu kdykoli odvolat odhlášením.",
  consentRequiredText = "Pro přihlášení zaškrtni souhlas.", privacy,
  doneText = "Hotovo! Poslali jsme ti e-mail, odběr potvrdíš kliknutím na tlačítko v něm.",
  errorText = "Přihlášení se nepovedlo. Zkus to prosím později.",
  wakingText = "Server se právě probouzí, může to trvat až minutu…", wakingAfterMs = 5000, timeoutMs = 90000, className,
}: NewsletterFormProps) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "waking" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const busy = state === "sending" || state === "waking";

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (!consent) { setError(consentRequiredText); setState("error"); return; }
    setState("sending");
    setError("");
    timer.current = setTimeout(() => setState((s) => (s === "sending" ? "waking" : s)), wakingAfterMs);
    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        Promise.resolve(onSubmit({ email: email.trim(), name: name.trim(), website, consent: true })),
        new Promise((_, reject) => { timeout = setTimeout(() => reject(new Error("")), timeoutMs); }),
      ]);
      setState("done");
      setEmail(""); setName(""); setConsent(false);
    } catch (cause) {
      setError(cause instanceof Error && cause.message ? cause.message : "");
      setState("error");
    } finally {
      clearTimeout(timer.current);
      clearTimeout(timeout);
    }
  };

  return (
    <section className={cn("cbb-newsletter", className)} aria-label={typeof title === "string" ? title : "Newsletter"}>
      <h4 className="cbb-newsletter__title">{title}</h4>
      {lead && <p className="cbb-newsletter__lead">{lead}</p>}
      {state === "done" ? (
        <Alert variant="success" description={doneText} />
      ) : (
        <form className="cbb-newsletter__form" onSubmit={submit}>
          <div className="cbb-newsletter__row">
            <Input label={nameLabel} value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" maxLength={60} />
            <Input label={emailLabel} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={254} required />
          </div>
          <div className="cbb-newsletter__trap" aria-hidden="true">
            <label>Nevyplňovat
              <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </label>
          </div>
          <Checkbox checked={consent} onChange={setConsent} label={consentLabel} />
          <Button type="submit" loading={busy} disabled={busy}>{submitLabel}</Button>
          <div role="status" aria-live="polite">
            {state === "waking" && <Alert variant="info" description={wakingText} />}
            {state === "error" && <Alert variant="error" description={error || errorText} />}
          </div>
          {privacy && <p className="cbb-newsletter__privacy">{privacy}</p>}
        </form>
      )}
    </section>
  );
}
