"use client";
import { useRef } from "react";
import type { Place } from "@/lib/types";
import { cat } from "@/lib/trip";

const COAST = [[126.49,33.513],[126.53,33.522],[126.58,33.527],[126.63,33.545],[126.67,33.545],[126.72,33.553],[126.77,33.562],[126.81,33.556],[126.86,33.53],[126.9,33.505],[126.935,33.477],[126.948,33.457],[126.922,33.43],[126.885,33.39],[126.85,33.336],[126.79,33.3],[126.72,33.27],[126.64,33.254],[126.56,33.238],[126.48,33.24],[126.41,33.236],[126.34,33.226],[126.3,33.206],[126.26,33.205],[126.22,33.226],[126.19,33.26],[126.165,33.29],[126.157,33.322],[126.2,33.36],[126.235,33.395],[126.27,33.42],[126.31,33.455],[126.36,33.472],[126.41,33.486],[126.45,33.5]];
const W = 760, H = 420;
const P = (lng: number, lat: number): [number, number] => [(lng - 126.1) * 835 + 10, (33.6 - lat) * 1000];
export const unP = (x: number, y: number): [number, number] => [(x - 10) / 835 + 126.1, 33.6 - y / 1000];
const f1 = (n: number) => n.toFixed(1);
type Pt = [number, number];
function smooth(pts: Pt[]) {
  const n = pts.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    if (i === 0) d += `M${f1(p1[0])},${f1(p1[1])}`;
    d += `C${f1(p1[0] + (p2[0] - p0[0]) / 6)},${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)},${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])},${f1(p2[1])}`;
  }
  return d + "Z";
}
const coastPx = COAST.map(([a, b]) => P(a, b));
const [hx, hy] = P(126.5331, 33.3617);
const ring = (k: number) => smooth(coastPx.map(([x, y]) => [hx + (x - hx) * k, hy + (y - hy) * k]));
const [ux, uy] = P(126.955, 33.505);
const LABELS: [string, number, number, string][] = [
  ["제주시", 126.5, 33.488, "rg"], ["서귀포시", 126.56, 33.262, "rg"], ["애월", 126.33, 33.44, "rg sm"], ["성산", 126.9, 33.43, "rg sm"], ["중문", 126.42, 33.262, "rg sm"],
];
const TREES: [number, number][] = [[126.3, 33.43], [126.68, 33.5], [126.8, 33.33], [126.25, 33.27], [126.62, 33.28], [126.43, 33.47]];
const CSS = `.rg{font:400 16px Jua,Pretendard,sans-serif;fill:#244a2c;text-anchor:middle;paint-order:stroke;stroke:#f4efe4;stroke-width:3px}.rg.sm{font-size:13px}.rg.hl{fill:#2340a8}.rg.sea{font-size:13px;fill:#1f4f8a;stroke:none}.pl{font:400 14px Jua,Pretendard,sans-serif;fill:#2b2a26;text-anchor:middle;paint-order:stroke;stroke:#fffaf0;stroke-width:4px;stroke-linejoin:round}.pn{font:800 12px Pretendard,sans-serif;fill:#fff;text-anchor:middle}`;

function Base() {
  return (
    <>
      <g filter="url(#crayon)">
      <path d={smooth(coastPx.map(([x, y]) => [x + 3, y + 7]))} fill="#1f73d6" opacity=".35" />
      <path d={smooth(coastPx)} fill="#ecd9a8" stroke="#2b2a26" strokeWidth="2.5" />
      <path d={ring(0.86)} fill="#8cc47a" />
      <path d={ring(0.62)} fill="#62ab62" />
      <path d={ring(0.36)} fill="#2340a8" />
      <path d={ring(0.2)} fill="#ffffff" />
      <ellipse cx={f1(ux)} cy={f1(uy)} rx="14" ry="10" fill="#8cc47a" stroke="#2b2a26" strokeWidth="2" />
      {TREES.map(([lng, lat], i) => { const [x, y] = P(lng, lat); return (
        <g key={i} transform={`translate(${f1(x)},${f1(y)})`}>
          <rect x="-1.5" y="0" width="3" height="7" fill="#8a5a33" />
          <circle cx="0" cy="-3" r="7" fill="#2c6b3a" /><circle cx="-2.5" cy="-5" r="2.2" fill="#e2432f" /><circle cx="3" cy="-1" r="2" fill="#e2432f" />
        </g>); })}
      </g>
      {LABELS.map(([t, lng, lat, c]) => {
        const [x, y] = P(lng, lat);
        return <text key={t} x={f1(x)} y={f1(y)} className={c}>{t}</text>;
      })}
      <text x={f1(ux)} y={f1(uy - 16)} className="rg sea">우도</text>
      <g transform={`translate(${f1(hx)},${f1(hy + 14)})`}>
        <circle cx="-8" cy="0" r="2.6" fill="#1e1a16" /><circle cx="8" cy="0" r="2.6" fill="#1e1a16" />
        <path d="M-4 5 q4 4 8 0" stroke="#1e1a16" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="-14" cy="5" r="3" fill="#ff7c8e" opacity=".6" /><circle cx="14" cy="5" r="3" fill="#ff7c8e" opacity=".6" />
      </g>
      <text x={f1(hx)} y={f1(hy + 40)} className="rg hl">한라산</text>
    </>
  );
}

export default function JejuMap(props: {
  places: Place[];
  cats?: Set<string> | null;
  route?: string[];
  sel?: string | null;
  labels?: boolean;
  onPick?: (id: string) => void;
  onTap?: (lng: number, lat: number) => void;
}) {
  const { places, cats, route = [], sel, labels, onPick, onTap } = props;
  const svgRef = useRef<SVGSVGElement>(null);
  const byId = (id: string) => places.find((p) => p.id === id);
  const pts = places.filter((p) => (!cats || cats.has(p.c)) && isFinite(p.lng) && isFinite(p.lat));
  const rp = route.map(byId).filter((p): p is Place => !!p).map((p) => P(p.lng, p.lat));

  function tap(e: React.MouseEvent<SVGSVGElement>) {
    if (!onTap || !svgRef.current) return;
    const svg = svgRef.current, pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const q = pt.matrixTransform(ctm.inverse());
    const [lng, lat] = unP(q.x, q.y);
    onTap(lng, lat);
  }

  return (
    <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="제주도 지도" onClick={tap}>
      <style>{CSS}</style>
      <Base />
      {rp.length > 1 && (
        <path d={"M" + rp.map((q) => q.map(f1).join(",")).join(" L")} fill="none" stroke="#ff8a1f" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 9" />
      )}
      {pts.map((p) => {
        const [x, y] = P(p.lng, p.lat), col = cat(p.c)[1], ri = route.indexOf(p.id), big = p.id === sel || ri > -1, rad = big ? 12 : 8;
        const pick = () => { if (!onTap && onPick) onPick(p.id); };
        return (
          <g key={p.id} className="pin" tabIndex={onPick ? 0 : -1} role="button" aria-label={p.n}
            onClick={pick}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick?.(p.id); } }}>
            <circle cx={f1(x)} cy={f1(y + 3)} r={rad} fill="#000" opacity=".2" />
            <circle cx={f1(x)} cy={f1(y)} r={rad} fill={col} stroke="#2b2a26" strokeWidth="2.2" />
            {p.c === "hospital" && ri < 0 && <path d={`M${f1(x - 1.8)} ${f1(y - rad * 0.62)}h3.6v${f1(rad * 0.62 - 1.8)}h${f1(rad * 0.62 - 1.8)}v3.6h${f1(-(rad * 0.62 - 1.8))}v${f1(rad * 0.62 - 1.8)}h-3.6v${f1(-(rad * 0.62 - 1.8))}h${f1(-(rad * 0.62 - 1.8))}v-3.6h${f1(rad * 0.62 - 1.8)}z`} fill="#fff" />}
            {ri > -1 && <text x={f1(x)} y={f1(y + 4.5)} className="pn">{ri + 1}</text>}
            {(labels || big) && <text x={f1(x)} y={f1(y - 17)} className="pl">{p.n}</text>}
          </g>
        );
      })}
    </svg>
  );
}
