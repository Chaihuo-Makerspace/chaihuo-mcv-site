// Project-level constants derived from the active expedition in src/data/expeditions.json.
// PROJECT_PLANNED_DAYS is the single source for the journey length:
// the home timeline axis, the「/ N 天」counter and every「N 天」line in src/i18n read it.
// 启动时的 press 报道标题与 00-shenzhen 出发记录是历史原文，不跟随修改。

import { getActiveExpedition } from '@/lib/fleet';

const activeExpedition = getActiveExpedition();

export const PROJECT_START = activeExpedition.startDate;
export const PROJECT_FINALE_DATE = activeExpedition.finaleDate;
export const PROJECT_PLANNED_DAYS = activeExpedition.plannedDays;

const computeEndDate = (start: string, days: number): string => {
  const d = new Date(`${start}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

export const PROJECT_END = computeEndDate(PROJECT_START, PROJECT_PLANNED_DAYS);

// 行程按实际站点延后时（如 2026-10 改线，恩施→广东 11-11 才收尾），首页时间轴
// 需要覆盖到最后一站，否则末尾的计划段被压成几像素宽，省名挤出自己的段。
// 时间轴取 PROJECT_END 与「最后一站 + 1 天」中较晚者，行程再延后也不会被截断。
export const timelineEndFor = (lastStopDate: string | undefined): string => {
  if (!lastStopDate) return PROJECT_END;
  const end = computeEndDate(lastStopDate, 1);
  return end > PROJECT_END ? end : PROJECT_END;
};
