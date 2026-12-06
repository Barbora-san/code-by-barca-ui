import { useState } from "react";
import {
  Alert, Button, ConfirmWithPassword, EditConflictNotice, ForcedPasswordChangeForm, LoginForm, PasswordInput,
  PasswordRecoveryForm, PasswordStrength, CardForm,
  SkipLink, LanguageToggle, LocalizedInput, LocalizedTextarea, NewsletterForm, type LocalizedValue,
} from "../../src";
import { Col } from "../ui";
import type { Doc } from "./types";

const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));

function StrengthDemo() {
  const [pw, setPw] = useState("");
  return (
    <Col gap={12}>
      <PasswordInput label="Nové heslo" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" />
      <PasswordStrength value={pw} />
    </Col>
  );
}

function ConfirmDemo() {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState("");
  return (
    <Col gap={12}>
      <Button variant="outline" onClick={() => { setDone(""); setOpen(true); }}>Smazat účet…</Button>
      {done && <Alert variant="success" description={done} />}
      <ConfirmWithPassword
        open={open}
        onClose={() => setOpen(false)}
        title="Smazat účet?"
        description="Účet se po 30 dnech nenávratně smaže. Pro potvrzení zadej heslo (v ukázce: demo-heslo-1234)."
        confirmLabel="Smazat účet"
        variant="destructive"
        onConfirm={async (password) => {
          await wait();
          if (password !== "demo-heslo-1234") throw new Error("Heslo nesouhlasí.");
          setDone("Zadost o smazání je odeslána (jen ukázka, nic se nemaže).");
        }}
      />
    </Col>
  );
}

function ConflictDemo() {
  const [status, setStatus] = useState<number | null>(null);
  return (
    <Col gap={12}>
      <Button variant="outline" onClick={() => setStatus(412)}>Server odmítl uložení (412)</Button>
      <Button variant="ghost" onClick={() => setStatus(428)}>Chybí kontrola verze (428)</Button>
      <EditConflictNotice status={status} onReload={() => setStatus(null)} onDismiss={() => setStatus(null)} />
    </Col>
  );
}

function LoginDemo() {
  const [who, setWho] = useState("");
  return (
    <Col gap={12}>
      <p style={{ margin: 0, fontSize: 13, color: "var(--cbb-text-muted)" }}>
        Ukázka: <code>demo</code> / <code>heslo-123456</code> se přihlásí rovnou; <code>mfa</code> / <code>heslo-123456</code> vyžádá druhý krok
        (kód <code>123456</code> nebo záložní kód <code>ZALOHA</code>).
      </p>
      {who ? (
        <Alert variant="success" description={`Přihlášeno jako ${who}.`} action={<Button size="sm" variant="outline" onClick={() => setWho("")}>Znovu</Button>} />
      ) : (
        <LoginForm
          onPasswordLogin={async ({ username, password }) => {
            await wait();
            if (password !== "heslo-123456" || !["demo", "mfa"].includes(username)) throw new Error("Špatné jméno nebo heslo.");
            if (username === "mfa") return { mfa_required: true, mfa_token: "demo-token", username, methods: ["totp", "recovery"] };
            return { user: username };
          }}
          onTotpLogin={async ({ code }) => {
            await wait();
            if (code !== "123456") throw new Error("Nesprávný kód.");
            return { user: "mfa" };
          }}
          onRecoveryCodeLogin={async ({ code }) => {
            await wait();
            if (code !== "ZALOHA") throw new Error("Nesprávný záložní kód.");
            return { user: "mfa" };
          }}
          onSuccess={(s) => setWho((s as { user: string }).user)}
          onPasswordRecovery={() => alert("Tady by se otevřela obnova hesla.")}
        />
      )}
    </Col>
  );
}

function ForcedDemo() {
  const [ok, setOk] = useState(false);
  return ok ? (
    <Alert variant="success" description="Heslo je změněno (jen ukázka)." />
  ) : (
    <ForcedPasswordChangeForm
      onChangePassword={async ({ currentPassword }) => {
        await wait();
        if (currentPassword !== "stare-heslo-1234") throw new Error("Současné heslo nesouhlasí (v ukázce: stare-heslo-1234).");
        return { ok: true };
      }}
      onSuccess={() => setOk(true)}
    />
  );
}

function RecoveryDemo() {
  const [token, setToken] = useState("");
  return (
    <Col gap={12}>
      <Button size="sm" variant="outline" onClick={() => setToken(token ? "" : "ukazkovy-token")}>
        {token ? "Zpět na žádost o odkaz" : "Simulovat kliknutí na odkaz z e-mailu"}
      </Button>
      <PasswordRecoveryForm
        token={token}
        onRequest={async () => { await wait(); }}
        onComplete={async () => { await wait(); return { message: "Heslo bylo změněno. Přihlas se novým heslem." }; }}
        onSuccess={() => undefined}
      />
    </Col>
  );
}

function CardDemo() {
  const [done, setDone] = useState("");
  return (
    <Col gap={12}>
      {done && <Alert variant="success" description={done} />}
      <CardForm
        defaultValues={{ number: "4242424242424242", name: "Testovací Uživatel", expiry: "12/34", cvc: "123" }}
        lockedFields={["number", "expiry", "cvc"]}
        onSubmit={async (v) => { await wait(); setDone(`Ukázková platba přijata (karta •••• ${v.number.slice(-4)}).`); }}
        submitLabel="Zaplatit (demo)"
      />
    </Col>
  );
}

function LangDemo() {
  const [lang, setLang] = useState("cs");
  const [title, setTitle] = useState<LocalizedValue>({ cs: "Ahoj světe" });
  const [text, setText] = useState<LocalizedValue>({ cs: "Delší popis." });
  return (
    <Col gap={12}>
      <LanguageToggle value={lang} languages={["cs", "en"]} onChange={setLang} />
      <LocalizedInput label={`Nadpis (${lang})`} lang={lang} defaultLang="cs" value={title} onChange={setTitle} />
      <LocalizedTextarea label={`Popis (${lang})`} lang={lang} defaultLang="cs" value={text} onChange={setText} />
      <pre style={{ margin: 0, fontSize: 12 }}>{JSON.stringify({ title, text }, null, 2)}</pre>
    </Col>
  );
}

function NewsletterDemo() {
  return (
    <NewsletterForm
      lead="Jednou měsíčně výpis novinek. Odhlásit se jde kdykoli."
      privacy="E-mail používám jen k zasílání newsletteru."
      onSubmit={async (d) => { await wait(); if (d.email.startsWith("chyba")) throw new Error("Tento e-mail server odmítl (ukázka)."); }}
    />
  );
}

function SkipDemo() {
  return (
    <Col gap={8}>
      <p style={{ margin: 0, fontSize: 13, color: "var(--cbb-text-muted)" }}>Klikni sem a stiskni Tab: odkaz se objeví vlevo nahoře.</p>
      <div style={{ position: "relative", minHeight: 56 }}><SkipLink href="#skipdemo" /></div>
    </Col>
  );
}

export const AUTH_DOCS: Doc[] = [
  {
    id: "passwordstrength", name: "PasswordStrength",
    desc: <>Ukazatel síly hesla a kontrolní seznam pravidel pod polem „Nové heslo“. Pravidla výchozí shodná s backendovou utilitou <code>passwords</code> (12–128 znaků, bez mezer na okrajích); odhad síly je jen nápověda, rozhoduje server. Heslo nikam neodesílá.</>,
    props: ["PasswordStrength"],
    preview: <StrengthDemo />,
    code: `<PasswordInput label="Nové heslo" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" />
<PasswordStrength value={pw} minLength={12} maxLength={128} />

// čistá funkce bez UI
const { valid, score, failed } = passwordStrength(pw);`,
  },
  {
    id: "confirmwithpassword", name: "ConfirmWithPassword",
    desc: "Okno „zadej znovu heslo“ pro citlivé akce (export dat, smazání účtu, změna e-mailu). Ověření řeší aplikace v onConfirm: když vyhodí chybu, okno zůstane otevřené a ukáže její text.",
    props: ["ConfirmWithPassword"],
    preview: <ConfirmDemo />,
    code: `<ConfirmWithPassword
  open={open}
  onClose={() => setOpen(false)}
  title="Smazat účet?"
  variant="destructive"
  onConfirm={async (password) => { await api.deleteAccount(password); }}
/>`,
  },
  {
    id: "editconflictnotice", name: "EditConflictNotice",
    desc: <>Lišta „záznam mezitím změnil někdo jiný“. Ukáže se po odpovědi serveru 412 / 428 (kontrola verze přes <code>If-Match</code>) a nabídne načtení aktuálních dat, aby se cizí změny nepřepsaly. Řízeně přes <code>status</code>, nebo neřízeně přes <code>eventName</code>.</>,
    props: ["EditConflictNotice"],
    preview: <ConflictDemo />,
    code: `// řízený režim
<EditConflictNotice status={conflictStatus} onDismiss={() => setConflictStatus(null)} />

// neřízený režim: aplikace jen vyšle window.dispatchEvent(new CustomEvent("edit-conflict", { detail: { status: 412 } }))
<EditConflictNotice eventName="edit-conflict" />`,
  },
  {
    id: "loginform", name: "LoginForm",
    desc: "Přihlašovací formulář s druhým faktorem (passkey, kód z aplikace, záložní kód). Nesíťuje, neukládá tokeny ani nepřesměrovává; vše řeší aplikace přes funkce on…. Chyby serveru zobrazuje srozumitelně.",
    props: ["LoginForm"],
    preview: <LoginDemo />,
    block: true,
    code: `<LoginForm
  onPasswordLogin={async ({ username, password }) => api.login(username, password)} // session | { mfa_required, mfa_token, methods }
  onTotpLogin={async ({ mfaToken, code }) => api.verifyTotp(mfaToken, code)}
  onRecoveryCodeLogin={async ({ mfaToken, code }) => api.useRecoveryCode(mfaToken, code)}
  onPasskeyLogin={async ({ mfaToken }) => runWebAuthn(mfaToken)}
  onSuccess={(session) => { saveAccessTokenInMemory(session); router.push("/admin"); }}
  onPasswordRecovery={() => router.push("/recovery")}
/>`,
  },
  {
    id: "forcedpasswordchangeform", name: "ForcedPasswordChangeForm",
    desc: "Formulář pro vynucenou změnu hesla (například po prvním přihlášení nebo resetu). Kontroluje shodu a délku, ukazuje pravidla a sílu hesla. Změnu na serveru provádí aplikace.",
    props: ["ForcedPasswordChangeForm"],
    preview: <ForcedDemo />,
    block: true,
    code: `<ForcedPasswordChangeForm
  onChangePassword={async ({ currentPassword, newPassword }) => api.changePassword(currentPassword, newPassword)}
  onSuccess={() => router.push("/admin")}
/>`,
  },
  {
    id: "passwordrecoveryform", name: "PasswordRecoveryForm",
    desc: "Obnova zapomenutého hesla: žádost o odkaz (odpověď je vždy stejná, neprozradí, zda účet existuje) a nastavení nového hesla z jednorázového tokenu. Token čte z adresy aplikace, ne komponenta.",
    props: ["PasswordRecoveryForm"],
    preview: <RecoveryDemo />,
    block: true,
    code: `// bez tokenu = žádost o odkaz; s tokenem z odkazu = nové heslo
<PasswordRecoveryForm
  token={tokenFromUrl}
  onRequest={({ identifier }) => api.requestReset(identifier)}
  onComplete={({ token, newPassword }) => api.completeReset(token, newPassword)}
  onSuccess={() => router.push("/login")}
/>`,
  },
  {
    id: "cardform", name: "CardForm",
    desc: <>Formulář platební karty (číslo, jméno, platnost, CVC) s formátováním, kontrolou Luhnovým algoritmem a platnosti. Pole jde předvyplnit a zamknout přes <code>lockedFields</code> (zamčená pole se odešlou beze změny). Určený pro ukázkové platby; skutečné karty patří do polí poskytovatele plateb, ne do vlastního formuláře.</>,
    props: ["CardForm"],
    preview: <CardDemo />,
    block: true,
    code: `<CardForm
  defaultValues={{ number: "4242424242424242", name: "Testovací Uživatel", expiry: "12/34", cvc: "123" }}
  lockedFields={["number", "expiry", "cvc"]}   // uživatel smí měnit jen jméno
  onSubmit={async (card) => api.demoPay(card)}
  submitLabel="Zaplatit (demo)"
/>`,
  },
  {
    id: "skiplink", name: "SkipLink",
    desc: "Odkaz „Přeskočit na obsah“ pro klávesnici. Je první na stránce a vidět je jen při fokusu; cíl (`#main-content`) musí na stránce existovat.",
    props: ["SkipLink"], preview: <SkipDemo />,
    code: `<SkipLink />            // v <body> jako první prvek
<main id="main-content">…</main>`,
  },
  {
    id: "languagetoggle", name: "LanguageToggle / LocalizedInput",
    desc: <>Přepínač jazyka a pole pro přeložitelný text. <code>LocalizedInput</code> a <code>LocalizedTextarea</code> drží hodnotu jako <code>{`{ cs, en }`}</code>, edituje se jen aktivní jazyk a u chybějícího překladu upozorní, že se zobrazí výchozí jazyk.</>,
    props: ["LanguageToggle", "LocalizedInput", "LocalizedTextarea"], preview: <LangDemo />, block: true,
    code: `<LanguageToggle value={lang} languages={["cs", "en"]} onChange={setLang} />
<LocalizedInput label="Nadpis" lang={lang} defaultLang="cs" value={title} onChange={setTitle} />`,
  },
  {
    id: "newsletterform", name: "NewsletterForm",
    desc: "Přihlášení k odběru s dvojitým potvrzením: povinný souhlas, skryté pole pro boty (honeypot) a hláška, když server odpovídá pomalu. Nesíťuje; odeslání řeší onSubmit (v ukázce e-mail začínající „chyba“ selže).",
    props: ["NewsletterForm"], preview: <NewsletterDemo />, block: true,
    code: `<NewsletterForm
  onSubmit={({ email, name, website, consent }) => api.subscribe({ email, name, website, consent })}
  privacy={<>Zásady: <a href="/GDPR">GDPR</a></>}
/>`,
  },
];
