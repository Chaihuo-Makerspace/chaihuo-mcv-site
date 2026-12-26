import { Compass } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { CAPTAINS_DIARY_PDF_URL } from '@/config/downloads';
import type { Locale } from '@/i18n/index';
import { formatYuqueCardTitle, formatYuqueJournalDate } from '@/lib/journal-card';
import { DEFAULT_SCENE, isSceneId, SCENES, type SceneId, sceneLabel } from '@/lib/scenes.mjs';
import JournalDownloadLink from './JournalDownloadLink';

interface YuqueJournalCard {
  id: string;
  title: string;
  date: string | null;
  href: string;
  coverImage: string | null;
  category?: SceneId | string;
}

interface Props {
  yuqueJournals?: YuqueJournalCard[];
  locale?: Locale;
  t: Record<string, string>;
}

export default function JournalsContent({ yuqueJournals = [], locale = 'zh', t }: Props) {
  // 场景筛选是唯一的数据源筛选，状态与 ?category= 双向同步（popstate 也要跟上）
  const [activeCategory, setActiveCategory] = useState<string>('all');

  // Stable across renders (empty deps), so both effects run once on mount.
  const syncFiltersFromUrl = useCallback(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    setActiveCategory(params.get('category') ?? 'all');
  }, []);

  // Sync state with URL Search Params on mount
  useEffect(() => {
    syncFiltersFromUrl();
  }, [syncFiltersFromUrl]);

  // Keep filters in sync with browser history navigation
  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.addEventListener('popstate', syncFiltersFromUrl);
    return () => window.removeEventListener('popstate', syncFiltersFromUrl);
  }, [syncFiltersFromUrl]);

  // 导航滚动隐藏时（-translate-y-full），sticky 筛选栏贴到视口顶，不留 64px 死空白
  const [navHidden, setNavHidden] = useState(false);
  useEffect(() => {
    const nav = document.querySelector('nav');
    if (!nav) return;
    const update = () => setNavHidden(nav.classList.contains('-translate-y-full'));
    update();
    const observer = new MutationObserver(update);
    observer.observe(nav, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  // Update URL Search Params when the category changes
  const handleCategoryChange = (category: string) => {
    setActiveCategory(category);
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (category === 'all') {
      params.delete('category');
    } else {
      params.set('category', category);
    }
    const newSearch = params.toString();
    const newUrl = `${window.location.pathname}${newSearch ? `?${newSearch}` : ''}`;
    window.history.pushState(null, '', newUrl);
  };

  // 空态一键复位：分类回 'all'，URL 参数同步清掉
  const resetFilters = () => handleCategoryChange('all');

  const journalCategory = (j: YuqueJournalCard): SceneId =>
    isSceneId(j.category) ? j.category : DEFAULT_SCENE;
  const filteredYuqueJournals = yuqueJournals.filter(
    (j) => activeCategory === 'all' || journalCategory(j) === activeCategory,
  );
  const categoryCounts = Object.fromEntries(
    SCENES.map((key) => [key, yuqueJournals.filter((j) => journalCategory(j) === key).length]),
  ) as Record<SceneId, number>;
  const totalCount = yuqueJournals.length;

  return (
    <div className="min-h-screen bg-surface">
      {/* 顶部 Hero —— 纯静态标记：不靠 JS 入场，无脚本时也完整可见 */}
      <section className="pt-28 md:pt-32 pb-12 md:pb-14">
        <div className="page-rail">
          <div>
            <p
              className={`text-xs font-semibold text-neutral-500 mb-3 ${
                locale === 'zh' ? 'tracking-[0.12em]' : 'tracking-[0.22em] uppercase'
              }`}
            >
              {t['hero.subtitle']}
            </p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-neutral-900 mb-4">
              {t['hero.title']}
            </h1>
            <p className="text-base text-neutral-500 max-w-xl leading-relaxed">{t['hero.body']}</p>
            {t['hero.meta'] ? (
              <p className="mt-2 text-sm tabular-nums text-neutral-500">{t['hero.meta']}</p>
            ) : null}
            <div className="mt-6">
              <JournalDownloadLink
                href={CAPTAINS_DIARY_PDF_URL}
                label={t['hero.download']}
                hint={t['hero.downloadHint']}
                className="max-w-full flex-wrap rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-medium text-neutral-700 hover:border-neutral-900 hover:text-neutral-900"
              />
            </div>
          </div>
        </div>
      </section>

      <section
        className={`sticky ${navHidden ? 'top-0' : 'top-[64px]'} z-40 border-t border-neutral-200 border-b border-neutral-300 bg-surface-card py-4 shadow-xs`}
      >
        <div className="page-rail flex flex-wrap items-center justify-between gap-4">
          {/* biome-ignore lint/a11y/useSemanticElements: 筛选 chip 组无对应原生元素 */}
          <div
            role="group"
            aria-label={t['filter.categoryAria']}
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              aria-pressed={activeCategory === 'all'}
              onClick={() => handleCategoryChange('all')}
              className={`cursor-pointer rounded-full px-3 py-1.5 text-sm transition-colors duration-200 ${
                activeCategory === 'all'
                  ? 'bg-neutral-900 text-white'
                  : 'border border-neutral-300 text-neutral-700 hover:border-neutral-900'
              }`}
            >
              {t['filter.all']} {totalCount}
            </button>
            {SCENES.map((key) => {
              const selected = activeCategory === key;
              return (
                <button
                  type="button"
                  key={key}
                  aria-pressed={selected}
                  onClick={() => handleCategoryChange(key)}
                  className={`cursor-pointer rounded-full px-3 py-1.5 text-sm transition-colors duration-200 ${
                    selected
                      ? 'bg-neutral-900 text-white'
                      : 'border border-neutral-300 text-neutral-700 hover:border-neutral-900'
                  }`}
                >
                  {sceneLabel(locale, key)} {categoryCounts[key]}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Cards Grid —— 卡片直接就是 <a>，没有逐张 motion 包裹 */}
      <section className="pt-8 pb-16">
        <div className="page-rail">
          {filteredYuqueJournals.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredYuqueJournals.map((entry) => {
                const displayTitle = formatYuqueCardTitle(entry.title);
                return (
                  <a
                    key={entry.id}
                    href={entry.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex flex-col bg-surface-card rounded-lg overflow-hidden shadow-xs hover:shadow-lg hover:border-neutral-400 border border-neutral-300 transition-[box-shadow,border-color,transform] duration-300 hover:-translate-y-0.5"
                  >
                    <div className="aspect-[16/9] bg-neutral-100 overflow-hidden border-b border-neutral-300">
                      {entry.coverImage ? (
                        <img
                          src={entry.coverImage}
                          alt={entry.title}
                          className="w-full h-full object-cover group-hover:scale-[1.025] transition-transform duration-500"
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-full h-full flex items-end bg-neutral-200 p-5">
                          <span className="text-xs font-semibold text-neutral-500">
                            {formatYuqueJournalDate(entry.date, locale)}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col px-5 py-4">
                      <h3
                        title={displayTitle}
                        className="text-base font-bold text-neutral-900 line-clamp-2 leading-snug"
                      >
                        {displayTitle}
                      </h3>
                      <p className="text-sm text-neutral-500 mt-auto pt-3">
                        {sceneLabel(locale, journalCategory(entry))}
                        {' · '}
                        {formatYuqueJournalDate(entry.date, locale)}
                      </p>
                    </div>
                  </a>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-24 bg-surface-card border border-neutral-300 rounded-2xl shadow-xs">
              <Compass className="w-12 h-12 text-neutral-300 mx-auto mb-4 animate-spin [animation-duration:10s] motion-reduce:animate-none" />
              <h3 className="text-xl font-bold text-neutral-900 mb-2">{t['empty.title']}</h3>
              <p className="text-sm text-neutral-500 max-w-sm mx-auto">{t['empty.subtitle']}</p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 inline-flex cursor-pointer items-center rounded-full border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition-colors duration-200 hover:border-neutral-900 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                {t['filters.reset']}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
