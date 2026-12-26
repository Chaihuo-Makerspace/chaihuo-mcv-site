import { PROJECT_FINALE_DATE } from '@/config/project';
import boardingsData from '@/data/boardings.json';
import teamData from '@/data/team.json';
import type { StopTime } from '@/features/route-map/expedition-timeline';
import type { Stop } from '@/features/route-map/stops-loader';
import { isRouteOnlyCity } from '@/features/route-map/types';
import type { Locale } from '@/i18n/index';
import { resolveAvatar } from '@/lib/people';

export interface StopCrewMember {
  id: string;
  name: string;
  role: string;
  avatarThumb: string;
}

type Boarding = {
  id: string;
  crewId: string;
  role: string;
  boardedAt: { date: string };
  disembarkedAt: { date: string } | null;
};

const ROLE_EN_FALLBACK: Record<string, string> = {
  领队: 'Team Lead',
  技术担当: 'Tech Lead',
  媒体担当: 'Media Lead',
  场景担当: 'Scenario Lead',
};

function localizeRole(
  boardingRole: string,
  member: { role: string; role_en?: string },
  locale: Locale,
): string {
  if (locale !== 'en') return boardingRole || member.role;
  if (boardingRole === member.role && member.role_en) return member.role_en;
  return ROLE_EN_FALLBACK[boardingRole] ?? member.role_en ?? boardingRole;
}

/**
 * Derive the active crew roster for each visited, non-routeOnly stop from
 * boardings.json and team.json using the stop's resolved timeline date.
 *
 * Calls resolveAvatar (node:fs existsSync) — run in .astro frontmatter only.
 */
export function buildCrewByCity(
  stops: Stop[],
  timeline: Map<string, StopTime>,
  locale: Locale,
): Record<string, StopCrewMember[]> {
  const memberById = new Map(teamData.map((m) => [m.id, m]));
  const boardings = [...(boardingsData as Boarding[])].sort((a, b) =>
    a.boardedAt.date.localeCompare(b.boardedAt.date),
  );
  const avatarCache = new Map<string, string>();
  const getAvatar = (image: string | undefined) => {
    if (!image) return '';
    const cached = avatarCache.get(image);
    if (cached !== undefined) return cached;
    const resolved = resolveAvatar(image, '64');
    avatarCache.set(image, resolved);
    return resolved;
  };

  const result: Record<string, StopCrewMember[]> = {};
  for (const stop of stops) {
    if (!stop.visited || isRouteOnlyCity(stop)) continue;
    const stopDate = timeline.get(stop.id)?.date;
    if (!stopDate) continue;

    const seen = new Set<string>();
    const roster: StopCrewMember[] = [];
    for (const boarding of boardings) {
      const startDate = boarding.boardedAt.date;
      const endDate = boarding.disembarkedAt?.date ?? PROJECT_FINALE_DATE;
      if (stopDate < startDate || stopDate > endDate) continue;
      if (seen.has(boarding.crewId)) continue;

      const member = memberById.get(boarding.crewId);
      if (!member) continue;
      seen.add(boarding.crewId);
      roster.push({
        id: member.id,
        name: (locale === 'en' && member.name_en) || member.name,
        role: localizeRole(boarding.role, member, locale),
        avatarThumb: getAvatar(member.image),
      });
    }

    if (roster.length > 0) {
      result[stop.id] = roster;
    }
  }

  return result;
}
