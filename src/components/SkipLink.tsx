import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn";

export interface SkipLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  /** Kotva cíle, výchozí `#main-content`; prvek s tímto `id` musí na stránce být. */
  href?: string;
  children?: ReactNode;
}

/** Odkaz „Přeskočit na obsah“: první tabovatelný prvek stránky, vidět je jen při fokusu. Klávesnicový uživatel tak neprochází celé menu na každé stránce. */
export function SkipLink({ href = "#main-content", children = "Přeskočit na obsah", className, ...rest }: SkipLinkProps) {
  return (
    <a href={href} className={cn("cbb-skiplink", className)} {...rest}>
      {children}
    </a>
  );
}
