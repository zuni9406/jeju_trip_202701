"use client";
import { useEffect, useState } from "react";
import { useTrip } from "./TripApp";
import JejuMap from "./JejuMap";
import { Mascot } from "./Mascot";
import { Character } from "./Characters";
import { HeroScene, Cloud } from "./Scene";
import { StatusBoard } from "./StatusBoard";
import { HOSPITALS } from "@/lib/hospitals";
import { BookPanel, HomePanel, MapPanel, MoneyPanel, MovePanel, PlanPanel } from "./Editor";
import { CATS, CH, MOD, TH, cat, days, pd, svOf, todayMidnight, won } from "@/lib/trip";

const V = ({ x }: { x?: string }) => (x ? <>{x}</> : <span className="tbd">미정</span>);
const has = (x: unknown) => x !== undefined && x !== null && x !== "";

/* ---------- 홈 ---------- */
export function Home() {
  const { S, live, edit, setDay, setMapSel, go } = useTrip();
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(todayMidnight()), []);
  const D = days(S);
  const st = pd(S.start), en = pd(S.end);
  let dd = "", ddTxt = "";
  if (today) {
    const diff = Math.round((st.getTime() - today.getTime()) / 864e5);
    if (diff > 0) { dd = "D-" + diff; ddTxt = `출발까지 ${diff}일 남았어요`; }
    else if (today <= en) { dd = 1 - diff + "일차"; ddTxt = "지금 제주에 있어요"; }
    else { dd = "추억"; ddTxt = "다녀온 여행이에요"; }
  }
  const wx = live || S.weather || {};
  const det = ([["최고/최저", has(wx.hi) ? `${wx.hi}° / ${has(wx.lo) ? wx.lo : "-"}°` : ""], ["강수", wx.rain], ["바람", wx.wind], ["습도", wx.hum]] as [string, string | undefined][]).filter((x) => has(x[1]));
  const fl = S.flights[0], tp = S.budget.reduce((a, b) => a + (+b.plan || 0), 0);
  const sum: [string, string, React.ReactNode, string][] = [
    ["항공", "#move", fl?.no ? `${fl.air} ${fl.no}` : <span className="tbd">예약 전</span>, `${D[0].d} 김포 → 제주 · ${D[D.length - 1].d} 제주 → 김포`],
    ["숙소", "#book", <V key="s" x={S.stay.name} />, `${D.length - 1}박 · ${D[0].d} 체크인`],
    ["렌트카", "#book", <V key="c" x={S.car.model || S.car.co} />, `${S.members.length}인 탑승 · 짐 공간 확인`],
    ["경비", "#money", tp ? won(tp) : <span className="tbd">예산 미정</span>, "1인당 금액 자동 계산"],
  ];
  return (
    <section>
      <div className="hero band">
        <div className="snow">
          {Array.from({ length: 28 }, (_, i) => (
            <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDuration: `${9 + ((i * 7) % 11)}s`, animationDelay: `-${(i * 13) % 17}s`, transform: `scale(${0.5 + (i % 4) * 0.25})` }} />
          ))}
        </div>
        <Cloud className="cloud c1" /><Cloud className="cloud c2" />
        <div className="wrap">
          <div>
            <div className="kick">{S.kicker}</div>
            <h1>{S.title}</h1>
            <p>{S.intro}</p>
            <div className="dday"><b>{dd}</b><span>{ddTxt}</span></div>
          </div>
          <div>
            <div className="mapbox"><JejuMap places={S.places} onPick={(id) => { setMapSel(id); go("map"); }} /></div>
            <div className="wx">
              {has(wx.temp) ? (
                <>
                  <div className="now"><b>{wx.temp}°</b><span>{wx.sky}</span></div>
                  <ul>{det.map(([k, v]) => <li key={k}>{k} <b>{v}</b></li>)}</ul>
                </>
              ) : (
                <div className="now"><span>{wx.note || "겨울 제주는 바람이 세고, 한라산엔 눈이 와요"}</span></div>
              )}
              <small>제주시 날씨{wx.at ? ` · ${wx.at} 기준` : ""}{wx.src ? ` · ${wx.src}` : ""}</small>
              <a href="https://search.naver.com/search.naver?query=%EC%A0%9C%EC%A3%BC+%EB%82%A0%EC%94%A8" target="_blank" rel="noopener">실시간 날씨 보기 →</a>
            </div>
          </div>
        </div>
        <div className="wrap boardwrap"><StatusBoard /></div>
        <HeroScene chars={S.members.flatMap((m) => { const t = svOf(S, m)?.top; return t ? [{ type: t, id: m.id, nick: m.nick }] : []; })} />
      </div>
      <div className="band"><div className="wrap">
        {edit && <HomePanel />}
        <h2 style={{ marginTop: 8 }}>한눈에 보기</h2>
        <p className="lede">정해진 것부터 차근차근 채워 나가요. 점선으로 표시된 항목은 아직 미정이에요.</p>
        <div className="sum" style={{ marginTop: 22 }}>
          {sum.map(([k, h, v, sub]) => <a key={k} className="card" href={h}><small>{k}</small><strong>{v}</strong><small>{sub}</small></a>)}
        </div>
        <h3 style={{ marginTop: 36 }}>날짜별 일정</h3>
        <div className="strip">
          {D.map((d) => (
            <a key={d.i} href="#plan" onClick={() => setDay(d.i)}>
              <small>DAY {d.i + 1}</small><b>{d.d}</b>
              <small>{d.w}요일 · {d.x.title || (d.x.items.length ? d.x.items.length + "곳" : "일정 미정")}</small>
            </a>
          ))}
        </div>
      </div></div>
    </section>
  );
}

/* ---------- 취향 ---------- */
export function Taste() {
  const { S, focus } = useTrip();
  const L = S.survey;
  useEffect(() => {
    if (!focus) return;
    const el = document.getElementById("pp-" + focus.split("#")[0]);
    if (!el) return;
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    el.classList.remove("focus");
    void el.offsetWidth;
    el.classList.add("focus");
  }, [focus]);
  const tot: Record<string, number> = {};
  Object.keys(TH).forEach((k) => (tot[k] = 0));
  L.forEach((r) => { for (const k in tot) tot[k] += +r.sc[k] || 0; });
  const mx = Math.max(1, ...Object.values(tot));
  const ic: Record<string, Record<string, number>> = {}, tx: Record<string, [string, string][]> = {};
  L.forEach((r) => r.info.forEach(([l, t, kind]) => {
    if (kind === "t") { (tx[l] = tx[l] || []).push([r.n, t]); return; }
    ic[l] = ic[l] || {};
    ic[l][t] = (ic[l][t] || 0) + 1;
  }));
  return (
    <section className="band"><div className="wrap">
      <h2>우리 가족은 이런 여행자</h2>
      <p className="lede">여행 전에 함께 한 취향 테스트 결과예요. 닉네임과 여행 유형, 원하는 점을 한눈에 모았어요.</p>
      <div className="ppl">
        {L.map((r) => {
          const t = TH[r.top] || TH.food, t2 = TH[r.t2] || TH.rest, c = CH[r.top] || CH.food, m = S.members.find((x) => (x.sv || x.nick) === r.n);
          return (
            <div className="pp" key={r.n} id={m ? "pp-" + m.id : undefined}>
              <div className="av" style={{ background: t[2] + "22" }}><Character type={r.top} who={m?.id} size={84} title={c[1]} /></div>
              <div className="nm">{m ? m.nick : r.n}{m?.role && <small style={{ fontFamily: "Pretendard", fontSize: 14, color: "var(--mute)" }}> {m.role}</small>}</div>
              <div className="ty" style={{ color: t[2] }}>{MOD[r.t2] || ""} {c[1]}</div>
              <div className="sample">{c[2]}</div>
              <div className="tag"><span style={{ background: t[2] }}>#{t[1]}</span><span style={{ background: t2[2] }}>#{t2[1]}</span></div>
              {r.w && <q>{r.w}</q>}
            </div>
          );
        })}
      </div>
      <div className="tally">
        <div className="card"><h3>가족 취향 합계</h3>
          {Object.keys(TH).sort((a, b) => tot[b] - tot[a]).map((k) => (
            <div className="hb" key={k}><span>{TH[k][0]} {TH[k][1]}</span><span className="t"><i style={{ width: `${(tot[k] / mx) * 100}%`, background: TH[k][2] }} /></span><b style={{ textAlign: "end" }}>{tot[k]}</b></div>
          ))}
        </div>
        <div className="card"><h3>모두의 위시리스트</h3>
          {Object.keys(tx).length ? Object.keys(tx).map((l) => (
            <div className="tq" key={l}><b>{l}</b><ul className="wl" style={{ margin: 0, paddingLeft: 18 }}>{tx[l].map((e, i) => <li key={i}><b>{e[0]}</b>{e[1]}</li>)}</ul></div>
          )) : <p className="sample">아직 없어요</p>}
        </div>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <h3>답변 한눈에</h3>
        <p className="sample" style={{ margin: "4px 0 0" }}>가장 많이 고른 답이 귤색으로 표시돼요.</p>
        <div className="tally" style={{ marginTop: 6 }}>
          {Object.keys(ic).map((l) => {
            const ent = Object.entries(ic[l]).sort((a, b) => b[1] - a[1]), top = ent[0][1];
            return (
              <div className="tq" key={l}><b>{l}</b>
                {ent.map(([t, n]) => (
                  <div className="tb" key={t}><span className="t"><i className={n === top ? "top" : ""} style={{ width: `${(n / L.length) * 100}%` }} /><span>{t}</span></span><em>{n}명</em></div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div></section>
  );
}

/* ---------- 지도 ---------- */
const pinning0 = (edit: boolean, i: number) => edit && i >= 0;
export function MapView() {
  const { S, edit, mapSel, setMapSel, pinIdx, setPinIdx, update, toast } = useTrip();
  const [shown, setShown] = useState(() => new Set(Object.keys(CATS)));
  const [mapRoute, setMapRoute] = useState(-1);
  const D = days(S);
  const route = mapRoute >= 0 && S.days[mapRoute] ? S.days[mapRoute].items.map((x) => x.p).filter(Boolean) : [];
  const all = pinning0(edit, pinIdx) ? S.places : [...S.places, ...HOSPITALS];
  const pinning = edit && pinIdx >= 0 ? S.places[pinIdx] : null;
  const p = all.find((x) => x.id === mapSel);
  const hp = HOSPITALS.find((x) => x.id === mapSel);
  const list = all.filter((x) => shown.has(x.c));
  const toggle = (c: string) => setShown((s) => { const n = new Set(s); n.has(c) ? n.delete(c) : n.add(c); return n; });

  let info: React.ReactNode;
  if (pinning) info = <><h3>위치 지정 중: {pinning.n}</h3><p style={{ margin: "4px 0 0", color: "var(--mute)" }}>지도에서 이 장소가 있는 곳을 눌러 주세요.</p></>;
  else if (hp) info = <>
    <small style={{ color: cat("hospital")[1], fontWeight: 700 }}>병원 · {hp.level}</small><h3>{hp.n}</h3>
    <dl style={{ margin: "8px 0" }}><dt>주소</dt><dd>{hp.addr}</dd>{hp.tel && <><dt>대표전화</dt><dd><a href={`tel:${hp.tel}`}>{hp.tel}</a></dd></>}<dt>메모</dt><dd>{hp.m}</dd></dl>
    <p className="sample" style={{ margin: "0 0 10px" }}>위급하면 먼저 <a href="tel:119"><b>119</b></a>에 전화해요. 구급대가 지금 받을 수 있는 응급실로 안내해 줘요. 외래 진료 시간은 병원마다 달라요.</p>
    <a href={`https://map.naver.com/p/search/${encodeURIComponent(hp.n + " " + hp.addr.split(" (")[0])}`} target="_blank" rel="noopener">네이버 지도에서 열기</a></>;
  else if (p) info = <><small style={{ color: cat(p.c)[1], fontWeight: 700 }}>{cat(p.c)[0]}</small><h3>{p.n}</h3><p style={{ margin: "4px 0 10px" }}>{p.m}</p><a href={`https://map.naver.com/p/search/${encodeURIComponent(p.n)}`} target="_blank" rel="noopener">네이버 지도에서 열기</a></>;
  else if (mapRoute >= 0 && route.length < 2) info = <><h3>DAY {mapRoute + 1} 경로</h3><p style={{ margin: "4px 0 0", color: "var(--mute)" }}>아직 이 날의 일정이 없어요. 일정에 장소를 넣으면 방문 순서대로 번호와 점선 경로가 이어져요.</p></>;
  else info = <><h3>장소를 눌러 보세요</h3><p style={{ margin: "4px 0 0", color: "var(--mute)" }}>지도 위의 점이나 목록을 누르면 설명과 지도 링크가 나와요.</p></>;

  return (
    <section className="band"><div className="wrap">
      <h2>제주 지도</h2>
      <p className="lede">가보고 싶은 맛집, 카페, 미술관, 명소를 지도에 모아 둬요. 날짜를 고르면 그날의 이동 경로가 이어져 보여요.</p>
      {edit && <MapPanel />}
      <div className="filters">
        {Object.entries(CATS).map(([k, [n, c]]) => (
          <button key={k} className="chip" aria-pressed={shown.has(k)} onClick={() => toggle(k)}><span className="dot" style={{ background: c }} />{n}</button>
        ))}
      </div>
      <div className="filters">
        <button className="chip" aria-pressed={mapRoute < 0} onClick={() => setMapRoute(-1)}>경로 끄기</button>
        {D.map((d) => <button key={d.i} className="chip" aria-pressed={mapRoute === d.i} onClick={() => { setMapRoute(d.i); setMapSel(null); }}>DAY {d.i + 1} 경로</button>)}
      </div>
      <div className="mapwrap">
        <div>
          <div id="bigMap" className={"mapcard mapbox" + (pinning ? " pinning" : "")}>
            <JejuMap places={all} cats={pinning ? null : shown} route={route} sel={pinning ? pinning.id : mapSel} labels={!!pinning}
              onPick={(id) => setMapSel(id)}
              onTap={pinning ? (lng, lat) => {
                update(`places.${pinIdx}.lng`, +lng.toFixed(4));
                update(`places.${pinIdx}.lat`, +lat.toFixed(4));
                toast(`‘${pinning.n}’ 위치를 옮겼어요`);
                setPinIdx(-1);
              } : undefined} />
          </div>
          <div className="info card">{info}</div>
        </div>
        <div><div className="plist">
          {list.length ? list.map((x) => (
            <button key={x.id} aria-pressed={x.id === mapSel} onClick={() => setMapSel(x.id)}><span className="dot" style={{ background: cat(x.c)[1] }} />{x.n}<small>{cat(x.c)[0]}</small></button>
          )) : <div className="empty">선택한 분류에 장소가 없어요</div>}
        </div></div>
      </div>
    </div></section>
  );
}

/* ---------- 일정 ---------- */
export function Plan() {
  const { S, edit, day, setDay } = useTrip();
  const D = days(S);
  const cur = D[day] ? day : 0;
  const d = D[cur], it = d.x.items;
  useEffect(() => { if (day !== cur) setDay(cur); }, [day, cur, setDay]);
  return (
    <section className="band"><div className="wrap">
      <h2>날짜별 일정</h2>
      <p className="lede">일정이 확정되면 시간 순서대로 채워지고, 옆 지도에 그날의 동선이 번호와 함께 그려져요.</p>
      <div className="filters scroll" style={{ flexWrap: "nowrap" }}>
        {D.map((x) => <button key={x.i} className="chip" aria-pressed={x.i === cur} onClick={() => setDay(x.i)}>DAY {x.i + 1} · {x.d} ({x.w})</button>)}
      </div>
      {edit && <PlanPanel />}
      <div className="tl">
        <div>
          {it.length ? (
            <>
              <h3 style={{ marginBottom: 16 }}>{d.d} {d.w}요일{d.x.title ? " · " + d.x.title : ""}</h3>
              <ol>
                {it.map((x, i) => {
                  const p = S.places.find((q) => q.id === x.p);
                  return (
                    <li key={i}>
                      <time>{x.time}</time>
                      <h3 style={{ margin: "2px 0" }}>{x.title || p?.n || ""}</h3>
                      {p && x.title && <div className="sample">{p.n}</div>}
                      {x.note && <p style={{ margin: 0, color: "var(--mute)" }}>{x.note}</p>}
                    </li>
                  );
                })}
              </ol>
            </>
          ) : (
            <div className="empty">
              <Mascot size={64} />
              <h3 style={{ color: "var(--ink)", marginTop: 8 }}>{d.d} {d.w}요일{d.x.title ? " · " + d.x.title : ""}</h3>
              <p style={{ margin: "8px 0 0" }}>아직 비어 있어요. 일정이 정해지면 시간 순서대로 채워지고,<br />옆 지도에 이동 순서가 번호로 이어져요.</p>
            </div>
          )}
        </div>
        <div className="mapcard mapbox"><JejuMap places={S.places} route={it.map((x) => x.p).filter(Boolean)} /></div>
      </div>
    </div></section>
  );
}

/* ---------- 항공·이동 ---------- */
export function Move() {
  const { S, edit } = useTrip();
  const D = days(S), dl = [D[0], D[D.length - 1]];
  return (
    <section className="band"><div className="wrap">
      <h2>항공권과 공항 가는 길</h2>
      <p className="lede">김포에서 제주까지 비행시간은 약 1시간 10분이에요. 예약이 끝나면 편명, 시간, 예약번호가 여기에 들어가요.</p>
      {edit && <MovePanel />}
      <div className="two">
        {S.flights.map((x, i) => (
          <div className="ticket" key={i}>
            <small style={{ color: "var(--tan2)", fontWeight: 700 }}>{x.k} · {dl[i] ? `${dl[i].d} (${dl[i].w})` : ""}</small>
            <div className="route">
              <div><b>{x.a}</b><div className="sample">{x.an}</div></div><i />
              <Mascot size={30} /><i />
              <div style={{ textAlign: "end" }}><b>{x.b}</b><div className="sample">{x.bn}</div></div>
            </div>
            <dl>
              <dt>항공사</dt><dd><V x={x.air} /></dd>
              <dt>편명</dt><dd><V x={x.no} /></dd>
              <dt>출발 · 도착</dt><dd>{x.dep ? x.dep + (x.arr ? " → " + x.arr : "") : <V />}</dd>
              <dt>예약번호</dt><dd><V x={x.ref} /></dd>
              <dt>수하물</dt><dd><V x={x.bag} /></dd>
            </dl>
          </div>
        ))}
      </div>
      <h3 style={{ marginTop: 40 }}>각자 집에서 김포공항까지</h3>
      <div className="homes">
        {S.members.map((m) => {
          const h = S.homes[m.id] || {};
          return <div className="card" key={m.id}><strong>{m.nick}</strong><dl style={{ marginTop: 10 }}><dt>출발</dt><dd><V x={h.from} /></dd><dt>이동</dt><dd><V x={h.how} /></dd></dl></div>;
        })}
        <div className="card" style={{ background: "var(--sea)", color: "#fff" }}>
          <strong>공항에서 만나는 곳</strong>
          <p style={{ margin: "10px 0 0" }}>{S.meet || <span className="tbd" style={{ color: "#cddce6" }}>미정</span>}</p>
        </div>
      </div>
      <div className="two">
        <div className="card"><h3>김포공항역으로 가는 전철</h3>
          <div className="lines"><span style={{ background: "#996cac" }}>5호선</span><span style={{ background: "#a99a6e" }}>9호선</span><span style={{ background: "#0090d2" }}>공항철도</span><span style={{ background: "#a17800" }}>김포골드라인</span></div>
          <p style={{ margin: "12px 0 0" }}>네 노선 모두 김포공항역에 서요. 역에서 국내선 청사까지는 지하 연결 통로로 걸어갈 수 있어요.</p>
        </div>
        <div className="card"><h3>공항에서 챙길 것</h3>
          <ul className="tips">
            <li>국내선도 신분증이 꼭 필요해요. 모바일 신분증도 돼요.</li>
            <li>출발 1시간 전까지는 공항에 도착하는 게 좋아요.</li>
            <li>보조배터리는 부치는 짐이 아니라 기내에 들고 타요.</li>
            <li>1월 제주는 바람이 세요. 방풍 외투를 챙겨요.</li>
          </ul>
        </div>
      </div>
    </div></section>
  );
}

/* ---------- 예약 ---------- */
export function Book() {
  const { S, edit } = useTrip();
  const s = S.stay, c = S.car, D = days(S);
  return (
    <section className="band"><div className="wrap">
      <h2>숙박 · 렌트카 · 식당</h2>
      <p className="lede">체크인 시간이나 차량 인수 장소처럼, 여행 당일에 찾게 되는 정보만 모았어요.</p>
      {edit && <BookPanel />}
      <div className="two">
        <div className="ticket">
          <small style={{ color: "var(--cam)", fontWeight: 700 }}>숙소 · {D.length - 1}박</small>
          <h3 style={{ margin: "6px 0 14px" }}>{s.name || "숙소 예약 전"}</h3>
          <dl>
            <dt>주소</dt><dd><V x={s.addr} /></dd>
            <dt>체크인</dt><dd>{s.cin || D[0].d + " · 시간 미정"}</dd>
            <dt>체크아웃</dt><dd>{s.cout || D[D.length - 1].d + " · 시간 미정"}</dd>
            <dt>객실</dt><dd><V x={s.room} /></dd>
            <dt>예약번호</dt><dd><V x={s.ref} /></dd>
          </dl>
        </div>
        <div className="ticket">
          <small style={{ color: "var(--tan2)", fontWeight: 700 }}>렌트카 · {S.members.length}인 탑승</small>
          <h3 style={{ margin: "6px 0 14px" }}>{c.model || "렌트카 예약 전"}</h3>
          <dl>
            <dt>업체</dt><dd><V x={c.co} /></dd>
            <dt>인수</dt><dd><V x={c.pick} /></dd>
            <dt>반납</dt><dd><V x={c.ret} /></dd>
            <dt>보험</dt><dd><V x={c.ins} /></dd>
            <dt>예약번호</dt><dd><V x={c.ref} /></dd>
          </dl>
        </div>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <h3>식당 예약</h3>
        <div className="rows">
          {S.food.length ? S.food.map((x, i) => (
            <div className="r" key={i}><b><V x={x.when} /></b><span>{x.name}<br /><span className="sample">{x.memo}</span></span><span>{x.state}</span></div>
          )) : <div className="empty" style={{ padding: 24 }}>예약한 식당이 생기면 날짜, 시간, 인원과 함께 여기에 모아 둘게요.</div>}
        </div>
      </div>
    </div></section>
  );
}

/* ---------- 경비 ---------- */
export function Money() {
  const { S, edit } = useTrip();
  const B = S.budget, tp = B.reduce((a, b) => a + (+b.plan || 0), 0), ts = B.reduce((a, b) => a + (+b.spent || 0), 0), n = Math.max(1, S.members.length);
  const mx = Math.max(1, ...B.map((b) => Math.max(+b.plan || 0, +b.spent || 0)));
  return (
    <section className="band"><div className="wrap">
      <h2>경비</h2>
      <p className="lede">항목별 예산과 실제 쓴 돈, 그리고 인원수로 나눈 1인당 금액이 자동으로 계산돼요. 남색은 예산, 귤색은 실제 쓴 돈이에요.</p>
      {edit && <MoneyPanel />}
      <div className="total">
        <div className="hi"><small>총 예산</small><b>{tp ? won(tp) : "미정"}</b></div>
        <div><small>1인당 예산 ({n}명)</small><b>{tp ? won(tp / n) : "—"}</b></div>
        <div><small>지금까지 쓴 돈</small><b>{won(ts)}</b></div>
        <div><small>1인당 실제 부담</small><b>{ts ? won(ts / n) : "—"}</b></div>
      </div>
      <div className="bars">
        {B.map((b, i) => (
          <div className="bar" key={i}>
            <span>{b.k}</span>
            <span className="t"><i style={{ width: `${((+b.plan || 0) / mx) * 100}%` }} /><i className="s" style={{ width: `${((+b.spent || 0) / mx) * 100}%` }} /></span>
            <span>{+b.plan ? won(+b.plan) : <span className="tbd">미정</span>}{+b.spent ? ` · 사용 ${won(+b.spent)}` : ""}</span>
          </div>
        ))}
      </div>
    </div></section>
  );
}
