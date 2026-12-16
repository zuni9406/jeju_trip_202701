import "server-only";
import type { Weather } from "./types";

// 제주시 (Open-Meteo: 무료, API 키 없음). 1시간 동안 캐시해요.
const URL_ =
  "https://api.open-meteo.com/v1/forecast?latitude=33.4996&longitude=126.5312" +
  "&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m" +
  "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum" +
  "&timezone=Asia%2FSeoul&forecast_days=1&wind_speed_unit=ms";

export function skyOf(code: number): string {
  if (code === 0) return "맑음";
  if (code <= 2) return "구름조금";
  if (code === 3) return "흐림";
  if (code === 45 || code === 48) return "안개";
  if ((code >= 51 && code <= 55) || (code >= 61 && code <= 65) || (code >= 80 && code <= 82)) return "비";
  if (code === 56 || code === 57 || code === 66 || code === 67) return "비/눈";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "눈";
  if (code >= 95) return "뇌우";
  return "";
}

const DIRS = ["북", "북북동", "북동", "동북동", "동", "동남동", "남동", "남남동", "남", "남남서", "남서", "서남서", "서", "서북서", "북서", "북북서"];
export const dirOf = (deg: number) => DIRS[Math.round((((deg % 360) + 360) % 360) / 22.5) % 16];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function parse(j: any): Weather | null {
  const c = j?.current, d = j?.daily;
  if (!c || typeof c.temperature_2m !== "number") return null;
  const n = (x: unknown) => (typeof x === "number" ? Math.round(x) : undefined);
  const pp = d?.precipitation_probability_max?.[0], ps = d?.precipitation_sum?.[0];
  const rain = typeof pp === "number" ? `${pp}%` + (typeof ps === "number" && ps >= 0.5 ? ` · ${Math.round(ps)}mm` : "") : "";
  const m = String(c.time || "").match(/^\d{4}-(\d{2})-(\d{2})T(\d{2})/);
  return {
    temp: n(c.temperature_2m),
    sky: skyOf(Number(c.weather_code)),
    hi: n(d?.temperature_2m_max?.[0]),
    lo: n(d?.temperature_2m_min?.[0]),
    rain,
    wind: typeof c.wind_speed_10m === "number" ? `${dirOf(c.wind_direction_10m ?? 0)}풍 ${Math.round(c.wind_speed_10m)}m/s` : "",
    hum: typeof c.relative_humidity_2m === "number" ? `${Math.round(c.relative_humidity_2m)}%` : "",
    at: m ? `${+m[1]}월 ${+m[2]}일 ${+m[3]}시` : "",
    src: "Open-Meteo",
  };
}

export async function liveWeather(): Promise<Weather | null> {
  try {
    const r = await fetch(URL_, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) });
    if (!r.ok) return null;
    return parse(await r.json());
  } catch {
    return null;
  }
}
