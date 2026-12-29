import { filterKey } from "@/lib/tour-filters";

/** By destination name, as a URL key ("Nuwara Eliya" -> "nuwara-eliya") */
export const destinationCoordinates: Record<string, { lat: number; lon: number }> = {
  sigiriya: { lat: 7.957, lon: 80.7603 },
  kandy: { lat: 7.2906, lon: 80.6337 },
  ella: { lat: 6.8667, lon: 81.0466 },
  galle: { lat: 6.0535, lon: 80.221 },
  yala: { lat: 6.372, lon: 81.5183 },
  mirissa: { lat: 5.9483, lon: 80.4589 },
  "nuwara-eliya": { lat: 6.9497, lon: 80.7891 },
  colombo: { lat: 6.9271, lon: 79.8612 },
  trincomalee: { lat: 8.5874, lon: 81.2152 },
  anuradhapura: { lat: 8.3114, lon: 80.4037 },
  polonnaruwa: { lat: 7.9403, lon: 81.0188 },
  pinnawala: { lat: 7.3008, lon: 80.3886 },
  kithulgala: { lat: 6.9897, lon: 80.4178 },
  ambuluwawa: { lat: 7.1617, lon: 80.5475 },
};

const weatherCodeDescriptions: Record<number, string> = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  71: "Slight snow",
  73: "Moderate snow",
  75: "Heavy snow",
  80: "Rain showers",
  81: "Moderate showers",
  82: "Violent showers",
  95: "Thunderstorm",
  96: "Thunderstorm",
  99: "Thunderstorm",
};

export function describeWeatherCode(code: number) {
  return weatherCodeDescriptions[code] ?? "Unknown";
}

/** How many days ahead the forecast service covers, counting today */
const FORECAST_DAYS = 16;
/** Later dates: the same two weeks in each of these many past years */
const PAST_YEARS = 3;
const DAY_MS = 86_400_000;

export interface DestinationWeather {
  /** "forecast" for the chosen day, or "typical" for that time of year when it is too far ahead to forecast */
  kind: "forecast" | "typical";
  /** Daytime high */
  tempC: number;
  description: string;
}

const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Whether `date` (YYYY-MM-DD) is close enough to `today` for a real forecast */
export function isForecastDate(date: string, today: string) {
  const ahead = (Date.parse(date) - Date.parse(today)) / DAY_MS;
  return ahead >= 0 && ahead < FORECAST_DAYS;
}

/** The two weeks around `date` in the most recent past years that are fully recorded */
export function pastWindows(date: string, today: string): { start: string; end: string }[] {
  const [year, month, day] = date.split("-").map(Number);
  const windows: { start: string; end: string }[] = [];
  // Past weather is published a few days late, so leave a week
  const latest = Date.parse(today) - 7 * DAY_MS;
  for (let y = year - 1; windows.length < PAST_YEARS; y--) {
    const middle = Date.UTC(y, month - 1, day);
    if (middle + 7 * DAY_MS <= latest) windows.push({ start: isoDay(middle - 7 * DAY_MS), end: isoDay(middle + 7 * DAY_MS) });
  }
  return windows;
}

/** Average high and how often it rained (1 mm or more) over past days */
export function summariseTypical(days: { high: number | null; rain: number | null }[]): DestinationWeather {
  const highs = days.flatMap((d) => (d.high === null ? [] : [d.high]));
  const rain = days.flatMap((d) => (d.rain === null ? [] : [d.rain]));
  if (highs.length === 0 || rain.length === 0) throw new Error("No past weather available");
  const wet = rain.filter((mm) => mm >= 1).length / rain.length;
  return {
    kind: "typical",
    tempC: Math.round(highs.reduce((sum, high) => sum + high, 0) / highs.length),
    description: wet < 0.25 ? "mostly dry" : wet < 0.6 ? "some rain" : "often rainy",
  };
}

async function getDaily(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Weather request failed");
  return (await res.json()).daily;
}

/** Weather for a destination on a date (YYYY-MM-DD) */
export async function fetchDestinationWeather(name: string, date: string): Promise<DestinationWeather> {
  const coords = destinationCoordinates[filterKey(name)];
  if (!coords) {
    throw new Error("No coordinates available for this destination");
  }
  const today = isoDay(Date.now() + 5.5 * 3_600_000); // Sri Lanka date
  const place = `latitude=${coords.lat}&longitude=${coords.lon}&timezone=Asia%2FColombo`;

  if (isForecastDate(date, today)) {
    const daily = await getDaily(`https://api.open-meteo.com/v1/forecast?${place}&daily=temperature_2m_max,weather_code&start_date=${date}&end_date=${date}`);
    const [high, code] = [daily.temperature_2m_max[0], daily.weather_code[0]];
    if (typeof high === "number" && typeof code === "number") {
      return { kind: "forecast", tempC: Math.round(high), description: describeWeatherCode(code) };
    }
  }

  const years = await Promise.all(
    pastWindows(date, today).map(({ start, end }) =>
      getDaily(`https://archive-api.open-meteo.com/v1/archive?${place}&daily=temperature_2m_max,precipitation_sum&start_date=${start}&end_date=${end}`),
    ),
  );
  return summariseTypical(
    years.flatMap((daily) =>
      (daily.temperature_2m_max as (number | null)[]).map((high, i) => ({ high, rain: daily.precipitation_sum[i] as number | null })),
    ),
  );
}
