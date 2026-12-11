import { useEffect, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { cssUrl, safeSrc } from "../lib/safe";
import { PauseIcon, PlayIcon } from "./Icons";

const EVENT = "cbb:audiotile:play";

export interface AudioTileLabels {
  play: string;
  pause: string;
  seek: string;
}

export interface AudioTileProps {
  /** Adresa zvukové stopy (http/https nebo relativní cesta). */
  src: string;
  title: string;
  artist?: string;
  /** Obrázek obalu. */
  cover?: string;
  /** `square` = čtvercová dlaždice s obalem na pozadí, `wide` = podélná s malým obalem vlevo. */
  layout?: "square" | "wide";
  /** Maximální šířka čtverce v px. */
  size?: number;
  /** Maximální šířka podélné dlaždice v px. */
  width?: number;
  /** Zaoblení rohů v px. */
  radius?: number;
  /** Texty pro čtečky obrazovky. */
  labels?: Partial<AudioTileLabels>;
  /** Zavolá se při spuštění a pozastavení. */
  onPlayingChange?: (playing: boolean) => void;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

const fmt = (s: number) => {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

/** Přehrávač jedné stopy v dlaždici: čtverec, nebo podélný. Spuštění jedné dlaždice pozastaví ostatní na stránce. */
export function AudioTile({
  src,
  title,
  artist,
  cover,
  layout = "square",
  size = 320,
  width = 640,
  radius = 28,
  labels,
  onPlayingChange,
  className,
}: AudioTileProps) {
  const audio = useRef<HTMLAudioElement>(null);
  const id = useRef(Math.random().toString(36).slice(2));
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const text: AudioTileLabels = { play: "Přehrát", pause: "Pozastavit", seek: "Posun ve stopě", ...labels };

  useEffect(() => {
    const onOther = (e: Event) => {
      if ((e as CustomEvent).detail !== id.current) audio.current?.pause();
    };
    window.addEventListener(EVENT, onOther);
    return () => window.removeEventListener(EVENT, onOther);
  }, []);

  const url = safeSrc(src);
  if (!url) return null;
  const coverUrl = safeSrc(cover);

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) {
      window.dispatchEvent(new CustomEvent(EVENT, { detail: id.current }));
      a.play().catch(() => setPlaying(false));
    } else a.pause();
  };
  const change = (v: boolean) => {
    setPlaying(v);
    onPlayingChange?.(v);
  };

  const controls = (
    <div className="cbb-audiotile__controls">
      <button type="button" className="cbb-audiotile__play" onClick={toggle} aria-label={playing ? text.pause : text.play}>
        {playing ? <PauseIcon size={20} /> : <PlayIcon size={20} />}
      </button>
      <input
        type="range"
        className="cbb-audiotile__seek"
        min={0}
        max={duration || 0}
        step={0.1}
        value={Math.min(time, duration || 0)}
        disabled={!duration}
        aria-label={text.seek}
        onChange={(e) => {
          if (audio.current) audio.current.currentTime = Number(e.target.value);
        }}
      />
      <span className="cbb-audiotile__time">{fmt(time)} / {fmt(duration)}</span>
    </div>
  );

  const element = (
    <audio
      ref={audio}
      src={url}
      preload="none"
      onPlay={() => change(true)}
      onPause={() => change(false)}
      onEnded={() => change(false)}
      onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
      onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
    />
  );

  if (layout === "wide") {
    return (
      <div className={cn("cbb-audiotile cbb-audiotile--wide", className)} style={{ maxWidth: width, borderRadius: radius }}>
        {element}
        <span
          className="cbb-audiotile__cover"
          style={coverUrl ? { backgroundImage: cssUrl(coverUrl) } : undefined}
          aria-hidden="true"
        />
        <div className="cbb-audiotile__body">
          <p className="cbb-audiotile__title">{title}</p>
          {artist && <p className="cbb-audiotile__artist">{artist}</p>}
          {controls}
        </div>
      </div>
    );
  }
  return (
    <div
      className={cn("cbb-audiotile cbb-audiotile--square", className)}
      style={{ maxWidth: size, borderRadius: radius, ...(coverUrl ? { backgroundImage: cssUrl(coverUrl) } : undefined) }}
    >
      {element}
      <div className="cbb-audiotile__body">
        <p className="cbb-audiotile__title">{title}</p>
        {artist && <p className="cbb-audiotile__artist">{artist}</p>}
        {controls}
      </div>
    </div>
  );
}
