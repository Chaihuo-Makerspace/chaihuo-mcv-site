import { ArrowRight, BookOpen, Cpu, Factory, type LucideIcon, MapPin, Wrench } from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { MAP_BG } from '@/features/route-map/map-style';
import RoutePreview from '@/features/route-map/RoutePreview';
import type { ProjectableStop } from '@/features/route-map/types';
import type { Locale } from '@/i18n/index';
import { localePath } from '@/i18n/index';
import type { CrewArchiveData } from '@/lib/crew-archive';
import type { CarrierTerms, LocalizedExpedition, LocalizedVessel } from '@/lib/fleet';
import FleetArchiveBar from './FleetArchiveBar';
import JournalDownloadLink from './JournalDownloadLink';
import LiveVideos, { type LiveVideo } from './LiveVideos';
import RoleTimeline from './RoleTimeline';

interface TimelineSegment {
  id: string;
  role: string;
  crewId: string;
  name: string;
  image?: string;
  avatarThumb: string;
  avatarCard: string;
  startDate: string;
  endDate: string | null;
  handoffName: string | null;
  startLocation: string;
  endLocation: string | null;
}

interface TimelineData {
  roles: Array<{ key: string; label: string; sub?: string }>;
  segments: TimelineSegment[];
  monthMarkers: Array<{ label: string; pct: number }>;
  legs: Array<{
    key: string;
    label: string;
    fullName: string;
    startDate: string;
    endDate: string;
    planned: boolean;
  }>;
  projectStart: string;
  projectEnd: string;
  archive: CrewArchiveData;
}

interface EquipmentCategory {
  id: string;
  icon: string;
  title: string;
  items: Array<{ name: string; spec: string }>;
}

interface ExpeditionArchiveContentProps {
  expedition: LocalizedExpedition;
  allExpeditions: LocalizedExpedition[];
  vessel: LocalizedVessel;
  carrierTerms: CarrierTerms;
  stops: ProjectableStop[];
  originLabel: string;
  metrics: {
    days: number;
    roadKm?: number;
    cities: number;
    provinces: number;
    workshops?: number;
    journals: number;
  };
  equipment: EquipmentCategory[];
  timeline: TimelineData;
  videos: LiveVideo[];
  locale: Locale;
  t: Record<string, string>;
  homeT: Record<string, string>;
}

const EQUIPMENT_ICON_MAP: Record<string, LucideIcon> = {
  Cpu,
  Factory,
};

function formatTemplate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ''));
}

function formatDotDate(iso: string): string {
  return iso.replaceAll('-', '.');
}

export default function ExpeditionArchiveContent({
  expedition,
  allExpeditions,
  vessel,
  carrierTerms,
  stops,
  originLabel,
  metrics,
  equipment,
  timeline,
  videos,
  locale,
  t,
  homeT,
}: ExpeditionArchiveContentProps) {
  const eyebrowTracking = locale === 'zh' ? 'tracking-[0.12em]' : 'tracking-[0.22em] uppercase';
  const statusLabel =
    expedition.status === 'live'
      ? t['status.live']
      : expedition.status === 'upcoming'
        ? t['status.upcoming']
        : t['status.archived'];
  const statusClass =
    expedition.status === 'live'
      ? 'bg-brand text-brand-foreground border-brand'
      : 'bg-surface-card text-neutral-700 border-neutral-300';

  const isLoopComplete =
    stops.filter((stop) => !stop.routeOnly).length > 0 &&
    stops.filter((stop) => !stop.routeOnly).every((stop) => stop.visited);

  const equipmentItemCount = equipment.reduce((sum, category) => sum + category.items.length, 0);
  const numberLocale = locale === 'en' ? 'en-US' : 'zh-CN';

  const metricItems: Array<{ id: string; value: string; label: string }> = [
    {
      id: 'days',
      value: metrics.days.toLocaleString(numberLocale),
      label: t['dossier.metric.days'],
    },
    ...(metrics.roadKm != null
      ? [
          {
            id: 'distance',
            value: metrics.roadKm.toLocaleString(numberLocale),
            label: carrierTerms.distanceUnit,
          },
        ]
      : []),
    {
      id: 'cities',
      value: metrics.cities.toLocaleString(numberLocale),
      label: t['dossier.metric.cities'],
    },
    {
      id: 'provinces',
      value: metrics.provinces.toLocaleString(numberLocale),
      label: t['dossier.metric.provinces'],
    },
    ...(metrics.workshops != null
      ? [
          {
            id: 'workshops',
            value: metrics.workshops.toLocaleString(numberLocale),
            label: t['dossier.metric.workshops'],
          },
        ]
      : []),
    ...(metrics.journals > 0
      ? [
          {
            id: 'journals',
            value: metrics.journals.toLocaleString(numberLocale),
            label: t['dossier.metric.journals'],
          },
        ]
      : []),
  ];

  const pdfHint = expedition.diaryPdf
    ? formatTemplate(t['dossier.pdfHint'], expedition.diaryPdf.stats)
    : '';

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-surface">
        {/* ═══════ 1. 航程档案头 ═══════ */}
        <section className="bg-surface pt-28 md:pt-32 pb-14 md:pb-16">
          <div className="page-rail">
            <div className="flex flex-wrap items-center gap-2.5 mb-5">
              <p className={`text-xs font-semibold text-neutral-500 ${eyebrowTracking}`}>
                {t['dossier.eyebrow']}
              </p>
              <span className="text-neutral-300" aria-hidden="true">
                /
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-surface-card px-3 py-1 text-xs font-medium text-neutral-700">
                <span className="font-mono text-brand-dark">{vessel.unitCode}</span>
                <span className="text-neutral-300" aria-hidden="true">
                  ·
                </span>
                <span>{vessel.carrierLabel}</span>
                <span className="text-neutral-300" aria-hidden="true">
                  ·
                </span>
                <span>{vessel.name}</span>
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${statusClass}`}
              >
                {statusLabel}
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-neutral-900 mb-4">
              {expedition.title}
            </h1>
            <p className="text-base md:text-lg text-neutral-600 max-w-2xl leading-relaxed mb-4">
              {expedition.subtitle}
            </p>
            <p className="text-sm text-neutral-500 font-mono tabular-nums">
              <span className="font-sans mr-2">{t['dossier.period']}</span>
              {formatDotDate(expedition.startDate)} – {formatDotDate(expedition.finaleDate)}
            </p>

            {/* 已核验核心数据 */}
            <dl
              data-testid="expedition-metrics"
              className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-5 border-y border-neutral-200 py-6"
            >
              {metricItems.map((item) => (
                <div key={item.id} className="min-w-0">
                  <dd className="text-2xl md:text-3xl font-bold tabular-nums tracking-tight text-neutral-900">
                    {item.value}
                  </dd>
                  <dt className="mt-1 text-xs text-neutral-500">{item.label}</dt>
                </div>
              ))}
            </dl>

            {/* PDF 下载与快捷入口 */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {expedition.diaryPdf && (
                <JournalDownloadLink
                  href={expedition.diaryPdf.url}
                  label={t['dossier.pdf']}
                  hint={pdfHint}
                  className="max-w-full flex-wrap rounded-full bg-neutral-900 px-6 py-3 text-sm font-medium text-white hover:bg-brand hover:text-brand-foreground"
                />
              )}
              <a
                href={localePath('/route', locale)}
                className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-surface-card px-5 py-3 text-sm font-medium text-neutral-700 hover:border-neutral-900 hover:text-neutral-900 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <MapPin className="w-4 h-4 shrink-0 text-brand-dark" aria-hidden="true" />
                <span>{t['dossier.quick.route']}</span>
              </a>
              <a
                href={localePath('/journals', locale)}
                className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-surface-card px-5 py-3 text-sm font-medium text-neutral-700 hover:border-neutral-900 hover:text-neutral-900 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <BookOpen className="w-4 h-4 shrink-0 text-brand-dark" aria-hidden="true" />
                <span>{t['dossier.quick.journals']}</span>
              </a>
              <a
                href={localePath('/deconstruct', locale)}
                className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-surface-card px-5 py-3 text-sm font-medium text-neutral-700 hover:border-neutral-900 hover:text-neutral-900 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <Wrench className="w-4 h-4 shrink-0 text-brand-dark" aria-hidden="true" />
                <span>{t['dossier.quick.deconstruct']}</span>
              </a>
            </div>
          </div>
        </section>

        <FleetArchiveBar
          expeditions={allExpeditions}
          activeId={expedition.id}
          locale={locale}
          label={t['bar.label']}
          liveLabel={t['status.live']}
          archivedLabel={t['status.archived']}
        />

        {/* ═══════ 2. 闭环路线预览 ═══════ */}
        <section
          data-testid="expedition-route-section"
          className="bg-surface-card border-t border-neutral-200/80 py-16 md:py-20"
        >
          <div className="page-rail grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <p className={`text-xs font-semibold text-neutral-500 mb-3 ${eyebrowTracking}`}>
                {t['route.eyebrow']}
              </p>
              <h2 className="text-2xl md:text-3xl font-bold text-neutral-900 mb-4">
                {t['route.title']}
              </h2>
              <p className="text-sm md:text-base text-neutral-600 leading-relaxed mb-6">
                {formatTemplate(t['route.subtitle'], { origin: originLabel })}
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-600 mb-8">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-brand" aria-hidden="true" />
                  {t['route.legendVisited']}
                </span>
                {isLoopComplete ? (
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full border-2 border-brand-dark bg-surface-card"
                      aria-hidden="true"
                    />
                    {t['route.legendFinish']}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-neutral-500 bg-surface-card"
                      aria-hidden="true"
                    />
                    {t['route.legendPlanned']}
                  </span>
                )}
              </div>
              <a
                href={localePath('/route', locale)}
                className="inline-flex items-center gap-2 rounded-full bg-neutral-900 px-6 py-3 text-sm font-medium text-white hover:bg-brand hover:text-brand-foreground transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <span>{t['route.cta']}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>

            <div className="lg:col-span-7">
              <div
                className="relative w-full rounded-2xl overflow-hidden shadow-sm border border-neutral-200"
                style={{ aspectRatio: '4/3', backgroundColor: MAP_BG }}
              >
                <div className="absolute inset-0">
                  <RoutePreview
                    cities={stops}
                    ariaLabel={formatTemplate(t['route.previewAria'], { title: expedition.title })}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════ 3. 载具参数与硬件清单 ═══════ */}
        <section
          data-testid="expedition-vessel-section"
          className="bg-surface border-t border-neutral-200/80 py-16 md:py-20"
        >
          <div className="page-rail">
            <div className="mb-10 max-w-2xl">
              <p className={`text-xs font-semibold text-neutral-500 mb-3 ${eyebrowTracking}`}>
                {t['vessel.eyebrow']}
              </p>
              <h2 className="text-2xl md:text-3xl font-bold text-neutral-900 mb-3">
                {t['vessel.specsTitle']}
              </h2>
              <p className="text-sm md:text-base text-neutral-600 leading-relaxed">
                {vessel.tagline}
              </p>
            </div>

            <div className="rounded-2xl overflow-hidden border border-neutral-200 bg-surface-card mb-6">
              <img
                src={vessel.heroImage}
                alt={vessel.heroImageAlt}
                loading="lazy"
                width={2000}
                height={1620}
                className="w-full h-auto"
              />
            </div>

            <div
              data-testid="expedition-vessel-specs"
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4"
            >
              {vessel.specs.map((spec) => (
                <div
                  key={spec.id}
                  className="bg-surface-card rounded-lg border border-neutral-200/80 px-3 py-4 text-center"
                >
                  <div className="text-lg font-bold text-neutral-900 whitespace-nowrap">
                    {spec.value}
                  </div>
                  <div className="text-xs text-neutral-500 mt-1 whitespace-nowrap">
                    {spec.label}
                  </div>
                </div>
              ))}
            </div>

            {equipment.length > 0 && (
              <div className="mt-16 pt-12 border-t border-neutral-200">
                <div className="mb-8">
                  <h3 className="text-xl md:text-2xl font-bold text-neutral-900">
                    {t['vessel.equipmentTitle']}
                  </h3>
                  <p className="mt-2 text-sm text-neutral-500">
                    {formatTemplate(t['vessel.equipmentSubtitle'], { count: equipmentItemCount })}
                  </p>
                </div>
                <div
                  data-testid="expedition-equipment-manifest"
                  className={`grid grid-cols-1 ${
                    equipment.length === 2
                      ? 'md:grid-cols-2 gap-10 lg:gap-16'
                      : 'md:grid-cols-3 gap-10'
                  }`}
                >
                  {equipment.map((category) => {
                    const CategoryIcon = EQUIPMENT_ICON_MAP[category.icon] ?? Cpu;
                    return (
                      <div key={category.id}>
                        <div className="flex items-center gap-2.5 pb-3 border-b border-neutral-300">
                          <CategoryIcon
                            className="w-4 h-4 text-brand-dark shrink-0"
                            aria-hidden="true"
                          />
                          <h4 className="text-base font-semibold text-neutral-900">
                            {category.title}
                          </h4>
                        </div>
                        <ul className="divide-y divide-neutral-200/80">
                          {category.items.map((item) => (
                            <li
                              key={item.name}
                              data-equipment-item
                              className="py-3 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-3"
                            >
                              <span className="text-sm font-medium text-neutral-900 shrink-0">
                                {item.name}
                              </span>
                              <span className="font-mono text-xs text-neutral-600 sm:text-right">
                                {item.spec}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ═══════ 4. 4 岗位接力时间轴 & 同行者档案 ═══════ */}
        <RoleTimeline
          roles={timeline.roles}
          segments={timeline.segments}
          monthMarkers={timeline.monthMarkers}
          legs={timeline.legs}
          projectStart={timeline.projectStart}
          projectEnd={timeline.projectEnd}
          archive={timeline.archive}
          locale={locale}
          t={homeT}
        />

        {/* ═══════ 5. 纪录片影像归档 ═══════ */}
        {videos.length > 0 && (
          <div data-testid="expedition-videos-section" className="border-t border-neutral-200/80">
            <LiveVideos locale={locale} t={homeT} videos={videos} />
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
