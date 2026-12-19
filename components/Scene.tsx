/* 크레용 느낌의 겨울 제주 그림들 (직접 그린 SVG) */
import { CharArt } from "./Characters";

/** 크레용 테두리 흔들림 + 종이결 필터. 페이지에 한 번만 넣어요. */
export function CrayonDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <filter id="crayon" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="3" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="1" seed="8" result="g" />
          <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.55 1.3" result="ga" />
          <feComposite in="d" in2="ga" operator="in" />
        </filter>
      </defs>
    </svg>
  );
}

export function Flower({ x, y, r = 7 }: { x: number; y: number; r?: number }) {
  const p = [0, 72, 144, 216, 288].map((a) => {
    const t = (a * Math.PI) / 180;
    return [x + Math.cos(t) * r * 0.62, y + Math.sin(t) * r * 0.62] as const;
  });
  return (
    <g>
      {p.map(([px, py], i) => <circle key={i} cx={px} cy={py} r={r * 0.62} fill="#e2432f" />)}
      <circle cx={x} cy={y} r={r * 0.38} fill="#ffd23f" />
    </g>
  );
}

/** 동백나무 한 그루. (x, y)는 밑동 위치 */
export function Tree({ x, y, s = 1, seed = 0 }: { x: number; y: number; s?: number; seed?: number }) {
  const blobs: [number, number, number][] = [
    [0, -78, 34], [-24, -60, 28], [24, -58, 29], [-12, -102, 26], [14, -100, 24], [0, -50, 26],
  ];
  const fl: [number, number][] = [[-20, -72], [16, -88], [22, -55], [-8, -104], [-26, -50], [6, -64], [28, -78]];
  const rot = (seed * 37) % 360;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M-5 0 C-4 -20 -6 -34 -3 -48 L5 -48 C6 -34 4 -18 6 0 Z" fill="#8a5a33" />
      <g transform={`rotate(${(rot % 9) - 4} 0 -70)`}>
        {blobs.map(([bx, by, br], i) => <circle key={i} cx={bx} cy={by} r={br} fill={i % 2 ? "#2c6b3a" : "#317a42"} />)}
        <path d="M-18 -90 q6 -4 10 1 M10 -70 q6 -5 11 0 M-24 -64 q5 -4 9 0" stroke="#4d9a5a" strokeWidth="3" fill="none" strokeLinecap="round" />
        {fl.map(([fx, fy], i) => <Flower key={i} x={fx} y={fy} r={i % 3 === 0 ? 7.5 : 6} />)}
      </g>
    </g>
  );
}

/** 얼굴 있는 겨울 한라산 */
export function Halla({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M-210 0 C-150 -18 -110 -40 -70 -78 C-50 -96 -30 -104 0 -104 C32 -104 52 -96 72 -78 C112 -40 150 -18 210 0 Z" fill="#2340a8" />
      <path d="M-62 -84 C-44 -100 -26 -106 0 -106 C28 -106 46 -100 64 -84 C52 -80 44 -88 34 -80 C24 -72 16 -84 4 -78 C-8 -72 -16 -86 -28 -78 C-40 -72 -48 -88 -62 -84 Z" fill="#fff" />
      <path d="M-130 -20 l-14 6 M-100 -34 l-16 9 M110 -26 l16 8 M80 -44 l14 9 M-40 -40 l-10 14 M50 -36 l10 13" stroke="#c45bd6" strokeWidth="2.4" strokeLinecap="round" opacity=".8" />
      <circle cx="-16" cy="-56" r="7" fill="#fff" /><circle cx="-15" cy="-55" r="3.6" fill="#1b1b1b" />
      <circle cx="16" cy="-56" r="7" fill="#fff" /><circle cx="17" cy="-55" r="3.6" fill="#1b1b1b" />
      <path d="M-9 -40 q9 9 18 0" stroke="#1b1b1b" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="-30" cy="-42" r="5" fill="#ff8fa0" opacity=".55" /><circle cx="30" cy="-42" r="5" fill="#ff8fa0" opacity=".55" />
    </g>
  );
}

/** 다리 달린 귤 친구 */
export function WalkingTangerine({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <path d="M-7 -6 l-4 12 M7 -6 l5 12" stroke="#3a2a1c" strokeWidth="4" strokeLinecap="round" />
      <path d="M-14 6 h7 M8 6 h7" stroke="#3a2a1c" strokeWidth="5" strokeLinecap="round" />
      <circle cx="0" cy="-26" r="22" fill="#ff8a1f" />
      <path d="M2 -48 c-1 -8 6 -12 14 -10 -2 7 -7 10 -14 10z" fill="#3f8f5a" />
      <circle cx="-7" cy="-28" r="2.6" fill="#2b1a08" /><circle cx="8" cy="-28" r="2.6" fill="#2b1a08" />
      <path d="M-4 -20 q4 4 8 0" stroke="#2b1a08" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <circle cx="-14" cy="-21" r="3.4" fill="#ff5f6d" opacity=".45" /><circle cx="15" cy="-21" r="3.4" fill="#ff5f6d" opacity=".45" />
      <path d="M20 -30 q10 -6 12 4" stroke="#ff8a1f" strokeWidth="5" fill="none" strokeLinecap="round" />
    </g>
  );
}

/** 파도 띠 */
export function Waves({ y, w, h = 38 }: { y: number; w: number; h?: number }) {
  const wave = (yy: number, amp: number, len: number, col: string) => {
    let d = `M0 ${yy}`;
    for (let x = 0; x < w + len; x += len) d += ` q${len / 4} ${-amp} ${len / 2} 0 t${len / 2} 0`;
    return <path d={`${d} V${y + h + 40} H0 Z`} fill={col} />;
  };
  return (
    <g>
      {wave(y, 7, 46, "#7fdcf0")}
      {wave(y + 10, 6, 52, "#19b8e0")}
      {wave(y + 22, 6, 40, "#1f73d6")}
    </g>
  );
}

/** 홈 상단에 깔리는 가로 풍경 */
export function HeroScene({ chars = [] }: { chars?: { type: string; id: string; nick: string }[] }) {
  const XS = [380, 480, 580, 960, 1060, 660, 880];
  const W = 1400, H = 230;
  return (
    <svg className="scene" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g filter="url(#crayon)">
        <Halla x={760} y={170} s={1.15} />
        <g transform="translate(1030 150)">
          <path d="M-26 0 h52 l-8 12 h-36z" fill="#fff" /><path d="M-26 0 h52 l-3 5 h-46z" fill="#e2432f" />
          <rect x="-12" y="-12" width="22" height="12" fill="#fff" /><rect x="-4" y="-22" width="6" height="10" fill="#2b2a26" />
          <circle cx="-5" cy="-6" r="2" fill="#2340a8" /><circle cx="3" cy="-6" r="2" fill="#2340a8" />
          <circle cx="4" cy="-30" r="6" fill="#fff" opacity=".9" /><circle cx="12" cy="-36" r="5" fill="#fff" opacity=".8" />
        </g>
        <Waves y={160} w={W} />
        <path d={`M0 200 C200 192 400 198 700 194 C1000 190 1200 198 ${W} 194 V${H} H0 Z`} fill="#e3cf9f" />
        <Tree x={70} y={214} s={1.05} seed={1} />
        <Tree x={170} y={206} s={0.9} seed={2} />
        <Tree x={260} y={216} s={1.1} seed={3} />
        <Tree x={1170} y={214} s={1} seed={4} />
        <Tree x={1260} y={206} s={0.85} seed={5} />
        <Tree x={1350} y={216} s={1.12} seed={6} />
        <Flower x={530} y={220} r={8} /><Flower x={1010} y={222} r={7} />
        {chars.slice(0, 7).map((c, i) => (
          <a key={c.id} href={`#taste/${c.id}`} className="schar" aria-label={`${c.nick}의 취향 보기`}>
            <CharArt type={c.type} who={c.id} x={XS[i]} y={222} s={0.92} flip={i >= 3 && i < 5} />
          </a>
        ))}
        <WalkingTangerine x={chars.length > 5 ? 320 : 760} y={222} s={0.8} flip={chars.length > 5} />
      </g>
    </svg>
  );
}

/** 구름 한 덩어리 (파란 크레용) */
export function Cloud({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 120 48" aria-hidden="true">
      <g filter="url(#crayon)" fill="#7fb2d6">
        <circle cx="26" cy="26" r="20" /><circle cx="60" cy="24" r="22" /><circle cx="94" cy="26" r="20" />
      </g>
    </svg>
  );
}
