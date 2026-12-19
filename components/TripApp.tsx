"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Role, Trip, Weather } from "@/lib/types";
import { normalize, setP, getP } from "@/lib/trip";
import { Mascot } from "./Mascot";
import { CrayonDefs } from "./Scene";
import { Home, Taste, MapView, Plan, Move, Book, Money } from "./views";
import { Log } from "./Log";

const VIEWS = ["home", "taste", "map", "plan", "move", "book", "money", "log"] as const;
export type View = (typeof VIEWS)[number];
const TAB_NAMES: Record<View, string> = { home: "홈", taste: "취향", map: "지도", plan: "일정", move: "항공·이동", book: "예약", money: "경비", log: "기록" };
const DRAFT = "jeju-draft";

type Ctx = {
  S: Trip;
  live: Weather | null;
  role: Role;
  edit: boolean;
  update: (path: string, val: unknown) => void;
  listAct: (path: string, act: "add" | "del" | "up" | "down", i: number, make?: () => unknown) => void;
  toast: (m: string) => void;
  go: (v: View) => void;
  day: number; setDay: (d: number) => void;
  /** #taste/m3 처럼 해시 뒤에 붙은 대상 (예: 가족 id) */
  focus: string | null;
  mapSel: string | null; setMapSel: (id: string | null) => void;
  pinIdx: number; setPinIdx: (i: number) => void;
};
const TripCtx = createContext<Ctx | null>(null);
export const useTrip = () => {
  const c = useContext(TripCtx);
  if (!c) throw new Error("TripCtx 없음");
  return c;
};

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

export default function TripApp({ initial, initialVersion, role, initialWeather }: { initial: Trip; initialVersion: number; role: Role; initialWeather: Weather | null }) {
  const [live, setLive] = useState<Weather | null>(initialWeather);
  /* 열어 둔 화면도 30분마다 날씨를 새로 받아요 (서버는 1시간 캐시) */
  useEffect(() => {
    const t = setInterval(async () => {
      if (document.hidden) return;
      const r = await fetch("/api/weather", { cache: "no-store" }).catch(() => null);
      if (r && r.ok) { const j = await r.json(); if (j.weather) setLive(j.weather); }
    }, 30 * 60 * 1000);
    return () => clearInterval(t);
  }, []);
  const [saved, setSaved] = useState<Trip>(() => normalize(clone(initial)));
  const [version, setVersion] = useState(initialVersion);
  const [S, setS] = useState<Trip>(() => normalize(clone(initial)));
  const [edit, setEdit] = useState(false);
  const [cur, setCur] = useState<View>("home");
  const [focus, setFocus] = useState<string | null>(null);
  const [day, setDay] = useState(0);
  const [mapSel, setMapSel] = useState<string | null>(null);
  const [pinIdx, setPinIdx] = useState(-1);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const tT = useRef<ReturnType<typeof setTimeout>>(undefined);

  const toast = useCallback((m: string) => {
    setMsg(m);
    clearTimeout(tT.current);
    tT.current = setTimeout(() => setMsg(""), 3200);
  }, []);

  const dirty = useMemo(() => JSON.stringify(S) !== JSON.stringify(saved), [S, saved]);

  /* 해시 라우팅 */
  useEffect(() => {
    const route = () => {
      const [h, arg] = location.hash.slice(1).split("/") as [View, string | undefined];
      setCur(VIEWS.includes(h) ? h : "home");
      setFocus(arg ? decodeURIComponent(arg) + "#" + Date.now() : null);
      if (VIEWS.includes(h) && !arg) window.scrollTo(0, 0);
    };
    route();
    window.addEventListener("hashchange", route);
    return () => window.removeEventListener("hashchange", route);
  }, []);
  const go = useCallback((v: View) => { location.hash = v; }, []);

  /* 저장 안 한 편집 내용 복구 */
  useEffect(() => {
    if (role !== "editor") return;
    try {
      const dr = JSON.parse(localStorage.getItem(DRAFT) || "null");
      if (dr && dr.v && JSON.stringify(dr) !== JSON.stringify(saved)) {
        setS(normalize(dr));
        setEdit(true);
        toast("저장하지 않은 변경사항을 불러왔어요. 저장하거나 되돌릴 수 있어요");
      }
    } catch { /* 무시 */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (role !== "editor") return;
    try { dirty ? localStorage.setItem(DRAFT, JSON.stringify(S)) : localStorage.removeItem(DRAFT); } catch { /* 무시 */ }
  }, [S, dirty, role]);

  /* 다른 가족이 저장한 내용 가져오기 (편집 중이 아닐 때만) */
  useEffect(() => {
    if (edit || dirty) return;
    const t = setInterval(async () => {
      const r = await fetch("/api/trip", { cache: "no-store" }).catch(() => null);
      if (!r || !r.ok) return;
      const j = await r.json();
      if (j.version !== version) {
        setVersion(j.version);
        setSaved(normalize(clone(j.data)));
        setS(normalize(clone(j.data)));
      }
    }, 30000);
    return () => clearInterval(t);
  }, [edit, dirty, version]);

  useEffect(() => { document.title = S.title || "제주 가족여행"; }, [S.title]);

  const update = useCallback((path: string, val: unknown) => {
    setS((prev) => {
      const n = clone(prev);
      setP(n as unknown as Record<string, unknown>, path, val);
      return normalize(n);
    });
  }, []);

  const listAct = useCallback((path: string, act: "add" | "del" | "up" | "down", i: number, make?: () => unknown) => {
    setS((prev) => {
      const n = clone(prev);
      const arr = getP(n, path);
      if (!Array.isArray(arr)) return prev;
      if (act === "add" && make) arr.push(make());
      else if (act === "del") arr.splice(i, 1);
      else if (act === "up" && i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
      else if (act === "down" && i < arr.length - 1) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
      return n;
    });
    if (act === "del") setPinIdx(-1);
  }, []);

  async function save() {
    setSaving(true);
    try {
      const r = await fetch("/api/trip", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: S, baseVersion: version }) });
      const j = await r.json().catch(() => ({}));
      if (r.status === 409) toast("다른 곳에서 먼저 저장됐어요. 되돌리기 후 새로 고침해서 다시 고쳐 주세요");
      else if (!r.ok) toast("저장하지 못했어요: " + (j.error || r.status));
      else {
        setVersion(j.version);
        setSaved(clone(S));
        toast("저장했어요. 가족 모두에게 반영돼요");
      }
    } catch {
      toast("저장하지 못했어요. 인터넷 연결을 확인해 주세요");
    }
    setSaving(false);
  }

  function undo() {
    setS(clone(saved));
    setPinIdx(-1);
    toast("마지막 저장 상태로 되돌렸어요");
  }

  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    location.href = "/login";
  }

  const ctx: Ctx = { S, live, focus, role, edit, update, listAct, toast, go, day, setDay, mapSel, setMapSel, pinIdx, setPinIdx };
  const View = { home: Home, taste: Taste, map: MapView, plan: Plan, move: Move, book: Book, money: Money, log: Log }[cur];
  const editable = !["taste", "log"].includes(cur);

  return (
    <TripCtx.Provider value={ctx}>
      <CrayonDefs />
      <nav>
        <div className="wrap">
          <a className="brand" href="#home"><Mascot size={30} /><span>{S.brand}</span></a>
          <div className="tabs">
            {VIEWS.map((v) => (
              <a key={v} href={"#" + v} className={v === cur ? "on" : ""} aria-current={v === cur ? "page" : undefined}>{TAB_NAMES[v]}</a>
            ))}
          </div>
          <button className="out" onClick={logout}>나가기</button>
        </div>
      </nav>

      <main><View /></main>

      <footer className="band">{S.title} · {S.start.replace(/-/g, ". ")} – {S.end.slice(5).replace("-", ". ")}</footer>

      {role === "editor" && (
        <div id="ebar">
          <button className="btn ghost" onClick={() => {
            const on = !edit;
            setEdit(on);
            setPinIdx(-1);
            if (on && !editable) toast("홈, 지도, 일정, 항공·이동, 예약, 경비 탭에서 내용을 고칠 수 있어요");
          }}>{edit ? "편집 끝내기" : "편집 모드"}</button>
          {(edit || dirty) && <span>{dirty ? "저장 안 된 변경 있음" : "편집 중"}</span>}
          {dirty && <button className="btn" onClick={save} disabled={saving}>{saving ? "저장 중…" : "저장하기"}</button>}
          {dirty && <button className="btn ghost" onClick={undo}>되돌리기</button>}
        </div>
      )}
      {msg && <div id="toast" role="status">{msg}</div>}
    </TripCtx.Provider>
  );
}
