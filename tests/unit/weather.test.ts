import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchDestinationWeather, isForecastDate, pastWindows, summariseTypical } from "@/lib/weather";

describe("weather for a chosen date", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("forecasts today and the next 15 days only", () => {
    expect(isForecastDate("2026-12-29", "2026-12-29")).toBe(true);
    expect(isForecastDate("2027-01-13", "2026-12-29")).toBe(true);
    expect(isForecastDate("2027-01-14", "2026-12-29")).toBe(false);
    expect(isForecastDate("2026-12-28", "2026-12-29")).toBe(false);
  });

  it("uses only years that are already recorded", () => {
    expect(pastWindows("2027-03-23", "2026-12-29")).toEqual([
      { start: "2026-03-16", end: "2026-03-30" },
      { start: "2025-03-16", end: "2025-03-30" },
      { start: "2024-03-16", end: "2024-03-30" },
    ]);
    // December 2027: December 2026 is not finished yet
    expect(pastWindows("2027-12-25", "2026-12-29")[0]).toEqual({ start: "2025-12-18", end: "2026-01-01" });
  });

  it("describes how often it rains", () => {
    const days = (wet: number) => Array.from({ length: 10 }, (_, i) => ({ high: 30, rain: i < wet ? 5 : 0 }));
    expect(summariseTypical(days(1))).toEqual({ kind: "typical", tempC: 30, description: "mostly dry" });
    expect(summariseTypical(days(4)).description).toBe("some rain");
    expect(summariseTypical(days(8)).description).toBe("often rainy");
    expect(() => summariseTypical([{ high: null, rain: null }])).toThrow();
  });

  it("asks for the forecast of the chosen day, or past weather for later dates", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-28T20:00:00Z"), toFake: ["Date"] }); // already 29 December in Sri Lanka
    const fetchMock = vi.fn(async (url: string) =>
      Response.json({ daily: url.includes("archive") ? { temperature_2m_max: [32, 34], precipitation_sum: [0, 0] } : { temperature_2m_max: [27.8], weather_code: [80] } }),
    );
    vi.stubGlobal("fetch", fetchMock);

    expect(await fetchDestinationWeather("Kandy", "2027-01-13")).toEqual({ kind: "forecast", tempC: 28, description: "Rain showers" });
    expect(fetchMock.mock.calls[0][0]).toContain("start_date=2027-01-13&end_date=2027-01-13");

    fetchMock.mockClear();
    expect(await fetchDestinationWeather("Nuwara Eliya", "2027-03-23")).toEqual({ kind: "typical", tempC: 33, description: "mostly dry" });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
