import { useState } from "react";
import { AuditLogList, MediaLibrary, OutboxQueue, SessionList, VersionHistory, type OutboxItem, type SessionItem } from "../../src";
import { img } from "../img";
import type { Doc } from "./types";

const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString();

function SessionsDemo() {
  const [list, setList] = useState<SessionItem[]>([
    { id: "a", is_current: true, user_agent: "Mozilla/5.0 (Windows NT 10.0) Chrome/120 Safari/537", last_used_at: ago(1), created_at: ago(300) },
    { id: "b", user_agent: "Mozilla/5.0 (iPhone) Safari/604", last_used_at: ago(120), created_at: ago(5000) },
    { id: "c", user_agent: "Mozilla/5.0 (X11; Linux) Firefox/121", last_used_at: ago(2000), created_at: ago(9000) },
  ]);
  return <div style={{ width: "100%", maxWidth: 640 }}><SessionList sessions={list}
    onRevoke={async (id) => { await new Promise((r) => setTimeout(r, 300)); setList((l) => l.filter((s) => s.id !== id)); }}
    onRevokeOthers={async () => { await new Promise((r) => setTimeout(r, 300)); setList((l) => l.filter((s) => s.is_current)); }} /></div>;
}

function MediaDemo() {
  const [items, setItems] = useState(["Logo", "Banner", "Autor", "Mapa"].map((n, i) => ({ id: String(i), name: `${n.toLowerCase()}.png`, url: img(n, 200, 200, i * 70), size: 120_000 * (i + 1), alt: n })));
  return <div style={{ width: "100%" }}><MediaLibrary items={items} multiple usedBytes={1_200_000} limitBytes={2_000_000} onDelete={(it) => setItems((l) => l.filter((x) => x.id !== it.id))} /></div>;
}

function OutboxDemo() {
  const [items, setItems] = useState<OutboxItem[]>([
    { id: "1", to: "j***@example.com", subject: "Obnova hesla", status: "failed", attempts: 3, last_error: "Poskytovatel vrátil 503" },
    { id: "2", to: "a***@example.com", subject: "Vítejte", status: "pending", attempts: 1, next_attempt_at: ago(-5) },
    { id: "3", to: "m***@example.com", subject: "Potvrzení objednávky", status: "sent", attempts: 1, sent_at: ago(60) },
  ]);
  return <div style={{ width: "100%", maxWidth: 720 }}><OutboxQueue items={items} onRetry={(it) => setItems((l) => l.map((x) => (x.id === it.id ? { ...x, status: "pending", next_attempt_at: ago(-1) } : x)))} /></div>;
}

export const ADMIN_DOCS: Doc[] = [
  {
    id: "sessionlist", name: "SessionList", block: true, props: ["SessionList"],
    desc: <>Přihlášená zařízení s odhlášením jedné relace nebo „odhlásit všude jinde“. Zobrazuje jen to, co vrátí backend (v Pythonu <code>barca_utils.authentication.sessions.management</code>).</>,
    preview: <SessionsDemo />,
    code: `<SessionList sessions={sessions} onRevoke={(id) => api.revoke(id)} onRevokeOthers={() => api.revokeOthers()} />`,
  },
  {
    id: "auditloglist", name: "AuditLogList", block: true, props: ["AuditLogList"],
    desc: "Přehled auditních záznamů s hledáním a filtrem výsledku. Obsah záznamů se vykresluje jako text.",
    preview: <div style={{ width: "100%" }}><AuditLogList entries={[
      { id: "1", at: ago(5), actor: "admin", action: "login.success", outcome: "success" },
      { id: "2", at: ago(30), actor: "admin", action: "article.publish", target: "Nový web", outcome: "success" },
      { id: "3", at: ago(90), actor: "neznámý", action: "login.failed", detail: "IP 203.0.113.x", outcome: "denied" },
      { id: "4", at: ago(200), actor: "system", action: "backup.run", outcome: "error", detail: "Vypršel čas" },
    ]} describeAction={(a) => ({ "login.success": "Přihlášení", "login.failed": "Neúspěšné přihlášení", "article.publish": "Publikace článku", "backup.run": "Záloha" } as Record<string, string>)[a] ?? a} /></div>,
    code: `<AuditLogList entries={entries} describeAction={(a) => labels[a] ?? a} pageSize={25} />`,
  },
  {
    id: "versionhistory", name: "VersionHistory", block: true, props: ["VersionHistory"],
    desc: "Historie verzí obsahu s řádkovým porovnáním proti aktuální verzi a obnovením. Ukládání nové verze řeší hostitel.",
    preview: <div style={{ width: "100%" }}><VersionHistory onRestore={() => {}} versions={[
      { id: "3", at: ago(10), author: "admin", note: "Úprava úvodu", text: "# O mně\nJsem vývojářka.\nMiluju bezpečné weby.\nKontakt: web" },
      { id: "2", at: ago(2000), author: "admin", note: "První verze", text: "# O mně\nJsem vývojářka.\nKontakt: web" },
      { id: "1", at: ago(9000), author: "admin", text: "# O mně" },
    ]} /></div>,
    code: `<VersionHistory versions={versions} onRestore={(v) => save(v.text)} />`,
  },
  {
    id: "medialibrary", name: "MediaLibrary", block: true, props: ["MediaLibrary"],
    desc: "Správa nahraných souborů: mřížka náhledů, výběr, mazání s potvrzením a ukazatel kvóty.",
    preview: <MediaDemo />, code: `<MediaLibrary items={items} usedBytes={used} limitBytes={limit} multiple onDelete={(it) => api.remove(it.id)} />`,
  },
  {
    id: "outboxqueue", name: "OutboxQueue", block: true, props: ["OutboxQueue"],
    desc: "Fronta odchozích e-mailů se stavy a opakováním neúspěšných zpráv.",
    preview: <OutboxDemo />, code: `<OutboxQueue items={items} onRetry={(it) => api.retry(it.id)} />`,
  },
];
