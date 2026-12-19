"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTrip } from "./TripApp";
import { Mascot } from "./Mascot";
import { Character } from "./Characters";
import { svOf } from "@/lib/trip";
import { days, pd, todayMidnight } from "@/lib/trip";
import type { Post } from "@/lib/types";

const ME = "jeju-me";

function shrink(file: File): Promise<Blob> {
  return new Promise((res) => {
    const im = new Image(), u = URL.createObjectURL(file);
    im.onload = () => {
      const k = Math.min(1, 1600 / Math.max(im.width, im.height));
      const c = document.createElement("canvas");
      c.width = Math.round(im.width * k);
      c.height = Math.round(im.height * k);
      c.getContext("2d")!.drawImage(im, 0, 0, c.width, c.height);
      c.toBlob((b) => res(b || file), "image/jpeg", 0.85);
      URL.revokeObjectURL(u);
    };
    im.onerror = () => res(file);
    im.src = u;
  });
}

const fmt = (t: number) => {
  const d = new Date(t);
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

export function Log() {
  const { S } = useTrip();
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [err, setErr] = useState("");
  const [me, setMe] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [who, setWho] = useState("전체");
  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/posts", { cache: "no-store" });
      if (r.status === 401) { location.href = "/login"; return; }
      if (!r.ok) throw new Error();
      setPosts((await r.json()).posts);
      setErr("");
    } catch {
      setErr("기록을 불러오지 못했어요. 잠시 후 다시 열어 주세요.");
    }
  }, []);
  useEffect(() => {
    try { setMe(localStorage.getItem(ME)); } catch { /* 무시 */ }
    load();
    const t = setInterval(() => { if (!document.hidden) load(); }, 15000);
    return () => clearInterval(t);
  }, [load]);
  const pickMe = (m: string) => { setMe(m); try { localStorage.setItem(ME, m); } catch { /* 무시 */ } };

  const list = (posts || []).filter((p) => who === "전체" || p.who === who);
  return (
    <section className="band"><div className="wrap">
      <div className="logtop">
        <div>
          <h2>우리의 여행 기록</h2>
          <p className="lede">다녀온 곳, 먹은 것, 좋았던 순간을 사진과 귤 별점으로 남겨요. 여행 중에도 서로의 기록을 바로 보고, 다녀온 뒤에도 그대로 남아요.</p>
        </div>
        {!open && <button className="btn" onClick={() => setOpen(true)}>기록 남기기</button>}
      </div>
      {posts === null && !err && <div className="msg">기록을 불러오는 중이에요…</div>}
      {err && <div className="msg">{err}</div>}
      {open && <Compose me={me} pickMe={pickMe} onClose={() => setOpen(false)} onDone={() => { setOpen(false); load(); }} />}
      {!!posts?.length && (
        <div className="filters">
          {["전체", ...S.members.map((m) => m.nick)].map((m) => <button key={m} className="chip" aria-pressed={m === who} onClick={() => setWho(m)}>{m}</button>)}
        </div>
      )}
      <div className="feed">
        {posts && !posts.length ? (
          <div className="empty" style={{ columnSpan: "all" }}>
            <Mascot size={72} />
            <h3 style={{ color: "var(--ink)", marginTop: 8 }}>첫 기록을 기다리고 있어요</h3>
            <p style={{ margin: "8px 0 0" }}>여행 중 찍은 사진 한 장, 맛있었던 메뉴 한 줄이면 충분해요.</p>
          </div>
        ) : list.map((p) => <PostCard key={p.id} p={p} me={me} reload={load} />)}
      </div>
    </div></section>
  );
}

function Compose({ me, pickMe, onClose, onDone }: { me: string | null; pickMe: (m: string) => void; onClose: () => void; onDone: () => void }) {
  const { S } = useTrip();
  const D = days(S);
  const [day, setDay] = useState(() => {
    const diff = Math.round((pd(S.start).getTime() - todayMidnight().getTime()) / 864e5);
    return Math.min(D.length - 1, Math.max(0, -diff));
  });
  const [pv, setPv] = useState(S.places[0]?.id || "_");
  const [free, setFree] = useState("");
  const [rate, setRate] = useState(0);
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const urls = useRef<string[]>([]);
  const [thumbs, setThumbs] = useState<string[]>([]);
  useEffect(() => {
    urls.current.forEach(URL.revokeObjectURL);
    urls.current = files.map((f) => URL.createObjectURL(f));
    setThumbs(urls.current);
  }, [files]);
  useEffect(() => () => urls.current.forEach(URL.revokeObjectURL), []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!me) { setMsg("먼저 누구의 기록인지 골라 주세요"); return; }
    if (!text.trim() && !files.length && !rate) { setMsg("별점, 코멘트, 사진 중 하나는 남겨 주세요"); return; }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.set("who", me);
      fd.set("day", String(day));
      fd.set("place", pv === "_" ? free.trim() : S.places.find((p) => p.id === pv)?.n || "");
      fd.set("pid", pv === "_" ? "" : pv);
      fd.set("rate", String(rate));
      fd.set("text", text.trim());
      for (let i = 0; i < files.length; i++) {
        setMsg(`사진 준비 중 ${i + 1}/${files.length}`);
        fd.append("photos", await shrink(files[i]), `photo${i}.jpg`);
      }
      let size = 0;
      fd.getAll("photos").forEach((f) => { if (f instanceof Blob) size += f.size; });
      if (size > 4 * 1024 * 1024) throw new Error("사진 용량이 너무 커요. 장수를 줄여 주세요");
      setMsg("올리는 중…");
      const r = await fetch("/api/posts", { method: "POST", body: fd });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || "다시 시도해 주세요");
      onDone();
    } catch (er) {
      setMsg("올리지 못했어요: " + (er instanceof Error ? er.message : ""));
      setBusy(false);
    }
  }

  return (
    <form className="compose card" onSubmit={submit}>
      <div>
        <label>누구의 기록인가요?</label>
        <div className="filters" style={{ marginTop: 0 }}>
          {S.members.map((m) => { const t = svOf(S, m)?.top; return <button key={m.id} type="button" className="chip" style={{ display: "inline-flex", alignItems: "center", gap: 4 }} aria-pressed={m.nick === me} onClick={() => pickMe(m.nick)}>{t && <Character type={t} who={m.id} size={28} />}{m.nick}</button>; })}
        </div>
      </div>
      <div className="grid2">
        <div><label htmlFor="fDay">날짜</label>
          <select id="fDay" value={day} onChange={(e) => setDay(+e.target.value)}>{D.map((d) => <option key={d.i} value={d.i}>DAY {d.i + 1} · {d.d}</option>)}</select>
        </div>
        <div><label htmlFor="fPlace">장소</label>
          <select id="fPlace" value={pv} onChange={(e) => setPv(e.target.value)}>
            {S.places.map((p) => <option key={p.id} value={p.id}>{p.n}</option>)}
            <option value="_">직접 입력</option>
          </select>
        </div>
      </div>
      {pv === "_" && <div><label htmlFor="fFree">장소 이름</label><input type="text" id="fFree" maxLength={60} placeholder="예: 협재 바닷가 산책" value={free} onChange={(e) => setFree(e.target.value)} /></div>}
      <div><label>귤 별점</label>
        <div className="stars">
          {[1, 2, 3, 4, 5].map((i) => (
            <button key={i} type="button" className={i <= rate ? "on" : ""} aria-label={`귤 ${i}개`} onClick={() => setRate(i === rate ? 0 : i)}><Mascot size={30} face={false} /></button>
          ))}
        </div>
      </div>
      <div><label htmlFor="fText">코멘트</label><textarea id="fText" maxLength={1000} placeholder="어땠나요? 무엇이 맛있었는지, 또 가고 싶은지 적어 주세요." value={text} onChange={(e) => setText(e.target.value)} /></div>
      <div><label htmlFor="fPhoto">사진 (최대 4장)</label>
        <input type="file" id="fPhoto" accept="image/*" multiple onChange={(e) => setFiles([...(e.target.files || [])].slice(0, 4))} />
        <div className="thumbs" style={{ marginTop: 8 }}>{thumbs.map((u) => <img key={u} src={u} alt="" />)}</div>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button className="btn" type="submit" disabled={busy}>올리기</button>
        <button className="btn ghost" type="button" onClick={onClose}>취소</button>
        <span className="sample" style={{ alignSelf: "center" }}>{msg}</span>
      </div>
    </form>
  );
}

function PostCard({ p, me, reload }: { p: Post; me: string | null; reload: () => void }) {
  const { S } = useTrip();
  const mem = S.members.find((m) => m.nick === p.who);
  const ty = mem ? svOf(S, mem)?.top : undefined;
  const [rep, setRep] = useState("");
  const [ph, setPh] = useState("");
  const [del, setDel] = useState<"" | "ask" | "fail">("");
  const rt = Math.max(0, Math.min(5, +p.rate || 0));
  async function reply(e: React.FormEvent) {
    e.preventDefault();
    const t = rep.trim();
    if (!t) return;
    if (!me) { setRep(""); setPh("‘기록 남기기’에서 이름을 먼저 골라 주세요"); return; }
    const r = await fetch("/api/replies", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ post: p.id, who: me, text: t }) });
    if (r.ok) { setRep(""); reload(); } else setPh("등록하지 못했어요");
  }
  async function remove() {
    if (del !== "ask") { setDel("ask"); setTimeout(() => setDel(""), 4000); return; }
    const r = await fetch(`/api/posts/${encodeURIComponent(p.id)}`, { method: "DELETE" });
    if (r.ok) reload(); else setDel("fail");
  }
  return (
    <article className="post">
      {!!p.photos.length && <div className="ph">{p.photos.map((id) => <img key={id} src={`/api/photo/${encodeURIComponent(id)}`} alt="" loading="lazy" />)}</div>}
      <div className="bd">
        <div className="meta"><b className="who">{ty && <Character type={ty} who={mem?.id} size={34} />}{p.who}</b><span>DAY {(+p.day || 0) + 1}</span><span>{fmt(p.at)}</span>{rt > 0 && <span style={{ color: "var(--tan2)", fontWeight: 700 }}>귤 {rt}개</span>}</div>
        {p.place && <div className="place">{p.place}</div>}
        {p.text && <p>{p.text}</p>}
        <div className="reps">
          {p.replies.map((r) => <div className="rep" key={r.id}><b>{r.who}</b>{r.text}</div>)}
          <form className="repform" onSubmit={reply}>
            <input aria-label="댓글" maxLength={300} placeholder={ph || (me ? `${me}(으)로 댓글 달기` : "댓글 달기")} value={rep} onChange={(e) => setRep(e.target.value)} />
            <button className="btn ghost">등록</button>
          </form>
          <div><button type="button" className="linkbtn" onClick={remove}>{del === "ask" ? "한 번 더 누르면 지워져요" : del === "fail" ? "삭제하지 못했어요" : "삭제"}</button></div>
        </div>
      </div>
    </article>
  );
}
