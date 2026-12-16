import { redirect } from "next/navigation";
import { currentRole } from "@/lib/auth";
import { store } from "@/lib/store";
import TripApp from "@/components/TripApp";
import { liveWeather } from "@/lib/weather";
import type { Trip } from "@/lib/types";

export const dynamic = "force-dynamic";

function hint(msg: string) {
  if (/SUPABASE_URL|SUPABASE_SERVICE_ROLE_KEY/.test(msg)) return "Vercel 환경 변수에 Supabase 값이 빠졌어요. 넣은 뒤 Redeploy 해 주세요.";
  if (/Invalid API key|JWT|apikey|401|Unauthorized/i.test(msg)) return "Supabase 키가 맞지 않아요. SUPABASE_SERVICE_ROLE_KEY에 Secret key(sb_secret_…) 또는 service_role 키를 넣었는지 확인해 주세요.";
  if (/Could not find the table|does not exist|PGRST205|42P01/i.test(msg)) return "Supabase에 표가 없어요. SQL Editor에서 supabase/schema.sql을 다시 실행해 주세요.";
  if (/permission denied|42501/i.test(msg)) return "Supabase 표 권한이 없어요. 최신 supabase/schema.sql을 SQL Editor에서 다시 실행해 주세요.";
  if (/fetch failed|ENOTFOUND|getaddrinfo/i.test(msg)) return "Supabase 주소에 연결하지 못했어요. SUPABASE_URL이 https://프로젝트ID.supabase.co 형태인지 확인해 주세요.";
  return "아래 내용을 그대로 개발을 도와준 분께 전달해 주세요.";
}

export default async function Page() {
  const role = await currentRole();
  if (!role) redirect("/login");
  let trip: { data: Trip; version: number };
  try {
    trip = await store().getTrip();
  } catch (e) {
    const o = (e && typeof e === "object" ? e : {}) as { message?: string; code?: string; details?: string };
    const msg = [o.code, o.message || String(e), o.details].filter(Boolean).join(" · ");
    console.error("getTrip failed:", e);
    return (
      <main className="band"><div className="wrap card" style={{ maxWidth: 640 }}>
        <h2>데이터를 불러오지 못했어요</h2>
        <p className="lede">{hint(msg)}</p>
        <pre style={{ whiteSpace: "pre-wrap", background: "var(--bg)", padding: 14, borderRadius: 12, fontSize: 14 }}>{msg}</pre>
      </div></main>
    );
  }
  const weather = await liveWeather();
  return <TripApp initial={trip.data} initialVersion={trip.version} role={role} initialWeather={weather} />;
}
