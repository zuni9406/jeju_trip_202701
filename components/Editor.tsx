"use client";
import { useState } from "react";
import { useTrip } from "./TripApp";
import { getP, uid, CATS, days } from "@/lib/trip";

type FldOpts = { num?: boolean; date?: boolean; area?: boolean; ph?: string; sel?: [string, string][] };

export function Fld({ l, p, ...o }: { l: string; p: string } & FldOpts) {
  const { S, update } = useTrip();
  const raw = getP(S, p);
  const val = raw == null ? "" : String(raw);
  const on = (v: string) => update(p, o.num ? +v || 0 : v);
  return (
    <label className="f">
      <span>{l}</span>
      {o.sel ? (
        <select value={val} onChange={(e) => on(e.target.value)}>
          {o.sel.map(([a, b]) => <option key={a} value={a}>{b}</option>)}
        </select>
      ) : o.area ? (
        <textarea value={val} onChange={(e) => on(e.target.value)} />
      ) : (
        <input type={o.num ? "number" : o.date ? "date" : "text"} inputMode={o.num ? "numeric" : undefined} value={val} placeholder={o.ph} onChange={(e) => on(e.target.value)} />
      )}
    </label>
  );
}

export function Acts({ path, i, len, children }: { path: string; i: number; len: number; children?: React.ReactNode }) {
  const { listAct } = useTrip();
  const [ask, setAsk] = useState(false);
  return (
    <div className="acts">
      {children}
      <button type="button" className="ib" aria-label="위로" disabled={i === 0} onClick={() => listAct(path, "up", i)}>↑</button>
      <button type="button" className="ib" aria-label="아래로" disabled={i === len - 1} onClick={() => listAct(path, "down", i)}>↓</button>
      <button type="button" className="ib" aria-label="삭제" onClick={() => {
        if (!ask) { setAsk(true); setTimeout(() => setAsk(false), 3000); return; }
        setAsk(false);
        listAct(path, "del", i);
      }}>{ask ? "삭제?" : "✕"}</button>
    </div>
  );
}

function Add({ path, t, make }: { path: string; t: string; make: () => unknown }) {
  const { listAct } = useTrip();
  return <button type="button" className="btn ghost addb" onClick={() => listAct(path, "add", 0, make)}>+ {t}</button>;
}

export function HomePanel() {
  const { S } = useTrip();
  return (
    <div className="edp">
      <h3>앱 기본 정보</h3>
      <div className="g">
        <Fld l="앱 이름 (상단)" p="brand" /><Fld l="작은 제목" p="kicker" /><Fld l="큰 제목" p="title" />
        <Fld l="출발일" p="start" date /><Fld l="돌아오는 날" p="end" date />
      </div>
      <div style={{ marginTop: 10 }}><Fld l="소개 문구" p="intro" area /></div>
      <h3 style={{ marginTop: 22 }}>지도 아래 날씨 카드</h3>
      <p className="sample" style={{ margin: "0 0 8px" }}>날씨는 1시간마다 자동으로 바뀌어요. 아래 값은 자동 날씨를 받아오지 못할 때만 보여요.</p>
      <div className="g">
        <Fld l="현재 기온 (°C)" p="weather.temp" /><Fld l="하늘" p="weather.sky" ph="맑음, 비, 눈" />
        <Fld l="최고 기온" p="weather.hi" /><Fld l="최저 기온" p="weather.lo" />
        <Fld l="강수" p="weather.rain" ph="90% · 13mm" /><Fld l="바람" p="weather.wind" ph="북서풍 7m/s" />
        <Fld l="습도" p="weather.hum" ph="80%" /><Fld l="기준 시각" p="weather.at" ph="12월 14일 20시" />
      </div>
      <h3 style={{ marginTop: 22 }}>가족 구성원</h3>
      <p className="sample" style={{ margin: 0 }}>닉네임은 취향 테스트 결과와 연결돼 있어요. 호칭(아빠, 엄마 등)을 넣으면 함께 표시돼요.</p>
      {S.members.map((m, i) => (
        <div className="er" key={m.id}>
          <Fld l="닉네임" p={`members.${i}.nick`} />
          <Fld l="호칭" p={`members.${i}.role`} ph="예: 엄마" />
          <Fld l="취향 결과 연결" p={`members.${i}.sv`} sel={[["", "연결 안 함"], ...S.survey.map((r) => [r.n, r.n] as [string, string])]} />
          <Acts path="members" i={i} len={S.members.length} />
        </div>
      ))}
      <Add path="members" t="가족 추가" make={() => ({ id: "m" + uid(), nick: "새 가족", role: "", sv: "" })} />
    </div>
  );
}

export function MapPanel() {
  const { S, pinIdx, setPinIdx } = useTrip();
  return (
    <div className="edp">
      <h3>지도 장소 관리</h3>
      <p className="sample" style={{ margin: 0 }}>‘위치’ 버튼을 누른 다음 지도에서 그 장소를 누르면 위치가 정해져요.</p>
      {S.places.map((p, i) => (
        <div className="er" key={p.id}>
          <Fld l="이름" p={`places.${i}.n`} />
          <Fld l="분류" p={`places.${i}.c`} sel={Object.entries(CATS).map(([k, a]) => [k, a[0]] as [string, string])} />
          <Fld l="메모" p={`places.${i}.m`} />
          <Acts path="places" i={i} len={S.places.length}>
            <button type="button" className={"btn" + (pinIdx === i ? "" : " ghost")} onClick={() => {
              setPinIdx(pinIdx === i ? -1 : i);
              document.getElementById("bigMap")?.scrollIntoView({ block: "center", behavior: "smooth" });
            }}>위치</button>
          </Acts>
        </div>
      ))}
      <Add path="places" t="장소 추가" make={() => ({ id: "p" + uid(), n: "새 장소", c: "food", lng: 126.53, lat: 33.45, m: "" })} />
    </div>
  );
}

export function PlanPanel() {
  const { S, day } = useTrip();
  const d = days(S)[day];
  if (!d) return null;
  const its = S.days[day]?.items || [];
  return (
    <div className="edp">
      <h3>DAY {day + 1} · {d.d} 편집</h3>
      <div className="g"><Fld l="이 날의 제목" p={`days.${day}.title`} ph="예: 동쪽 해안 드라이브" /></div>
      {its.map((_, i) => (
        <div className="er" key={i}>
          <Fld l="시간" p={`days.${day}.items.${i}.time`} ph="10:00" />
          <Fld l="장소" p={`days.${day}.items.${i}.p`} sel={[["", "장소 없음"], ...S.places.map((p) => [p.id, p.n] as [string, string])]} />
          <Fld l="제목" p={`days.${day}.items.${i}.title`} ph="비우면 장소 이름" />
          <Fld l="메모" p={`days.${day}.items.${i}.note`} />
          <Acts path={`days.${day}.items`} i={i} len={its.length} />
        </div>
      ))}
      <Add path={`days.${day}.items`} t="일정 추가" make={() => ({ time: "", title: "", p: "", note: "" })} />
      <p className="sample">위의 DAY 버튼으로 다른 날을 고르면 그 날을 편집해요. 새 장소는 지도 탭에서 먼저 추가해요.</p>
    </div>
  );
}

export function MovePanel() {
  const { S } = useTrip();
  return (
    <div className="edp">
      {S.flights.map((x, i) => (
        <div key={i}>
          <h3 style={i ? { marginTop: 22 } : undefined}>{x.k} 항공편</h3>
          <div className="g">
            <Fld l="항공사" p={`flights.${i}.air`} /><Fld l="편명" p={`flights.${i}.no`} />
            <Fld l="출발 시간" p={`flights.${i}.dep`} ph="09:10" /><Fld l="도착 시간" p={`flights.${i}.arr`} ph="10:20" />
            <Fld l="예약번호" p={`flights.${i}.ref`} /><Fld l="수하물" p={`flights.${i}.bag`} ph="위탁 15kg" />
          </div>
        </div>
      ))}
      <h3 style={{ marginTop: 22 }}>집에서 공항까지</h3>
      {S.members.map((m) => (
        <div className="er" key={m.id}>
          <Fld l={m.nick + " 출발지"} p={`homes.${m.id}.from`} />
          <Fld l="이동 방법" p={`homes.${m.id}.how`} ph="예: 9호선 → 김포공항역" />
        </div>
      ))}
      <div style={{ marginTop: 10 }}><Fld l="공항에서 만나는 곳" p="meet" ph="예: 국내선 2층 3번 게이트 앞, 7시 50분" /></div>
    </div>
  );
}

export function BookPanel() {
  const { S } = useTrip();
  return (
    <div className="edp">
      <h3>숙소</h3>
      <div className="g">
        <Fld l="숙소 이름" p="stay.name" /><Fld l="주소" p="stay.addr" /><Fld l="체크인" p="stay.cin" />
        <Fld l="체크아웃" p="stay.cout" /><Fld l="객실" p="stay.room" /><Fld l="예약번호" p="stay.ref" />
      </div>
      <h3 style={{ marginTop: 22 }}>렌트카</h3>
      <div className="g">
        <Fld l="업체" p="car.co" /><Fld l="차종" p="car.model" /><Fld l="인수" p="car.pick" />
        <Fld l="반납" p="car.ret" /><Fld l="보험" p="car.ins" /><Fld l="예약번호" p="car.ref" />
      </div>
      <h3 style={{ marginTop: 22 }}>식당 예약</h3>
      {S.food.map((_, i) => (
        <div className="er" key={i}>
          <Fld l="날짜·시간" p={`food.${i}.when`} /><Fld l="식당" p={`food.${i}.name`} />
          <Fld l="메모" p={`food.${i}.memo`} ph="5명, 창가석" /><Fld l="상태" p={`food.${i}.state`} ph="예약 완료" />
          <Acts path="food" i={i} len={S.food.length} />
        </div>
      ))}
      <Add path="food" t="식당 추가" make={() => ({ when: "", name: "", memo: "", state: "" })} />
    </div>
  );
}

export function MoneyPanel() {
  const { S } = useTrip();
  return (
    <div className="edp">
      <h3>경비 항목</h3>
      {S.budget.map((_, i) => (
        <div className="er" key={i}>
          <Fld l="항목" p={`budget.${i}.k`} />
          <Fld l="예산 (원)" p={`budget.${i}.plan`} num />
          <Fld l="실제 쓴 돈 (원)" p={`budget.${i}.spent`} num />
          <Acts path="budget" i={i} len={S.budget.length} />
        </div>
      ))}
      <Add path="budget" t="항목 추가" make={() => ({ k: "새 항목", plan: 0, spent: 0 })} />
    </div>
  );
}
