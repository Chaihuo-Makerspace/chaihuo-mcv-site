import { PROJECT_FINALE_DATE } from '@/config/project';
import boardingsData from '@/data/boardings.json';
import teamData from '@/data/team.json';
import yuqueJournalsData from '@/data/yuque-journals.json';
import { resolveDates } from '@/features/route-map/route-legs';
import type { Stop } from '@/features/route-map/stops-loader';
import type { Locale } from '@/i18n/index';
import { formatYuqueCardTitle } from '@/lib/journal-card';
import { resolveAvatar } from '@/lib/people';

/**
 * 首页「同行者档案」的数据装配。
 *
 * 贡献写在 team.json，每条都指向一篇日记作依据；天数、城市和路段从
 * boardings.json 与站点推导。
 *
 * 会查派生图是否存在，只能在 .astro frontmatter 里调用。
 */

export interface CrewStint {
  id: string;
  role: string;
  startLocation: string;
  endLocation: string | null;
  /** 走过的路段在 route 里的首尾下标 */
  path: [number, number] | null;
}

export interface CrewPerson {
  id: string;
  name: string;
  face: string;
  portrait: string;
  /** 在路上做了什么 */
  contribution: string;
  source: { title: string; href: string } | null;
  stints: CrewStint[];
  days: number;
  cityCount: number;
}

export interface CrewArchiveData {
  people: CrewPerson[];
  /** 全程路线点，已投影到 ROUTE_VIEW 画布 */
  route: [number, number][];
}

export const ROUTE_VIEW = { width: 1000, height: 640, padding: 24 };

const DAY_MS = 86_400_000;

type Boarding = {
  id: string;
  crewId: string;
  role: string;
  boardedAt: { date: string; location: string; location_en: string };
  disembarkedAt: {
    date: string;
    location: string;
    location_en: string;
    handoffTo?: string;
  } | null;
};

const daysBetween = (start: string, end: string) =>
  Math.max(1, Math.round((Date.parse(end) - Date.parse(start)) / DAY_MS));

const unique = <T>(items: T[]) => [...new Set(items)];

/** 等距圆柱投影，按中国中部纬度压缩经度，等比缩放并居中。 */
function projectRoute(stops: Stop[]): [number, number][] {
  const xs = stops.map((s) => s.lng * Math.cos((35 * Math.PI) / 180));
  const ys = stops.map((s) => -s.lat);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const spanX = Math.max(...xs) - minX;
  const spanY = Math.max(...ys) - minY;
  const { width, height, padding } = ROUTE_VIEW;
  const scale = Math.min((width - padding * 2) / spanX, (height - padding * 2) / spanY);
  const offsetX = (width - spanX * scale) / 2;
  const offsetY = (height - spanY * scale) / 2;
  return stops.map((_, i) => [
    Math.round(offsetX + (xs[i] - minX) * scale),
    Math.round(offsetY + (ys[i] - minY) * scale),
  ]);
}

/**
 * 一段任期覆盖的站点范围。
 *
 * 以日期为准。上车时车通常已停在当地（站点日期早于上车日），下车地也可能次日才
 * 记为到达，所以首尾各允许多取一站，前提是站名与上下车地点一致。
 */
function stintPath(
  boarding: Boarding,
  stops: Stop[],
  dates: (string | null)[],
  labelIn: (location: { location: string; location_en: string }) => string,
): [number, number] | null {
  const start = boarding.boardedAt.date;
  const end = boarding.disembarkedAt?.date ?? '9999';
  const inRange = dates.flatMap((d, i) =>
    d && stops[i].visited && d >= start && d <= end ? i : [],
  );
  if (inRange.length === 0) return null;
  let first = inRange[0];
  let last = inRange[inRange.length - 1];
  if (stops[first - 1]?.label === labelIn(boarding.boardedAt)) first -= 1;
  if (boarding.disembarkedAt && stops[last].label !== labelIn(boarding.disembarkedAt)) {
    const next = stops[last + 1];
    if (next?.visited && next.label === labelIn(boarding.disembarkedAt)) last += 1;
  }
  return [first, last];
}

export function buildCrewArchive(cities: Stop[], locale: Locale): CrewArchiveData {
  const stops = [...cities].sort((a, b) => a.order - b.order);
  const dates = resolveDates(stops);
  const boardings = (boardingsData as Boarding[]).toSorted((a, b) =>
    a.boardedAt.date.localeCompare(b.boardedAt.date),
  );
  const labelIn = (place: { location: string; location_en: string }) =>
    locale === 'en' ? place.location_en : place.location;

  const people = unique(boardings.map((b) => b.crewId)).flatMap((id): CrewPerson[] => {
    const member = teamData.find((m) => m.id === id);
    // 日记里没有具体记录的人只留在上方时间轴
    if (!member?.contribution) return [];
    const own = boardings.filter((b) => b.crewId === id);
    const stints = own.map(
      (b): CrewStint => ({
        id: b.id,
        role: b.role,
        startLocation: labelIn(b.boardedAt),
        endLocation: b.disembarkedAt ? labelIn(b.disembarkedAt) : null,
        path: stintPath(b, stops, dates, labelIn),
      }),
    );
    const visited = stints.flatMap(({ path }) =>
      path ? stops.slice(path[0], path[1] + 1).filter((s) => s.visited) : [],
    );
    const source = yuqueJournalsData.journals.find((j) => j.slug === member.contributionSource);
    return [
      {
        id,
        name: (locale === 'en' && member.name_en) || member.name,
        face: resolveAvatar(member.image, 'face'),
        portrait: resolveAvatar(member.image, 'portrait'),
        contribution: (locale === 'en' ? member.contribution_en : member.contribution) ?? '',
        source: source ? { title: formatYuqueCardTitle(source.title), href: source.href } : null,
        stints,
        days: own.reduce(
          (sum, b) =>
            sum + daysBetween(b.boardedAt.date, b.disembarkedAt?.date ?? PROJECT_FINALE_DATE),
          0,
        ),
        // 途经点不算城市；重访站 routeOnly 且带 revisitOf，按同名去重后仍算到过
        cityCount: unique(visited.filter((s) => !s.routeOnly || s.revisitOf).map((s) => s.label))
          .length,
      },
    ];
  });

  return { people, route: projectRoute(stops) };
}
