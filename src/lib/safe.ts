/** Povolí jen adresy bez spustitelného schématu (javascript:, data: apod.). Vrací `undefined`, když adresa není bezpečná. */
export function safeHref(href?: string | null): string | undefined {
  if (typeof href !== "string") return undefined;
  const v = href.trim();
  if (!v) return undefined;
  if (/^(?:https?:|mailto:|tel:)/i.test(v)) return v;
  if (/^(?:\/(?!\/)|#|\.{1,2}\/)/.test(v)) return v;
  return undefined;
}

/**
 * Adresa obrázku nebo zvuku pro `src`: http(s), relativní cesty, `blob:` a obrázky jako `data:image/…`
 * (png, jpeg, gif, webp, avif, svg). Cokoli jiného (`javascript:`, `data:text/html` apod.) se zahodí.
 */
export function safeSrc(src?: string | null): string | undefined {
  if (typeof src !== "string") return undefined;
  const v = src.trim();
  if (!v) return undefined;
  if (/^https?:\/\//i.test(v)) return v;
  if (/^blob:/i.test(v)) return v;
  if (/^data:image\/(?:png|jpe?g|gif|webp|avif|svg\+xml)[;,]/i.test(v)) return v;
  if (/^(?:\/(?!\/)|\.{1,2}\/)/.test(v)) return v;
  return undefined;
}

/** Bezpečně zapíše adresu do CSS `url(...)` (uvozovky a zpětná lomítka se escapují). */
export function cssUrl(src: string): string {
  return `url(${JSON.stringify(src)})`;
}
