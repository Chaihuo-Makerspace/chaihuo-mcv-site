import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import yuqueJournalsData from '@/data/yuque-journals.json';
import type { Stop } from '@/features/route-map/stops-loader';
import type { Locale } from '@/i18n/index';
import { formatYuqueCardTitle } from '@/lib/journal-card';

export interface RouteJournal {
  slug: string;
  title: string;
  date: string;
  status: string;
  city: string;
  category?: string;
  href?: string;
  /** 保留可选字段以兼容地图卡片链接分支；当前全部日记直连语雀 */
  hasPage?: boolean;
  coverImage?: string;
  /** 208px WebP — 故事流卡片与地图照片钉 */
  coverThumb?: string;
  /** 480px WebP — 城市面板首篇大图 */
  coverCard?: string;
}

/** 路线页关联日记，直接来源于语雀同步数据。 */
export async function getRouteJournals(cities: Stop[], _locale: Locale): Promise<RouteJournal[]> {
  const stopIds = new Set(cities.map((c) => c.id));
  const yuque: RouteJournal[] = [];
  for (const j of yuqueJournalsData.journals) {
    if (!j.date || !stopIds.has(j.city)) continue;
    yuque.push({
      slug: j.slug,
      title: formatYuqueCardTitle(j.title),
      date: j.date,
      status: 'published',
      city: j.city,
      category: j.category,
      href: j.href,
      coverImage: j.coverImage ?? undefined,
    });
  }
  return withCoverDerivatives(yuque.sort((a, b) => b.date.localeCompare(a.date)));
}

/**
 * 把封面指向 `scripts/generate-cover-thumbs.mjs` 生成的派生图。
 *
 * 语雀原图是 960px / 中位 100KB,而路线页最大只渲染到 132px —— 直接用原图等于
 * 按 9 倍像素传输。派生图不入库(构建时生成),所以这里逐个查存在性:没生成时
 * 回退原图,dev 首次启动或 CI 漏跑都不会瞎掉。
 */
function withCoverDerivatives(journals: RouteJournal[]): RouteJournal[] {
  // dev 下 import.meta.url 是源码路径;构建预渲染时却是 dist/server 产物
  // 的路径,'../../public' 解析不到真实 public —— 两个候选都试,存在者胜。
  const publicDir = [
    fileURLToPath(new URL('../../public', import.meta.url)),
    join(process.cwd(), 'public'),
  ].find((dir) => existsSync(join(dir, 'yuque-journals')));
  const resolve = (cover: string, variant: 'thumb' | 'card'): string | undefined => {
    if (!publicDir) return undefined;
    const slash = cover.lastIndexOf('/');
    if (slash < 0) return undefined;
    const dir = cover.slice(0, slash);
    const name = cover.slice(slash + 1).replace(/\.[^.]+$/, '');
    const url = `${dir}/${variant}/${name}.webp`;
    return existsSync(join(publicDir, url)) ? url : undefined;
  };
  return journals.map((j) => {
    if (!j.coverImage) return j;
    return {
      ...j,
      coverThumb: resolve(j.coverImage, 'thumb') ?? j.coverImage,
      coverCard: resolve(j.coverImage, 'card') ?? j.coverImage,
    };
  });
}
