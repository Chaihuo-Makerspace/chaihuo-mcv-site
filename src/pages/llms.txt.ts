import type { APIRoute } from 'astro';
import yuqueJournalsData from '@/data/yuque-journals.json';
import { loadLocalizedStops } from '@/features/route-map/stops-loader';
import about from '@/i18n/about';
import deconstruct from '@/i18n/deconstruct';
import expeditionsDict from '@/i18n/expeditions';
import guide from '@/i18n/guide';
import home from '@/i18n/home';
import journalsDict from '@/i18n/journals';
import live from '@/i18n/live';
import route from '@/i18n/route';
import ui from '@/i18n/ui';
import { getPublicExpeditions, localizeExpedition } from '@/lib/fleet';
import { formatYuqueCardTitle } from '@/lib/journal-card';
import { DEFAULT_SCENE, isSceneId, sceneLabel } from '@/lib/scenes.mjs';

export const prerender = true;

// llms.txt（https://llmstxt.org）：给生成式引擎的站点摘要与关键页面索引（GEO）。
// 全部内容取自 i18n 字典、stops 与语雀同步索引，不另写事实，避免与页面漂移。
export const GET: APIRoute = async ({ site }) => {
  const origin = (site ?? new URL('https://mcv.chaihuo.org')).origin;
  const [zhStops, enStops] = await Promise.all([
    loadLocalizedStops('zh'),
    loadLocalizedStops('en'),
  ]);

  const pages = (prefix: string, l: 'zh' | 'en') =>
    [
      ['/', home[l].title, home[l].description],
      ['/route/', route[l]['route.pageTitle'], route[l]['route.pageDesc']],
      ['/journals/', journalsDict[l].title, journalsDict[l].description],
      ['/deconstruct/', deconstruct[l].title, deconstruct[l].description],
      ['/live/', live[l].title, live[l].description],
      ['/guide/', guide[l].title, guide[l].description],
      ['/about/', about[l].title, about[l].description],
      ...getPublicExpeditions().map((exp) => {
        const loc = localizeExpedition(exp, l);
        return [
          `/expeditions/${exp.id}/`,
          `${loc.title} · ${expeditionsDict[l]['meta.titleSuffix']}`,
          loc.subtitle,
        ];
      }),
    ].map(([p, title, desc]) => `- [${title}](${origin}${prefix}${p}): ${desc}`);

  const cities = (stops: typeof zhStops) =>
    stops
      .filter((s) => s.visited && !s.routeOnly)
      .sort((a, b) => a.order - b.order)
      .map((s) => s.label)
      .join(' → ');

  const stopById = new Map(zhStops.map((s) => [s.id, s]));
  const journalLines = [...yuqueJournalsData.journals]
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))
    .map((j) => {
      const title = formatYuqueCardTitle(j.title);
      const city = stopById.get(j.city)?.label;
      const category = isSceneId(j.category) ? j.category : DEFAULT_SCENE;
      const meta = [city, sceneLabel('zh', category)].filter(Boolean).join(' · ');
      const prefix = j.date ? `${j.date} ` : '';
      return `- [${prefix}${title}](${j.href})${meta ? `（${meta}）` : ''}`;
    });

  const body = [
    `# ${ui.zh['site.name']}（${ui.en['site.name']}）`,
    '',
    `> ${ui.zh['site.description']}`,
    `> ${ui.en['site.description']}`,
    '',
    '由柴火创客空间（Chaihuo Makerspace, https://www.chaihuo.org）发起与运营。中文页面无前缀，英文镜像位于 /en/。',
    '',
    '## 页面（中文）',
    ...pages('', 'zh'),
    '',
    '## Pages (English)',
    ...pages('/en', 'en'),
    '',
    '## 抵达城市 / Cities visited',
    cities(zhStops),
    cities(enStops),
    '',
    `## 旅途日记 / Travel Journals (${yuqueJournalsData.journals.length} entries on Yuque)`,
    ...(yuqueJournalsData.source?.url
      ? [`知识库 / Source: ${yuqueJournalsData.source.url}`, '']
      : []),
    ...journalLines,
    '',
    '## Optional',
    `- [Sitemap](${origin}/sitemap.xml)`,
    '',
  ].join('\n');

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
