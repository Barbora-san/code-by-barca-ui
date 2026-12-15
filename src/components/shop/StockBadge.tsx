import { Badge } from "../Badge";

export interface StockBadgeLabels {
  /** Text, když je skladem. */
  inStock?: string;
  /** Text při nízké zásobě; dostane počet kusů. */
  low?: (stock: number) => string;
  /** Text, když je vyprodáno. */
  out?: string;
  /** Text, když je zboží na objednávku (`stock` je `null`). */
  onDemand?: string;
}

export interface StockBadgeProps {
  /** Počet kusů skladem; `null` = vždy dostupné / na objednávku. */
  stock: number | null;
  /** Do kolika kusů se zásoba považuje za nízkou. */
  lowThreshold?: number;
  /** Překlad textů – výchozí je čeština. */
  labels?: StockBadgeLabels;
  /** Vlastní CSS třída přidaná ke kořenovému prvku. */
  className?: string;
}

/** Štítek dostupnosti: skladem, poslední kusy, vyprodáno. */
export function StockBadge({ stock, lowThreshold = 5, labels = {}, className }: StockBadgeProps) {
  const L = { inStock: "Skladem", low: (n: number) => `Poslední kusy (${n})`, out: "Vyprodáno", onDemand: "Na objednávku", ...labels };
  if (stock === null) return <Badge variant="info" dot className={className}>{L.onDemand}</Badge>;
  const n = Math.max(0, Math.floor(stock));
  if (n === 0) return <Badge variant="destructive" dot className={className}>{L.out}</Badge>;
  if (n <= lowThreshold) return <Badge variant="warning" dot className={className}>{L.low(n)}</Badge>;
  return <Badge variant="success" dot className={className}>{L.inStock}</Badge>;
}
