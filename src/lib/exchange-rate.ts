/** Free daily rates; their terms ask for a link, which CurrencyNote in the footer shows */
const RATES_URL = "https://open.er-api.com/v6/latest/USD";
const SIX_HOURS = 6 * 60 * 60;

/** The LKR rate from the service's reply, or null if it is missing or clearly wrong */
export function readLkrRate(body: unknown): number | null {
  const rate = (body as { rates?: { LKR?: unknown } } | null)?.rates?.LKR;
  return typeof rate === "number" && rate >= 100 && rate <= 1000 ? rate : null;
}

/** How many Sri Lankan rupees one US dollar buys. Null when unavailable: the site then shows USD only. */
export async function getLkrRate(): Promise<number | null> {
  try {
    const res = await fetch(RATES_URL, { next: { revalidate: SIX_HOURS }, signal: AbortSignal.timeout(5000) });
    return res.ok ? readLkrRate(await res.json()) : null;
  } catch {
    return null;
  }
}
