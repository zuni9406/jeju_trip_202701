"use client";
import { useState } from "react";
import { Mascot } from "@/components/Mascot";
import { Character } from "@/components/Characters";
import { CrayonDefs } from "@/components/Scene";

export default function LoginForm() {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const r = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
    if (r.ok) location.href = "/";
    else {
      setErr((await r.json().catch(() => ({}))).error || "들어가지 못했어요");
      setBusy(false);
    }
  }
  return (
    <main className="login">
      <CrayonDefs />
      <form onSubmit={submit}>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 2 }}>
          <Character type="nature" size={64} /><Character type="food" size={72} /><Mascot size={84} /><Character type="nw" size={72} /><Character type="rest" size={64} />
        </div>
        <h1>우리집 제주</h1>
        <p>가족끼리만 보는 여행 앱이에요.<br />가족 비밀번호를 넣어 주세요.</p>
        <input type="password" autoComplete="current-password" aria-label="가족 비밀번호" placeholder="가족 비밀번호" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus />
        <button className="btn" disabled={busy || !pw}>{busy ? "확인 중…" : "들어가기"}</button>
        <div className="err" role="alert">{err}</div>
      </form>
    </main>
  );
}
