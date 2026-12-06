/** Text chyby z výjimky: podporuje odpověď ve tvaru axios (`response.data.detail`) i běžné `Error.message`. */
export function errorText(cause: unknown, fallback: string): string {
  const c = cause as { response?: { data?: { detail?: unknown } }; message?: unknown } | null | undefined;
  const detail = c?.response?.data?.detail;
  if (typeof detail === "string" && detail) return detail;
  if (typeof c?.message === "string" && c.message) return c.message;
  return fallback;
}
