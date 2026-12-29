/** The places listed inside an itinerary stop: one per line, with any typed "-" or "•" bullets removed. */
export function subStopLines(value: string | undefined): string[] {
  return (value ?? "")
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*[-–•*]\s*/, "").trim())
    .filter(Boolean);
}
