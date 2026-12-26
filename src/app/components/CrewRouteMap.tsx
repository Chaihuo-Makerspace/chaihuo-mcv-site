import { useId, useMemo } from 'react';
import type { CrewArchiveData, CrewPerson } from '@/lib/crew-archive';

type Point = [number, number];

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface CrewRouteMapProps {
  route: CrewArchiveData['route'];
  map: CrewArchiveData['map'];
  person: CrewPerson;
  startText: string;
  endText: string;
  scsText: string;
}

/** 地图配色与首页 RoutePreview / map-style.ts 保持同一套暖纸层级。 */
const MAP_PAPER = '#f2ebd8';
const MAP_LAND = '#fdfbf3';
const MAP_OUTLINE = '#cbc2ad';
const MAP_PROVINCE_LINE = '#dfd7c3';
const MAP_DASH = '#9b9079';
const MAP_ROUTE_BG = '#a8a295';

const LABEL_FONT = 18;
const LABEL_H = 26;
const MERGE_DIST = 46;
const SHORT_ARC_RING = 34;
const ONE_ARROW_ARC = 48;
const TWO_ARROWS_ARC = 215;
const MAX_BULGE_RATIO = 0.12;
const SHARP_TURN_COS = -0.25;
const CURVE_STEPS = 10;

const round1 = (n: number) => Math.round(n * 10) / 10;

/** 向心 Catmull-Rom 样条，与 map-style.ts 同一算法，避免引入含 GeoJSON 的模块。 */
function catmullRom(p0: Point, p1: Point, p2: Point, p3: Point, steps: number): Point[] {
  const dist = (a: Point, b: Point) => Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), 1e-4);
  const t0 = 0;
  const t1 = t0 + Math.sqrt(dist(p0, p1));
  const t2 = t1 + Math.sqrt(dist(p1, p2));
  const t3 = t2 + Math.sqrt(dist(p2, p3));
  const out: Point[] = [];
  for (let s = 0; s <= steps; s++) {
    const t = t1 + ((t2 - t1) * s) / steps;
    const lerp = (a: Point, b: Point, ta: number, tb: number): Point => [
      (a[0] * (tb - t) + b[0] * (t - ta)) / (tb - ta),
      (a[1] * (tb - t) + b[1] * (t - ta)) / (tb - ta),
    ];
    const a1 = lerp(p0, p1, t0, t1);
    const a2 = lerp(p1, p2, t1, t2);
    const a3 = lerp(p2, p3, t2, t3);
    const b1 = lerp(a1, a2, t0, t2);
    const b2 = lerp(a2, a3, t1, t3);
    out.push(lerp(b1, b2, t1, t2));
  }
  return out;
}

function chordDeviation(p: Point, a: Point, b: Point): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1e-4;
  return Math.abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / len;
}

function isSharpTurn(a: Point, b: Point, c: Point): boolean {
  const v1x = b[0] - a[0];
  const v1y = b[1] - a[1];
  const v2x = c[0] - b[0];
  const v2y = c[1] - b[1];
  const l1 = Math.hypot(v1x, v1y);
  const l2 = Math.hypot(v2x, v2y);
  if (l1 < 0.5 || l2 < 0.5) return false;
  return (v1x * v2x + v1y * v2y) / (l1 * l2) < SHARP_TURN_COS;
}

/** 用整条路线的相邻切线平滑任意连续站点区间，保证高亮黄线与灰底环线完全重合。 */
function smoothSlice(route: Point[], from: number, to: number): Point[] {
  if (from >= to || route.length === 0) return from < route.length ? [route[from]] : [];
  const out: Point[] = [];
  for (let i = from; i < to; i++) {
    const p0 = route[i - 1] ?? route[i];
    const p1 = route[i];
    const p2 = route[i + 1];
    const p3 = route[i + 2] ?? route[i + 1];
    const chordLen = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const hairpin = isSharpTurn(p0, p1, p2) || isSharpTurn(p1, p2, p3);
    const curve = chordLen > 0.5 && !hairpin ? catmullRom(p0, p1, p2, p3, CURVE_STEPS) : [p1, p2];
    const bulge = Math.max(...curve.map((p) => chordDeviation(p, p1, p2)));
    const seg = bulge > MAX_BULGE_RATIO * chordLen ? [p1, p2] : curve;
    if (out.length === 0) out.push(seg[0]);
    for (let k = 1; k < seg.length; k++) out.push(seg[k]);
  }
  return out;
}

const toPathD = (pts: Point[]) =>
  pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${round1(x)} ${round1(y)}`).join('');

function cumulativeLengths(pts: Point[]): number[] {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  return cum;
}

function sampleAtLength(pts: Point[], cum: number[], target: number): { pt: Point; angle: number } {
  const total = cum[cum.length - 1] || 1;
  const clamped = Math.max(0, Math.min(total, target));
  let idx = 1;
  while (idx < cum.length - 1 && cum[idx] < clamped) idx++;
  const segLen = Math.max(cum[idx] - cum[idx - 1], 1e-4);
  const f = (clamped - cum[idx - 1]) / segLen;
  const a = pts[idx - 1];
  const b = pts[idx];
  const pt: Point = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  // 在箭头前后各取一小段求切线，方向更稳
  const look = 4;
  const prevIdx = Math.max(0, idx - look);
  const nextIdx = Math.min(pts.length - 1, idx + look - 1);
  const angle =
    (Math.atan2(pts[nextIdx][1] - pts[prevIdx][1], pts[nextIdx][0] - pts[prevIdx][0]) * 180) /
    Math.PI;
  return { pt, angle };
}

function estimateTextWidth(text: string, fontSize: number): number {
  let em = 0;
  for (const ch of text) {
    if (ch === ' ') em += 0.36;
    else if (ch === '→') em += 1.1;
    else if (ch.charCodeAt(0) > 127) em += 1.08;
    else em += 0.67;
  }
  return Math.max(fontSize * 1.5, em * fontSize + 10);
}

function overlapArea(a: Rect, b: Rect): number {
  const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return ox > 0 && oy > 0 ? ox * oy : 0;
}

function clampRect(r: Rect, width: number, height: number, pad = 10): Rect {
  const x = Math.max(pad, Math.min(width - pad - r.w, r.x));
  const y = Math.max(pad, Math.min(height - pad - r.h, r.y));
  return { x, y, w: r.w, h: r.h };
}

interface LabelRequest {
  key: string;
  text: string;
  anchor: Point;
  isEnd: boolean;
  priority: number;
}

interface PlacedLabel {
  key: string;
  text: string;
  x: number;
  y: number;
  isEnd: boolean;
}

function placeLabels(
  requests: LabelRequest[],
  opts: {
    width: number;
    height: number;
    inset: Rect;
    legend: Rect;
    dots: Array<{ pt: Point; radius: number }>;
    activePts: Point[];
    bgPts: Point[];
  },
): PlacedLabel[] {
  const { width, height, inset, legend, dots, activePts, bgPts } = opts;
  const fixedObstacles: Rect[] = [
    { x: inset.x - 14, y: inset.y - 10, w: inset.w + 20, h: inset.h + 16 },
    { x: legend.x - 6, y: legend.y - 6, w: legend.w + 12, h: legend.h + 10 },
  ];
  const dotBoxes: Rect[] = dots.map(({ pt: [dx, dy], radius }) => ({
    x: dx - radius,
    y: dy - radius,
    w: radius * 2,
    h: radius * 2,
  }));

  // 采样线段点以惩罚标签压线
  const sampleLine = (pts: Point[], step: number) =>
    pts.filter((_, i) => i % step === 0 || i === pts.length - 1);
  const activeSamples = sampleLine(activePts, 3);
  const bgSamples = sampleLine(bgPts, 6);

  const placed: PlacedLabel[] = [];
  const placedRects: Rect[] = [];

  const sorted = [...requests].sort((a, b) => b.priority - a.priority);
  for (const req of sorted) {
    const w = estimateTextWidth(req.text, LABEL_FONT);
    const h = LABEL_H;
    const [ax, ay] = req.anchor;

    const candidates: Array<{ rx: number; ry: number; pref: number }> = [
      // 优先贴近点位的 8 个方向
      { rx: ax + 10, ry: ay - h / 2, pref: 0 }, // E
      { rx: ax - w - 10, ry: ay - h / 2, pref: 2 }, // W
      { rx: ax - w / 2, ry: ay - h - 9, pref: 3 }, // N
      { rx: ax - w / 2, ry: ay + 9, pref: 4 }, // S
      { rx: ax + 9, ry: ay - h - 5, pref: 6 }, // NE
      { rx: ax - w - 9, ry: ay - h - 5, pref: 7 }, // NW
      { rx: ax + 9, ry: ay + 6, pref: 8 }, // SE
      { rx: ax - w - 9, ry: ay + 6, pref: 9 }, // SW
      // 稍远一圈的备用位置，防止密集区（如长三角/多段）碰撞
      { rx: ax - w / 2, ry: ay - h - 22, pref: 20 },
      { rx: ax - w / 2, ry: ay + 22, pref: 21 },
      { rx: ax + 22, ry: ay - h / 2, pref: 22 },
      { rx: ax - w - 22, ry: ay - h / 2, pref: 23 },
      { rx: ax + 18, ry: ay - h - 18, pref: 26 },
      { rx: ax - w - 18, ry: ay - h - 18, pref: 27 },
      { rx: ax + 18, ry: ay + 18, pref: 28 },
      { rx: ax - w - 18, ry: ay + 18, pref: 29 },
      // 再远一圈的兜底
      { rx: ax - w / 2, ry: ay - h - 38, pref: 45 },
      { rx: ax - w / 2, ry: ay + 38, pref: 46 },
      { rx: ax - w - 36, ry: ay - h - 8, pref: 48 },
      { rx: ax - w - 36, ry: ay + 12, pref: 49 },
    ];

    let bestScore = Infinity;
    let bestRect: Rect = clampRect({ x: ax + 10, y: ay - h / 2, w, h }, width, height);

    for (const c of candidates) {
      const raw: Rect = { x: c.rx, y: c.ry, w, h };
      const rect = clampRect(raw, width, height);
      let score = c.pref;
      // 被视口夹回会靠近圆点，给一个惩罚
      if (rect.x !== raw.x || rect.y !== raw.y) score += 28;

      for (const ob of fixedObstacles) {
        score += overlapArea(rect, ob) * 200;
      }
      for (const pb of placedRects) {
        const padded: Rect = { x: pb.x - 4, y: pb.y - 3, w: pb.w + 8, h: pb.h + 6 };
        score += overlapArea(rect, padded) * 60;
      }
      for (const db of dotBoxes) {
        score += overlapArea(rect, db) * 25;
      }
      // 尽量不压高亮黄线
      for (const [px, py] of activeSamples) {
        if (
          px >= rect.x - 3 &&
          px <= rect.x + rect.w + 3 &&
          py >= rect.y - 3 &&
          py <= rect.y + rect.h + 3
        ) {
          score += 18;
        }
      }
      for (const [px, py] of bgSamples) {
        if (px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h) {
          score += 1.5;
        }
      }
      if (score < bestScore) {
        bestScore = score;
        bestRect = rect;
      }
    }

    placedRects.push(bestRect);
    placed.push({
      key: req.key,
      text: req.text,
      x: round1(bestRect.x + bestRect.w / 2),
      y: round1(bestRect.y + bestRect.h / 2 + 1),
      isEnd: req.isEnd,
    });
  }
  return placed;
}

/** 首页同行者档案右侧的中国路线小地图：纯装饰，文字里已有完整起止城市。 */
export default function CrewRouteMap({
  route,
  map,
  person,
  startText,
  endText,
  scsText,
}: CrewRouteMapProps) {
  const clipId = `crew-scs-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const { width, height, inset, paths } = map;

  const fullRoutePts = useMemo(() => smoothSlice(route, 0, route.length - 1), [route]);
  const fullRouteD = useMemo(() => toPathD(fullRoutePts), [fullRoutePts]);

  const { stints, labels } = useMemo(() => {
    const built = person.stints.flatMap((stint) => {
      if (!stint.path) return [];
      const [from, to] = stint.path;
      const pts = smoothSlice(route, from, to);
      if (pts.length === 0) return [];
      const cum = cumulativeLengths(pts);
      const totalLen = cum[cum.length - 1] ?? 0;
      const startPt = pts[0];
      const endPt = pts[pts.length - 1];
      const midSample = sampleAtLength(pts, cum, totalLen * 0.5);

      const arrows: Array<{ pt: Point; angle: number }> = [];
      if (totalLen >= TWO_ARROWS_ARC) {
        arrows.push(sampleAtLength(pts, cum, totalLen * 0.34));
        arrows.push(sampleAtLength(pts, cum, totalLen * 0.68));
      } else if (totalLen >= ONE_ARROW_ARC) {
        arrows.push(sampleAtLength(pts, cum, totalLen * 0.52));
      }

      return [
        {
          id: stint.id,
          d: toPathD(pts),
          pts,
          totalLen,
          startPt,
          endPt,
          midPt: midSample.pt,
          isShort: totalLen < SHORT_ARC_RING,
          arrows,
          startLabel: stint.startStopLabel ?? stint.startLocation,
          endLabel: stint.endStopLabel ?? stint.endLocation ?? stint.startLocation,
        },
      ];
    });

    const requests: LabelRequest[] = [];
    const allDots: Array<{ pt: Point; radius: number }> = [];
    const allActivePts: Point[] = [];

    for (const s of built) {
      allDots.push({ pt: s.startPt, radius: 7 }, { pt: s.endPt, radius: 8 });
      if (s.isShort) {
        allDots.push({ pt: s.midPt, radius: 20 });
      }
      allActivePts.push(...s.pts);
      const endDist = Math.hypot(s.endPt[0] - s.startPt[0], s.endPt[1] - s.startPt[1]);
      if (endDist < MERGE_DIST || s.startLabel === s.endLabel) {
        requests.push({
          key: `${s.id}-merged`,
          text: s.startLabel === s.endLabel ? s.startLabel : `${s.startLabel} → ${s.endLabel}`,
          anchor: s.midPt,
          isEnd: true,
          priority: 3,
        });
      } else {
        requests.push({
          key: `${s.id}-start`,
          text: s.startLabel,
          anchor: s.startPt,
          isEnd: false,
          priority: 1,
        });
        requests.push({
          key: `${s.id}-end`,
          text: s.endLabel,
          anchor: s.endPt,
          isEnd: true,
          priority: 2,
        });
      }
    }

    const legendWidth = Math.max(110, estimateTextWidth(`${startText}   ${endText}`, 14) + 34);
    const placed = placeLabels(requests, {
      width,
      height,
      inset: { x: inset.x, y: inset.y, w: inset.width, h: inset.height },
      legend: { x: 10, y: height - 30, w: legendWidth, h: 24 },
      dots: allDots,
      activePts: allActivePts,
      bgPts: fullRoutePts,
    });

    return { stints: built, labels: placed };
  }, [person.stints, route, width, height, inset, startText, endText, fullRoutePts]);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className="h-auto w-full rounded-lg border border-surface-warm-border"
      style={{ backgroundColor: MAP_PAPER }}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={inset.x} y={inset.y} width={inset.width} height={inset.height} rx={4} />
        </clipPath>
      </defs>

      {/* 中国陆地外轮廓底描 + 纸白省域与细省界 */}
      <g>
        <path
          d={paths.land}
          fill={MAP_LAND}
          stroke={MAP_OUTLINE}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
        <path
          d={paths.land}
          fill={MAP_LAND}
          stroke={MAP_PROVINCE_LINE}
          strokeWidth={0.85}
          strokeLinejoin="round"
        />
        {/* 澎湖、钓鱼岛、赤尾屿等台湾附属岛屿 */}
        <path
          d={paths.islands}
          fill="none"
          stroke={MAP_OUTLINE}
          strokeWidth={2.2}
          strokeLinecap="round"
        />
        {/* 台湾以东段 */}
        <path
          d={paths.eastDash}
          fill="none"
          stroke={MAP_DASH}
          strokeWidth={1.15}
          strokeLinecap="round"
        />
      </g>

      {/* 南海诸岛附图（含完整十段线与西沙/中沙/南沙群岛） */}
      <g data-crew-map-inset="true">
        <rect
          x={inset.x}
          y={inset.y}
          width={inset.width}
          height={inset.height}
          rx={4}
          fill={MAP_PAPER}
          stroke={MAP_OUTLINE}
          strokeWidth={0.9}
        />
        <g clipPath={`url(#${clipId})`}>
          <path
            d={paths.insetLand}
            fill={MAP_LAND}
            stroke={MAP_PROVINCE_LINE}
            strokeWidth={0.6}
            strokeLinejoin="round"
          />
          <path
            d={paths.insetIslands}
            fill="none"
            stroke={MAP_DASH}
            strokeWidth={1.45}
            strokeLinecap="round"
          />
          <path
            d={paths.insetDashes}
            fill="none"
            stroke={MAP_DASH}
            strokeWidth={1.25}
            strokeLinecap="round"
          />
        </g>
        <text
          x={inset.x + inset.width / 2}
          y={inset.y + inset.height - 6}
          textAnchor="middle"
          fontSize={10.5}
          fontWeight={500}
          className="fill-neutral-500"
        >
          {scsText}
        </text>
      </g>

      {/* 全程 207 天环线（安静暖灰底线） */}
      <path
        d={fullRouteD}
        fill="none"
        stroke={MAP_ROUTE_BG}
        strokeWidth={1.6}
        strokeOpacity={0.55}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* 这位同行者在车上的路段 */}
      {stints.map((s) => (
        <g key={s.id} data-crew-stretch>
          {/* 短路段静态定位圈，帮助一眼找到 */}
          {s.isShort && (
            <>
              <circle
                cx={round1(s.midPt[0])}
                cy={round1(s.midPt[1])}
                r={17}
                className="fill-brand"
                fillOpacity={0.14}
              />
              <circle
                cx={round1(s.midPt[0])}
                cy={round1(s.midPt[1])}
                r={17}
                fill="none"
                strokeWidth={1.1}
                className="stroke-brand-dark"
                strokeOpacity={0.5}
              />
            </>
          )}
          {/* 纸白描边，穿过省界依然干净 */}
          <path
            d={s.d}
            fill="none"
            stroke={MAP_LAND}
            strokeWidth={7.2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d={s.d}
            fill="none"
            strokeWidth={4.8}
            strokeLinejoin="round"
            strokeLinecap="round"
            className="stroke-brand-dark"
          />
          <path
            d={s.d}
            fill="none"
            strokeWidth={2.6}
            strokeLinejoin="round"
            strokeLinecap="round"
            className="stroke-brand"
          />
          {/* 方向箭头 */}
          {s.arrows.map((a) => (
            <path
              key={`${s.id}-arrow-${round1(a.pt[0])}-${round1(a.pt[1])}`}
              d="M-5.8 -5.0L6.0 0L-5.8 5.0L-2.8 0Z"
              transform={`translate(${round1(a.pt[0])} ${round1(a.pt[1])}) rotate(${round1(a.angle)})`}
              stroke={MAP_LAND}
              strokeWidth={1.4}
              strokeLinejoin="round"
              className="fill-brand-dark"
              style={{ paintOrder: 'stroke' }}
            />
          ))}
        </g>
      ))}

      {/* 起终点圆点统一画在最上层，多段时不互相压住 */}
      {stints.map((s) => (
        <g key={`${s.id}-dots`}>
          <circle
            cx={round1(s.startPt[0])}
            cy={round1(s.startPt[1])}
            r={4.2}
            fill={MAP_LAND}
            strokeWidth={2}
            className="stroke-brand-dark"
          />
          <circle
            cx={round1(s.endPt[0])}
            cy={round1(s.endPt[1])}
            r={5.2}
            stroke={MAP_LAND}
            strokeWidth={1.6}
            className="fill-brand-dark"
          />
        </g>
      ))}

      {/* 起终点城市标注（带纸白光晕，避开南海附图、图例与圆点） */}
      {labels.map((label) => (
        <text
          key={label.key}
          data-crew-map-label={label.key}
          x={label.x}
          y={label.y}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={LABEL_FONT}
          fontWeight={label.isEnd ? 700 : 500}
          className={label.isEnd ? 'fill-neutral-900' : 'fill-neutral-700'}
          style={{
            paintOrder: 'stroke',
            stroke: MAP_LAND,
            strokeWidth: 4.5,
            strokeLinejoin: 'round',
          }}
        >
          {label.text}
        </text>
      ))}

      {/* 左下角安静图例 */}
      <g transform={`translate(16 ${height - 17})`} className="fill-neutral-500">
        <circle
          cx={4}
          cy={-4}
          r={3.6}
          fill={MAP_LAND}
          strokeWidth={1.7}
          className="stroke-brand-dark"
        />
        <text x={12} y={0} fontSize={13.5} fontWeight={500}>
          {startText}
        </text>
        <circle
          cx={startText.length > 3 ? 62 : 52}
          cy={-4}
          r={4.2}
          stroke={MAP_LAND}
          strokeWidth={1.2}
          className="fill-brand-dark"
        />
        <text x={startText.length > 3 ? 70 : 60} y={0} fontSize={13.5} fontWeight={500}>
          {endText}
        </text>
      </g>
    </svg>
  );
}
