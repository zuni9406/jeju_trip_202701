/* 취향 테스트 캐릭터 7종: 100x100 좌표에 크레용 느낌으로 그려요. */

const Eye = ({ x, y, r = 3.2 }: { x: number; y: number; r?: number }) => <circle cx={x} cy={y} r={r} fill="#1e1a16" />;
const Blush = ({ x, y }: { x: number; y: number }) => <ellipse cx={x} cy={y} rx="4.5" ry="3" fill="#ff7c8e" opacity=".5" />;
const Smile = ({ x, y, w = 8 }: { x: number; y: number; w?: number }) => (
  <path d={`M${x - w / 2} ${y} q${w / 2} ${w * 0.6} ${w} 0`} stroke="#1e1a16" strokeWidth="2.4" fill="none" strokeLinecap="round" />
);

/** 감귤먹보 하르방 (식도락) */
function Harubang() {
  return (
    <g>
      <ellipse cx="50" cy="94" rx="24" ry="4" fill="#000" opacity=".12" />
      <path d="M28 92 C24 70 26 52 30 44 L70 44 C74 52 76 70 72 92 Z" fill="#8e918c" />
      <path d="M26 40 C26 22 38 12 50 12 C62 12 74 22 74 40 Z" fill="#6f726d" />
      <rect x="20" y="37" width="60" height="8" rx="4" fill="#6f726d" />
      <circle cx="40" cy="20" r="2" fill="#5b5e59" /><circle cx="58" cy="26" r="1.8" fill="#5b5e59" /><circle cx="48" cy="30" r="1.5" fill="#5b5e59" />
      <circle cx="40" cy="54" r="6.5" fill="#fff" /><circle cx="60" cy="54" r="6.5" fill="#fff" />
      <Eye x={41} y={55} r={3.4} /><Eye x={61} y={55} r={3.4} />
      <path d="M47 58 q3 9 6 0" stroke="#5b5e59" strokeWidth="3" fill="#a3a6a0" />
      <Smile x={50} y={69} w={10} />
      <Blush x={32} y={64} /><Blush x={68} y={64} />
      <path d="M32 78 q10 -6 18 0 q8 -6 18 0" stroke="#6f726d" strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="66" cy="78" r="9" fill="#ff8a1f" />
      <path d="M66 69 c0 -5 4 -7 8 -6 -1 4 -4 6 -8 6z" fill="#3f8f5a" />
    </g>
  );
}

/** 손에 드는 소품: 가족마다 따로 줄 수 있어요. */
type Prop = "camera" | "acorn";
const PROPS: Record<string, Prop> = { m1: "camera", m5: "acorn" };

function CameraProp() {
  return (
    <g>
      <path d="M50 74 q-8 0 -10 -8 M52 74 q8 0 12 -8" stroke="#4f9d4c" strokeWidth="4" fill="none" strokeLinecap="round" />
      <rect x="37" y="58" width="32" height="20" rx="4" fill="#2b2a26" />
      <rect x="42" y="54" width="9" height="5" rx="1.5" fill="#2b2a26" />
      <circle cx="53" cy="68" r="7" fill="#7fb2d6" stroke="#f4efe4" strokeWidth="2" />
      <circle cx="51" cy="66" r="2" fill="#fff" opacity=".8" />
      <circle cx="64" cy="62" r="1.8" fill="#ffd23f" />
      <circle cx="39" cy="66" r="3.4" fill="#5fb150" /><circle cx="67" cy="66" r="3.4" fill="#5fb150" />
      <path d="M74 54 l5 -4 M76 60 h6 M72 49 l2 -5" stroke="#ffd23f" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  );
}

function AcornProp() {
  return (
    <g>
      <path d="M51 72 q10 0 17 -6" stroke="#4f9d4c" strokeWidth="4" fill="none" strokeLinecap="round" />
      <ellipse cx="76" cy="64" rx="7.5" ry="9" fill="#c27a3a" />
      <ellipse cx="73.5" cy="62" rx="2" ry="3.4" fill="#e3a468" opacity=".8" />
      <path d="M67 57 C67 51 85 51 85 57 C85 60 67 60 67 57 Z" fill="#7a4a24" />
      <path d="M70 55.5 h12 M71 58 h10" stroke="#5a3418" strokeWidth="1.1" />
      <path d="M76 52 q1 -4 4 -5" stroke="#5a3418" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="68" cy="66" r="3.6" fill="#5fb150" />
    </g>
  );
}

/** 숲멍 고사리 (자연힐링) */
function Gosari({ prop }: { prop?: Prop }) {
  return (
    <g>
      <ellipse cx="50" cy="94" rx="20" ry="4" fill="#000" opacity=".12" />
      <path d="M48 92 C46 76 50 64 52 56" stroke="#4f9d4c" strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d="M50 76 q-14 -2 -20 -12 q12 0 20 8 M51 70 q14 -4 20 -14 q-12 0 -20 10" fill="#6cbf5a" />
      <circle cx="54" cy="38" r="22" fill="#5fb150" />
      <path d="M54 38 m-12 0 a12 12 0 1 1 12 12 a7 7 0 1 1 -6 -8" stroke="#3e8a3c" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <Eye x={46} y={42} /><Eye x={62} y={42} />
      <Smile x={54} y={49} w={7} />
      <Blush x={40} y={48} /><Blush x={68} y={48} />
      <path d="M34 22 q-6 -8 -2 -14 M74 20 q6 -6 4 -12" stroke="#6cbf5a" strokeWidth="3" fill="none" strokeLinecap="round" />
      {prop === "camera" && <CameraProp />}
      {prop === "acorn" && <AcornProp />}
    </g>
  );
}

/** 파도타는 돌고래 (액티비티) */
function Dolphin() {
  return (
    <g>
      <path d="M8 84 q10 -8 21 0 t21 0 t21 0 t21 0 V96 H8z" fill="#19b8e0" />
      <path d="M8 90 q10 -6 21 0 t21 0 t21 0 t21 0 V98 H8z" fill="#1f73d6" />
      <path d="M18 78 C20 48 44 26 70 30 C82 32 90 40 92 48 C84 46 80 48 78 52 C72 46 60 46 52 54 C44 62 40 72 38 82 Z" fill="#4f8fe0" />
      <path d="M40 76 C44 62 54 54 66 54 C60 62 52 70 48 80 Z" fill="#cfe6ff" />
      <path d="M50 32 l4 -14 l10 14 z" fill="#3f7fd0" />
      <path d="M18 78 l-10 4 l6 -12 z" fill="#3f7fd0" />
      <circle cx="74" cy="40" r="5" fill="#fff" /><Eye x={75} y={40} r={2.8} />
      <path d="M80 48 q4 3 8 0" stroke="#1e1a16" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <Blush x={70} y={48} />
      <circle cx="30" cy="20" r="3" fill="#bfe7f5" /><circle cx="22" cy="28" r="2" fill="#bfe7f5" />
    </g>
  );
}

/** 호기심 탐험 여우 (새로운 경험) */
function Fox() {
  return (
    <g>
      <ellipse cx="50" cy="94" rx="22" ry="4" fill="#000" opacity=".12" />
      <path d="M66 86 C86 84 92 66 84 56 C80 70 72 74 64 76 Z" fill="#f07a2a" />
      <path d="M78 62 C84 62 88 58 86 56 C82 60 80 60 78 62 Z" fill="#fff" />
      <path d="M34 92 C30 78 34 62 50 60 C66 62 70 78 66 92 Z" fill="#f07a2a" />
      <path d="M42 92 C40 80 44 70 50 70 C56 70 60 80 58 92 Z" fill="#fff3e4" />
      <path d="M24 22 L34 44 L44 30 Z M76 22 L66 44 L56 30 Z" fill="#f07a2a" />
      <path d="M28 28 L34 40 L39 32 Z M72 28 L66 40 L61 32 Z" fill="#3a2418" />
      <path d="M26 44 C28 30 40 26 50 26 C60 26 72 30 74 44 C74 56 62 64 50 64 C38 64 26 56 26 44 Z" fill="#f07a2a" />
      <path d="M30 48 C36 56 44 58 50 58 C56 58 64 56 70 48 C66 62 58 66 50 66 C42 66 34 62 30 48 Z" fill="#fff3e4" />
      <Eye x={40} y={44} /><Eye x={60} y={44} />
      <circle cx="50" cy="52" r="3" fill="#1e1a16" />
      <path d="M46 56 q4 4 8 0" stroke="#1e1a16" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <Blush x={33} y={52} /><Blush x={67} y={52} />
      <circle cx="40" cy="78" r="6" fill="none" stroke="#2340a8" strokeWidth="2.6" />
      <path d="M44 82 l5 5" stroke="#2340a8" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

/** 느릿 거북이 (휴식) */
function Turtle() {
  return (
    <g>
      <ellipse cx="50" cy="92" rx="34" ry="4" fill="#000" opacity=".12" />
      <path d="M22 84 l-2 8 h8 l1 -8 M64 84 l2 8 h8 l-2 -8" fill="#8fcf7a" stroke="#8fcf7a" strokeWidth="4" strokeLinejoin="round" />
      <path d="M74 74 C84 70 92 62 90 52 C88 44 80 42 74 46 C70 50 70 60 70 66 Z" fill="#8fcf7a" />
      <path d="M14 84 C14 60 30 42 50 42 C70 42 80 60 80 84 Z" fill="#3e9a5a" />
      <path d="M36 52 l10 -4 l10 4 l2 12 l-12 6 l-12 -6 z" fill="#5fb873" />
      <path d="M22 70 l10 -6 l4 14 M66 64 l8 8 l-6 10" stroke="#5fb873" strokeWidth="4" fill="none" strokeLinejoin="round" />
      <rect x="12" y="80" width="70" height="7" rx="3.5" fill="#2f7d46" />
      <path d="M77 54 q3 2 6 0 M83 52 q3 2 6 0" stroke="#1e1a16" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M82 62 q3 2 5 0" stroke="#1e1a16" strokeWidth="2" fill="none" strokeLinecap="round" />
      <Blush x={78} y={60} />
      <text x="72" y="34" fontSize="11" fontWeight="700" fill="#7fb2d6" fontFamily="sans-serif">z</text>
      <text x="80" y="24" fontSize="14" fontWeight="700" fill="#7fb2d6" fontFamily="sans-serif">z</text>
    </g>
  );
}

/** 포토제닉 홍학 (감성·인생샷) */
function Flamingo() {
  return (
    <g>
      <ellipse cx="50" cy="95" rx="16" ry="3.5" fill="#000" opacity=".12" />
      <path d="M48 66 L46 94 M54 66 L60 80 L52 84" stroke="#e8718a" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M30 56 C30 44 42 40 54 42 C68 44 76 52 74 60 C72 68 58 70 46 68 C36 66 30 62 30 56 Z" fill="#ff9ab3" />
      <path d="M40 50 C46 48 54 50 58 56 C52 58 44 58 40 50 Z" fill="#ff7fa0" />
      <path d="M66 46 C66 34 60 26 58 18" stroke="#ff9ab3" strokeWidth="8" fill="none" strokeLinecap="round" />
      <circle cx="56" cy="16" r="9" fill="#ff9ab3" />
      <path d="M48 16 C44 18 42 22 44 26 L48 22 Z" fill="#2b2a26" />
      <path d="M50 14 C46 14 44 16 44 18 L50 18 Z" fill="#fff2e0" />
      <Eye x={57} y={14} r={2.4} />
      <Blush x={60} y={20} />
      <g transform="translate(20 62) rotate(-10)">
        <rect x="0" y="0" width="22" height="15" rx="3" fill="#2b2a26" />
        <rect x="4" y="-3" width="7" height="4" rx="1.5" fill="#2b2a26" />
        <circle cx="11" cy="7.5" r="4.8" fill="#7fb2d6" stroke="#fff" strokeWidth="1.6" />
        <circle cx="18" cy="3.5" r="1.3" fill="#ffd23f" />
      </g>
      <path d="M14 52 l-4 -3 M14 58 h-5 M16 46 l-3 -4" stroke="#ffd23f" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  );
}

/** 제주 밤 올빼미 (밤의 일탈) */
function Owl() {
  return (
    <g>
      <ellipse cx="50" cy="95" rx="22" ry="3.5" fill="#000" opacity=".12" />
      <path d="M80 18 a12 12 0 1 0 8 20 a10 10 0 1 1 -8 -20z" fill="#ffd23f" />
      <path d="M26 30 L34 40 M74 30 L66 40" stroke="#3f4a8f" strokeWidth="6" strokeLinecap="round" />
      <path d="M26 64 C26 42 36 32 50 32 C64 32 74 42 74 64 C74 82 64 92 50 92 C36 92 26 82 26 64 Z" fill="#4a56a6" />
      <path d="M38 70 C38 62 44 60 50 60 C56 60 62 62 62 70 C62 82 56 88 50 88 C44 88 38 82 38 70 Z" fill="#c9cff0" />
      <path d="M44 70 q3 3 6 0 q3 3 6 0 M44 78 q3 3 6 0 q3 3 6 0" stroke="#8d96d6" strokeWidth="1.8" fill="none" />
      <circle cx="40" cy="48" r="9" fill="#ffe27a" /><circle cx="60" cy="48" r="9" fill="#ffe27a" />
      <Eye x={41} y={49} r={4} /><Eye x={61} y={49} r={4} />
      <circle cx="42.5" cy="47.5" r="1.3" fill="#fff" /><circle cx="62.5" cy="47.5" r="1.3" fill="#fff" />
      <path d="M47 56 l3 5 l3 -5 z" fill="#ff9a2e" />
      <path d="M26 62 C20 70 22 80 30 84 M74 62 C80 70 78 80 70 84" stroke="#3f4a8f" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M44 92 v4 M56 92 v4" stroke="#ff9a2e" strokeWidth="3" strokeLinecap="round" />
      <circle cx="16" cy="22" r="1.8" fill="#ffd23f" /><circle cx="24" cy="12" r="1.3" fill="#ffd23f" />
    </g>
  );
}

const ART: Record<string, (p: { prop?: Prop }) => React.JSX.Element> = {
  food: Harubang, nature: Gosari, act: Dolphin, nw: Fox, rest: Turtle, photo: Flamingo, night: Owl,
};

/** 장면 안에 넣는 캐릭터 그룹 (x: 가운데, y: 발 위치) */
export function CharArt({ type, who, x = 0, y = 0, s = 1, flip = false }: { type: string; who?: string; x?: number; y?: number; s?: number; flip?: boolean }) {
  const A = ART[type] || Harubang;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s}) translate(-50,-96)`}>
      <A prop={who ? PROPS[who] : undefined} />
    </g>
  );
}

/** 단독 캐릭터 그림 */
export function Character({ type, who, size = 64, title }: { type: string; who?: string; size?: number; title?: string }) {
  const A = ART[type] || Harubang;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <g filter="url(#crayon)"><A prop={who ? PROPS[who] : undefined} /></g>
    </svg>
  );
}
