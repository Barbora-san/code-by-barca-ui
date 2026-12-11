import { useMemo } from "react";
import {
  AudioTile, Countdown, COUNTDOWN_LABELS_EN, ExpandableCards, ImageAccordion, ImageGallery, LogoStrip,
} from "../../src";
import { Col } from "../ui";
import { img } from "../img";
import type { Doc } from "./types";

/** Krátký tón jako WAV (blob), aby ukázka přehrávače fungovala bez sítě. */
function useDemoTone(): string {
  return useMemo(() => {
    if (typeof window === "undefined") return "";
    const rate = 8000, seconds = 8, n = rate * seconds;
    const buf = new ArrayBuffer(44 + n * 2);
    const v = new DataView(buf);
    const w = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true);
    v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) {
      const f = 220 + 110 * Math.floor(i / rate / 2);
      v.setInt16(44 + i * 2, Math.sin((2 * Math.PI * f * i) / rate) * 3000, true);
    }
    return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
  }, []);
}

const SHOTS = [
  { src: img("Návrh", 800, 600, 48), alt: "Návrh", title: "Návrh", text: "První skica" },
  { src: img("Web", 800, 600, 200), alt: "Web", title: "Web", text: "Hotová stránka" },
  { src: img("Aplikace", 800, 600, 320), alt: "Aplikace", title: "Aplikace", text: "Mobilní verze" },
  { src: img("Logo", 800, 600, 120), alt: "Logo", title: "Logo", text: "Značka" },
  { src: img("Plakát", 800, 600, 20), alt: "Plakát", title: "Plakát", text: "Tisk" },
  { src: img("Foto", 800, 600, 260), alt: "Foto", title: "Foto", text: "Reportáž" },
];

function CountdownDemo() {
  const target = useMemo(() => new Date(Date.now() + 3 * 86_400_000 + 4 * 3_600_000 + 25 * 60_000), []);
  return (
    <Col gap={24}>
      <Countdown target={target} title="Do spuštění zbývá" />
      <Countdown target={target} title="Launch in" labels={COUNTDOWN_LABELS_EN} showSeconds={false} />
      <Countdown target={new Date(Date.now() - 1000)} title="Hotovo" completed="Spuštěno 🎉" />
    </Col>
  );
}

function AccordionDemo() {
  return (
    <div style={{ width: "100%" }}>
      <ImageAccordion
        height={300}
        items={SHOTS.slice(0, 4).map((s, i) => ({ id: i, src: s.src, alt: s.alt, title: s.title, text: s.text, href: i === 1 ? "#web" : undefined }))}
      />
    </div>
  );
}

function AudioDemo() {
  const src = useDemoTone();
  return (
    <Col gap={20}>
      <AudioTile src={src} title="Ukázková stopa" artist="Code by Barca" cover={img("♪", 600, 600, 48)} size={280} />
      <AudioTile src={src} title="Podélná dlaždice" artist="Code by Barca" cover={img("♪", 300, 300, 200)} layout="wide" />
    </Col>
  );
}

const CARDS = [
  { id: "a", icon: "🔒", title: "Zabezpečení", preview: "Hesla, relace a ochrana účtů", content: "Hesla se ukládají jako hash, relace jsou krátké a obnovují se bezpečně na serveru." },
  { id: "b", icon: "⚡", title: "Rychlost", preview: "Statické stránky a cache", content: "Obsah se generuje předem a obnovuje se jen po změně v administraci." },
  { id: "c", icon: "♿", title: "Přístupnost", preview: "Klávesnice a čtečky", content: "Všechny ovládací prvky jdou použít klávesnicí a mají popisky pro čtečky obrazovky." },
];

export const BLOCK_DOCS: Doc[] = [
  {
    id: "countdown", name: "Countdown",
    desc: <>Odpočet do data: dlaždice se dny, hodinami, minutami a sekundami. Čas se počítá až po připojení v prohlížeči (shoduje se s vykreslením na serveru). Po konci ukáže <code>completed</code>, jinak zmizí. Pro vlastní vzhled je k dispozici hook <code>useCountdown</code>.</>,
    props: ["Countdown"], preview: <CountdownDemo />, block: true,
    code: `<Countdown target="2026-12-31T20:00" title="Do silvestra zbývá" />
<Countdown target={date} labels={COUNTDOWN_LABELS_EN} showSeconds={false} />
<Countdown target={date} completed="Spuštěno 🎉" onComplete={() => confetti()} />

// vlastní vzhled
const { remaining, done } = useCountdown(date);`,
  },
  {
    id: "imageaccordion", name: "ImageAccordion",
    desc: "Řada obrázků, z nichž jeden je rozbalený (s nadpisem a textem) a ostatní jsou úzké proužky. Rozbalení najetím, kliknutím nebo zaostřením klávesnicí. Na úzkém displeji jsou panely pod sebou.",
    props: ["ImageAccordion"], preview: <AccordionDemo />, block: true,
    code: `<ImageAccordion
  height={420}
  trigger="hover"       // nebo "click"
  items={[
    { src: "/a.jpg", alt: "Návrh", title: "Návrh", text: "První skica" },
    { src: "/b.jpg", alt: "Web", title: "Web", href: "/projekty/web" },
  ]}
/>`,
  },
  {
    id: "imagegallery", name: "ImageGallery",
    desc: "Mřížka obrázků s překryvem (nadpis a text při najetí nebo zaostření). Klik otevře celoobrazovkový prohlížeč s šipkami a Escape. Na dotykových zařízeních je překryv vždy vidět.",
    props: ["ImageGallery"], preview: <div style={{ width: "100%" }}><ImageGallery items={SHOTS} columns={3} aspect="4 / 3" /></div>, block: true,
    code: `<ImageGallery
  columns={3}
  aspect="4 / 3"
  items={[{ src: "/a.jpg", alt: "Návrh", title: "Návrh", text: "První skica" }]}
/>`,
  },
  {
    id: "audiotile", name: "AudioTile",
    desc: <>Přehrávač jedné stopy v dlaždici: čtvercové s obalem na pozadí, nebo podélné s obalem vlevo. Spuštěním jedné dlaždice se ostatní na stránce pozastaví. Texty pro čtečky jdou přeložit přes <code>labels</code>.</>,
    props: ["AudioTile"], preview: <AudioDemo />, block: true,
    code: `<AudioTile src="/stopa.mp3" title="Název" artist="Autor" cover="/obal.jpg" />
<AudioTile src="/stopa.mp3" title="Název" layout="wide" width={640} />`,
  },
  {
    id: "expandablecards", name: "ExpandableCards",
    desc: <>Rozbalovací karty ve stylu oznámení: ikona, nadpis a náhled; po kliknutí se plynule otevře obsah. Režim <code>single</code> drží otevřenou jednu kartu, <code>multiple</code> libovolně.</>,
    props: ["ExpandableCards"], preview: <div style={{ width: "100%", maxWidth: 520 }}><ExpandableCards items={CARDS.map((c) => ({ id: c.id, icon: c.icon, title: c.title, preview: c.preview, content: c.content }))} defaultOpen={["a"]} /></div>, block: true,
    code: `<ExpandableCards
  mode="single"
  defaultOpen={["a"]}
  items={[{ id: "a", icon: "🔒", title: "Zabezpečení", preview: "Hesla a relace", content: "…" }]}
/>`,
  },
  {
    id: "logostrip", name: "LogoStrip",
    desc: <>Pás log (technologie, partneři): černobílá, barva se vrátí při najetí. Pro nekonečný posun použij <code>Marquee</code>.</>,
    props: ["LogoStrip"], preview: <LogoStrip items={["React", "Next", "Python", "Mongo", "Vite"].map((n, i) => ({ src: img(n, 160, 80, i * 60), alt: n }))} height={36} />, block: true,
    code: `<LogoStrip height={40} grayscale items={[{ src: "/react.svg", alt: "React", href: "https://react.dev" }]} />`,
  },
];
