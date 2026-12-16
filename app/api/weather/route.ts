import { json, need } from "@/lib/api";
import { liveWeather } from "@/lib/weather";

export async function GET() {
  const r = await need("family");
  if (typeof r !== "string") return r;
  return json({ weather: await liveWeather() });
}
