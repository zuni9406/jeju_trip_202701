import type { Trip } from "./types";

/**
 * 배포와 함께 한 번만 적용되는 데이터 보충.
 * 비어 있는 칸만 채우고, 가족이 이미 입력한 값은 건드리지 않아요.
 */
type Patch = { id: string; run: (t: Trip) => void };

const fill = <T extends Record<string, string>>(o: T, k: keyof T, v: string) => { if (!o[k]) o[k] = v as T[keyof T]; };

const PATCHES: Patch[] = [
  {
    id: "2026-12-stay-somerset",
    run: (t) => {
      fill(t.stay, "name", "서머셋 제주신화월드");
      fill(t.stay, "addr", "서귀포시 안덕면 제주신화월드 내 (내비: 서머셋 제주신화월드)");
      fill(t.stay, "cin", "1월 11일(월) 15:00부터");
      fill(t.stay, "cout", "1월 14일(목) 11:00까지");
      fill(t.stay, "room", "패밀리 스위트 (기준 성인 5인)");
      if (!t.places.some((p) => p.id === "somerset" || p.n.includes("서머셋"))) {
        t.places.push({
          id: "somerset", n: "서머셋 제주신화월드", c: "stay", lng: 126.3172, lat: 33.3063,
          m: "우리 숙소 · 패밀리 스위트 · 체크인 15:00 / 체크아웃 11:00 · 제주신화월드 리조트 안",
        });
      }
    },
  },
];

/** 적용할 보충이 있으면 바꾼 데이터를, 없으면 null을 돌려줘요. */
export function applyPatches(data: Trip): Trip | null {
  const done = new Set(data.applied || []);
  const todo = PATCHES.filter((p) => !done.has(p.id));
  if (!todo.length) return null;
  const t: Trip = JSON.parse(JSON.stringify(data));
  for (const p of todo) { p.run(t); done.add(p.id); }
  t.applied = [...done];
  return t;
}
