import type { Locale } from '@/i18n/index';
import { localePath } from '@/i18n/index';
import type { LocalizedExpedition } from '@/lib/fleet';

interface FleetArchiveBarProps {
  expeditions: LocalizedExpedition[];
  activeId: string;
  locale: Locale;
  label: string;
  liveLabel: string;
  archivedLabel: string;
}

export default function FleetArchiveBar({
  expeditions,
  activeId,
  locale,
  label,
  liveLabel,
  archivedLabel,
}: FleetArchiveBarProps) {
  if (expeditions.length <= 1) return null;

  return (
    <div data-testid="fleet-archive-bar" className="bg-surface border-b border-neutral-200 text-sm">
      <div className="page-rail py-2.5 flex items-center gap-3 overflow-x-auto no-scrollbar">
        <span className="text-xs font-medium text-neutral-500 shrink-0 whitespace-nowrap">
          {label}
        </span>
        <div className="flex items-center gap-2 shrink-0">
          {expeditions.map((exp) => {
            const isActive = exp.id === activeId;
            const statusText = exp.status === 'live' ? liveLabel : archivedLabel;
            return (
              <a
                key={exp.id}
                href={localePath(`/expeditions/${exp.id}`, locale)}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs whitespace-nowrap transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                  isActive
                    ? 'border-neutral-900 bg-neutral-900 text-white font-medium'
                    : 'border-neutral-300 bg-surface-card text-neutral-700 hover:border-neutral-900 hover:text-neutral-900'
                }`}
              >
                <span>{exp.title}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
                    exp.status === 'live'
                      ? 'bg-brand text-brand-foreground'
                      : isActive
                        ? 'bg-white/15 text-white/90'
                        : 'bg-neutral-100 text-neutral-600'
                  }`}
                >
                  {statusText}
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
