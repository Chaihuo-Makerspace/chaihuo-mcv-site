import { ArrowRight, Compass, MapPin, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CAPTAINS_DIARY_PDF_URL } from '@/config/downloads';
import { type Locale, localePath } from '@/i18n/index';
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
  cityId?: string | null;
  cityLabel?: string | null;
  provinceLabel?: string | null;
}

interface FeaturedReport {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  cityLabel: string;
  activities: string[];
}

interface Props {
  yuqueJournals?: YuqueJournalCard[];
  featuredReports?: FeaturedReport[];
  locale?: Locale;
  t: Record<string, string>;
}

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-dark focus-visible:ring-offset-1';

export default function JournalsContent({
  yuqueJournals = [],
  featuredReports = [],
  locale = 'zh',
  t,
}: Props) {
  // 筛选状态与 ?category= / ?province= / ?q= 双向同步（popstate 也要跟上）
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeProvince, setActiveProvince] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const syncFiltersFromUrl = useCallback(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    setActiveCategory(params.get('category') ?? 'all');
    setActiveProvince(params.get('province') ?? 'all');
    setSearchQuery(params.get('q') ?? '');
  }, []);

  useEffect(() => {
    syncFiltersFromUrl();
  }, [syncFiltersFromUrl]);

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

  const updateUrlParams = useCallback(
    (updates: { category?: string; province?: string; q?: string }, mode: 'push' | 'replace') => {
      if (typeof window === 'undefined') return;
      const params = new URLSearchParams(window.location.search);
      if (updates.category !== undefined) {
        if (updates.category === 'all') params.delete('category');
        else params.set('category', updates.category);
      }
      if (updates.province !== undefined) {
        if (updates.province === 'all') params.delete('province');
        else params.set('province', updates.province);
      }
      if (updates.q !== undefined) {
        const trimmed = updates.q.trim();
        if (!trimmed) params.delete('q');
        else params.set('q', trimmed);
      }
      const newSearch = params.toString();
      const newUrl = `${window.location.pathname}${newSearch ? `?${newSearch}` : ''}`;
      if (mode === 'replace') window.history.replaceState(null, '', newUrl);
      else window.history.pushState(null, '', newUrl);
    },
    [],
  );

  const handleCategoryChange = (category: string) => {
    setActiveCategory(category);
    updateUrlParams({ category }, 'push');
  };

  const handleProvinceChange = (province: string) => {
    setActiveProvince(province);
    updateUrlParams({ province }, 'push');
  };

  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    updateUrlParams({ q }, 'replace');
  };

  // 空态一键复位：所有筛选条件与 URL 参数同步清空
  const resetFilters = () => {
    setActiveCategory('all');
    setActiveProvince('all');
    setSearchQuery('');
    updateUrlParams({ category: 'all', province: 'all', q: '' }, 'push');
  };

  const journalCategory = useCallback(
    (j: YuqueJournalCard): SceneId => (isSceneId(j.category) ? j.category : DEFAULT_SCENE),
    [],
  );

  const provinceOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const j of yuqueJournals) {
      if (!j.provinceLabel) continue;
      counts.set(j.provinceLabel, (counts.get(j.provinceLabel) ?? 0) + 1);
    }
    const collatorLocale = locale === 'zh' ? 'zh-CN' : 'en';
    return [...counts.entries()]
      .sort(([a], [b]) => a.localeCompare(b, collatorLocale))
      .map(([label, count]) => ({ label, count }));
  }, [yuqueJournals, locale]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredYuqueJournals = useMemo(() => {
    return yuqueJournals.filter((j) => {
      if (activeCategory !== 'all' && journalCategory(j) !== activeCategory) return false;
      if (activeProvince !== 'all' && j.provinceLabel !== activeProvince) return false;
      if (normalizedQuery) {
        const displayTitle = formatYuqueCardTitle(j.title);
        const haystack = [displayTitle, j.title, j.cityLabel ?? '', j.provinceLabel ?? '']
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(normalizedQuery)) return false;
      }
      return true;
    });
  }, [yuqueJournals, activeCategory, activeProvince, normalizedQuery, journalCategory]);

  const hasNarrowingFilter = activeProvince !== 'all' || normalizedQuery.length > 0;
  const routeMapHref = useMemo(() => {
    const uniqueCityIds = new Set(
      filteredYuqueJournals.map((j) => j.cityId).filter((id): id is string => Boolean(id)),
    );
    const base = localePath('/route', locale);
    if (uniqueCityIds.size === 1) {
      const [onlyCityId] = uniqueCityIds;
      return `${base}?city=${encodeURIComponent(onlyCityId)}`;
    }
    return base;
  }, [filteredYuqueJournals, locale]);

  const categoryCounts = useMemo(
    () =>
      Object.fromEntries(
        SCENES.map((key) => [key, yuqueJournals.filter((j) => journalCategory(j) === key).length]),
      ) as Record<SceneId, number>,
    [yuqueJournals, journalCategory],
  );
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

      {/* 已发布的站内双语深度纪实 —— 纯站内链接、无图片，不计入语雀卡片数 */}
      {featuredReports.length > 0 && (
        <section className="pb-8">
          <div className="page-rail flex flex-col gap-4">
            {featuredReports.map((report) => (
              <a
                key={report.slug}
                href={localePath(`/journals/${report.slug}`, locale)}
                className={`group block cursor-pointer rounded-xl border border-surface-warm-border border-l-4 border-l-brand bg-surface-warm/70 px-6 py-5 transition-colors duration-200 hover:border-neutral-400 hover:border-l-brand-dark ${FOCUS_RING}`}
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-500">
                  <span
                    className={`font-semibold text-brand-dark ${
                      locale === 'zh' ? 'tracking-[0.08em]' : 'tracking-[0.14em] uppercase'
                    }`}
                  >
                    {t['featured.label']}
                  </span>
                  <span className="tabular-nums">
                    {report.cityLabel}
                    {' · '}
                    {formatYuqueJournalDate(report.date, locale)}
                  </span>
                </div>
                <h2 className="mt-2 text-xl font-bold text-neutral-900 leading-snug">
                  {report.title}
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-neutral-600">
                  {report.excerpt}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                  {report.activities.length > 0 ? (
                    <span className="text-neutral-500">{report.activities.join(' · ')}</span>
                  ) : (
                    <span />
                  )}
                  <span className="inline-flex items-center gap-1 font-semibold text-neutral-900 transition-colors duration-200 group-hover:text-brand-dark">
                    <span>{t['featured.read']}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      <section
        className={`sticky ${navHidden ? 'top-0' : 'top-[64px]'} z-40 border-t border-neutral-200 border-b border-neutral-300 bg-surface-card py-4 shadow-xs`}
      >
        <div className="page-rail flex flex-wrap items-center justify-between gap-3">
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

          <div className="flex w-full flex-wrap items-center gap-2 md:w-auto">
            {provinceOptions.length > 0 && (
              <select
                aria-label={t['filter.provinceAria']}
                value={activeProvince}
                onChange={(e) => handleProvinceChange(e.target.value)}
                className={`h-9 min-w-0 max-w-full cursor-pointer rounded-full border border-neutral-300 bg-surface-card px-3 text-sm text-neutral-700 transition-colors duration-200 hover:border-neutral-900 ${FOCUS_RING}`}
              >
                <option value="all">{t['filter.allProvinces']}</option>
                {provinceOptions.map(({ label, count }) => (
                  <option key={label} value={label}>
                    {label} ({count})
                  </option>
                ))}
              </select>
            )}
            <div className="relative min-w-0 flex-1 md:w-56 md:flex-none">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label={t['filter.searchAria']}
                placeholder={t['filter.searchPlaceholder']}
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                className={`h-9 w-full min-w-0 rounded-full border border-neutral-300 bg-surface-card pl-9 pr-3 text-sm text-neutral-900 placeholder:text-neutral-400 transition-colors duration-200 hover:border-neutral-500 ${FOCUS_RING}`}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Cards Grid —— 卡片直接就是 <a>，没有逐张 motion 包裹 */}
      <section className="pt-8 pb-16">
        <div className="page-rail">
          {hasNarrowingFilter && filteredYuqueJournals.length > 0 && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-sm text-neutral-500">
              <p className="tabular-nums">
                {(t['filter.resultCount'] ?? '{n}').replace(
                  '{n}',
                  String(filteredYuqueJournals.length),
                )}
              </p>
              <a
                href={routeMapHref}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full border border-neutral-300 bg-surface-card px-3 py-1 text-xs font-medium text-neutral-700 transition-colors duration-200 hover:border-neutral-900 hover:text-neutral-900 ${FOCUS_RING}`}
              >
                <MapPin className="h-3.5 w-3.5 text-brand-dark" aria-hidden="true" />
                <span>{t['filter.viewOnMap']}</span>
              </a>
            </div>
          )}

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
                        {entry.cityLabel
                          ? `${entry.cityLabel}${entry.provinceLabel ? ` · ${entry.provinceLabel}` : ''} · `
                          : ''}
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
