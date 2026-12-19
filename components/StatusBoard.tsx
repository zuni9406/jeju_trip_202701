"use client";
import { useCallback, useEffect, useState } from "react";
import { useTrip } from "./TripApp";
import { Character } from "./Characters";
import { Mascot } from "./Mascot";
import { svOf } from "@/lib/trip";

type Statuses = Record<string, { text: string; at: number }>;
const ME = "jeju-me";

/** 상태메시지를 아직 안 쓴 가족에게 보여줄 캐릭터별 기본 말 */
const DEFAULT: Record<string, string> = {
  food: "귤 몇 개까지 먹을 수 있을까 🍊",
  nature: "숲 냄새 맡으러 갈 준비 완료 🌿",
  act: "몸이 근질근질, 빨리 떠나자! 🌊",
  nw: "안 가본 골목 찾는 중 🧭",
  rest: "벌써부터 낮잠 계획 세우는 중 💤",
  photo: "오늘의 착장 고민 중 📸",
  night: "밤바다 산책 가실 분? 🌙",
};

function ago(t: number) {
  const m = Math.floor((Date.now() - t) / 60000);
  if (m < 1) return "방금";
  if (m < 60) return `${m}분 전`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}시간 전`;
  return `${Math.floor(h / 24)}일 전`;
}

export function StatusBoard() {
  const { S } = useTrip();
  const [st, setSt] = useState<Statuses>({});
  const [me, setMe] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    const r = await fetch("/api/status", { cache: "no-store" }).catch(() => null);
    if (r?.ok) setSt((await r.json()).statuses || {});
  }, []);
  useEffect(() => {
    try { setMe(localStorage.getItem(ME)); } catch { /* 무시 */ }
    load();
    const t = setInterval(() => { if (!document.hidden) load(); }, 60000);
    return () => clearInterval(t);
  }, [load]);

  function open(nick: string, id: string) {
    setEditing(id);
    setDraft(st[id]?.text || "");
    setErr("");
    if (nick !== me) setErr("");
  }
  function iam(nick: string) {
    setMe(nick);
    try { localStorage.setItem(ME, nick); } catch { /* 무시 */ }
  }
  async function save(id: string) {
    setBusy(true);
    const r = await fetch("/api/status", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, text: draft.trim() }) }).catch(() => null);
    if (r?.ok) { setSt((await r.json()).statuses || {}); setEditing(null); }
    else setErr("저장하지 못했어요. 다시 해 볼까요?");
    setBusy(false);
  }

  return (
    <div className="board" aria-label="가족 상태메시지">
      {S.members.map((m) => {
        const ty = svOf(S, m)?.top;
        const s = st[m.id];
        const text = s?.text || (ty ? DEFAULT[ty] : "") || "제주 갈 날만 기다리는 중";
        const mine = m.nick === me;
        return (
          <div className="mate" key={m.id}>
            {editing === m.id ? (
              <div className="bubble edit">
                {mine ? (
                  <form onSubmit={(e) => { e.preventDefault(); save(m.id); }}>
                    <input autoFocus maxLength={40} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="지금 기분이나 생각을 적어요" aria-label={`${m.nick} 상태메시지`} />
                    <div className="bb">
                      <button className="btn" disabled={busy}>{busy ? "저장 중" : "저장"}</button>
                      <button type="button" className="btn ghost" onClick={() => setEditing(null)}>취소</button>
                    </div>
                    <small>{draft.length}/40 · 비우고 저장하면 기본 말로 돌아가요</small>
                    {err && <small className="er2">{err}</small>}
                  </form>
                ) : (
                  <div>
                    <p>이 말풍선은 <b>{m.nick}</b>님만 바꿀 수 있어요.</p>
                    <div className="bb">
                      <button type="button" className="btn" onClick={() => iam(m.nick)}>내가 {m.nick}예요</button>
                      <button type="button" className="btn ghost" onClick={() => setEditing(null)}>닫기</button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button type="button" className={"bubble" + (s?.text ? "" : " dflt")} onClick={() => open(m.nick, m.id)} aria-label={`${m.nick} 상태메시지: ${text}. 눌러서 바꾸기`}>
                <span>{text}</span>
                {s?.text && <small>{ago(s.at)}</small>}
                {mine && <i className="pen" aria-hidden="true">✎</i>}
              </button>
            )}
            <a className="who2" href={`#taste/${m.id}`} aria-label={`${m.nick}의 취향 보기`}>
              {ty ? <Character type={ty} who={m.id} size={64} /> : <Mascot size={56} />}
              <b>{m.nick}{m.role ? <em> · {m.role}</em> : null}</b>
            </a>
          </div>
        );
      })}
    </div>
  );
}
