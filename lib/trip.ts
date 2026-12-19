import type { Member, Trip } from "./types";

/* 취향 테스트 유형 */
export const TH: Record<string, [string, string, string]> = {
  food: ["🍊", "식도락", "#ff8a1f"], nature: ["🌿", "자연힐링", "#3fae6a"], act: ["🏄", "액티비티", "#2f8fe8"],
  nw: ["🧭", "새로운 경험", "#9a5be8"], rest: ["🛌", "휴식", "#e8668f"], photo: ["📸", "감성·인생샷", "#d99a00"], night: ["🌙", "밤의 일탈", "#5b6ee8"],
};
export const CH: Record<string, [string, string, string]> = {
  food: ["🍊", "감귤먹보 하르방", "맛집 레이더 풀가동!"], nature: ["🌲", "숲멍 고사리", "초록 풍경이면 충전 완료"],
  act: ["🐬", "파도타는 돌고래", "가만있으면 몸이 근질근질"], nw: ["🦊", "호기심 탐험 여우", "안 가본 길이 제일 좋아"],
  rest: ["🐢", "느릿 거북이", "제주에서 멍 때리는 게 일정"], photo: ["🦩", "포토제닉 홍학", "손 닿는 곳마다 인생샷!"],
  night: ["🦉", "제주 밤 올빼미", "낮엔 충전, 밤엔 본게임"],
};
export const MOD: Record<string, string> = {
  food: "입맛 까다로운", nature: "초록 덕후", act: "에너지 넘치는", nw: "호기심 가득한", rest: "느긋한", photo: "감성 충만한", night: "밤에 빛나는",
};
export const CATS: Record<string, [string, string]> = {
  food: ["맛집", "#ff7a1a"], cafe: ["카페", "#a8683a"], art: ["미술관", "#6f63e6"], spot: ["명소", "#2a9dc4"], stay: ["숙소", "#c62f43"], air: ["공항", "#8a9aa5"], hospital: ["병원", "#d81b60"],
};
export const cat = (c: string) => CATS[c] || CATS.spot;

export const svOf = (S: Trip, m: Member) => S.survey.find((r) => r.n === (m.sv || m.nick));

export const won = (n: number) => (n ? "₩" + Math.round(n).toLocaleString("ko-KR") : "—");
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export const pd = (s: string) => {
  const a = String(s || "").split("-").map(Number);
  return new Date(a[0] || 2027, (a[1] || 1) - 1, a[2] || 1);
};
const WD = "일월화수목금토";

export type DayInfo = { i: number; d: string; w: string; x: Trip["days"][number] };

export function dayCount(S: Trip) {
  let n = Math.round((pd(S.end).getTime() - pd(S.start).getTime()) / 864e5) + 1;
  if (!(n >= 1)) n = 1;
  return Math.min(n, 10);
}

export function days(S: Trip): DayInfo[] {
  const a = pd(S.start);
  return Array.from({ length: dayCount(S) }, (_, i) => {
    const d = new Date(a);
    d.setDate(a.getDate() + i);
    return { i, d: `${d.getMonth() + 1}월 ${d.getDate()}일`, w: WD[d.getDay()], x: S.days[i] || { title: "", items: [] } };
  });
}

/** 날짜가 늘어나면 빈 날을 채워 둬요. */
export function normalize(S: Trip): Trip {
  const n = dayCount(S);
  while (S.days.length < n) S.days.push({ title: "", items: [] });
  return S;
}

export function todayMidnight() {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  return t;
}

/* 경로 문자열("a.0.b")로 값을 읽고 쓰기 */
export const getP = (o: unknown, p: string): unknown =>
  p.split(".").reduce<unknown>((a, k) => (a == null ? a : (a as Record<string, unknown>)[k]), o);

export function setP(o: Record<string, unknown>, p: string, val: unknown) {
  const ks = p.split(".");
  let a: Record<string, unknown> = o;
  for (let i = 0; i < ks.length - 1; i++) {
    const k = ks[i];
    if (a[k] == null) a[k] = /^\d+$/.test(ks[i + 1]) ? [] : {};
    a = a[k] as Record<string, unknown>;
  }
  a[ks[ks.length - 1]] = val;
}
