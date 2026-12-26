import { ArrowUpRight, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { CrewArchiveData } from '@/lib/crew-archive';
import CrewRouteMap from './CrewRouteMap';

interface CrewArchiveProps {
  archive: CrewArchiveData;
  /** null = 没选人，只显示一排头像 */
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  roleLabel: Map<string, string>;
  t: Record<string, string>;
}

const EASE = [0.4, 0, 0.2, 1] as const;
const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-dark focus-visible:ring-offset-2';

function Initial({ name, className }: { name: string; className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-full w-full items-center justify-center bg-neutral-200 font-semibold text-neutral-600 ${className}`}
    >
      {Array.from(name.trim())[0]?.toUpperCase()}
    </span>
  );
}

export default function CrewArchive({
  archive,
  selectedId,
  onSelect,
  roleLabel,
  t,
}: CrewArchiveProps) {
  const reduceMotion = useReducedMotion();
  const { people, route, map } = archive;
  const person = people.find((p) => p.id === selectedId) ?? null;
  if (people.length === 0) return null;

  return (
    <section
      id="crew-archive"
      aria-labelledby="crew-archive-title"
      className="mt-12 border-t border-neutral-200 pt-8"
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 id="crew-archive-title" className="text-base font-semibold text-neutral-900">
          {t['timeline.archive.title']}
        </h3>
        <p className="text-sm text-neutral-500">{t['timeline.archive.hint']}</p>
      </div>

      {/* 按上车先后排列；默认黑白，安静地待着 */}
      <ul
        aria-label={t['timeline.archive.wallAria']}
        className="grid grid-cols-9 gap-1 md:grid-cols-[repeat(14,minmax(0,1fr))] xl:grid-cols-[repeat(27,minmax(0,1fr))]"
      >
        {people.map((p) => {
          const active = p.id === person?.id;
          return (
            <li key={p.id}>
              <button
                type="button"
                data-crew-face={p.id}
                aria-label={p.name}
                aria-pressed={active}
                title={p.name}
                onClick={() => onSelect(active ? null : p.id)}
                className={`group block aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-sm transition-colors duration-200 ${FOCUS_RING} ${
                  active ? 'ring-2 ring-brand-dark' : ''
                }`}
              >
                {p.face ? (
                  <img
                    src={p.face}
                    alt=""
                    width={160}
                    height={200}
                    loading="lazy"
                    className={`h-full w-full object-cover transition-[filter,opacity] duration-200 ${
                      active
                        ? ''
                        : 'opacity-80 grayscale group-hover:opacity-100 group-hover:grayscale-0 group-focus-visible:opacity-100 group-focus-visible:grayscale-0'
                    }`}
                  />
                ) : (
                  <Initial name={p.name} className="text-xs" />
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <div aria-live="polite">
        <AnimatePresence initial={false}>
          {person && (
            <motion.div
              key="panel"
              className="overflow-hidden"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.3, ease: EASE }}
            >
              <div
                data-crew-stage={person.id}
                className="relative mt-4 grid grid-cols-[88px_minmax(0,1fr)] gap-x-5 gap-y-4 rounded-xl bg-neutral-50 p-4 pr-12 md:min-h-[232px] md:grid-cols-[160px_minmax(0,1fr)] md:gap-x-8 lg:grid-cols-[160px_minmax(0,1fr)_264px] lg:gap-x-6 xl:grid-cols-[160px_minmax(0,1fr)_300px] xl:gap-x-8"
              >
                <div className="aspect-[4/5] self-start overflow-hidden rounded-lg bg-neutral-200">
                  {person.portrait ? (
                    <img
                      key={person.id}
                      src={person.portrait}
                      alt={person.name}
                      width={480}
                      height={600}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Initial name={person.name} className="text-4xl" />
                  )}
                </div>

                <div className="contents md:flex md:min-w-0 md:flex-col md:justify-center">
                  <div className="self-center md:self-auto">
                    <p className="text-xl font-bold text-neutral-900">{person.name}</p>
                    <p className="mt-1 text-sm text-neutral-600">
                      {[...new Set(person.stints.map((s) => roleLabel.get(s.role) ?? s.role))].join(
                        ' · ',
                      )}
                    </p>
                    <p className="mt-1 text-sm text-neutral-500">
                      {person.stints
                        .map((s) =>
                          s.endLocation && s.endLocation !== s.startLocation
                            ? `${s.startLocation} → ${s.endLocation}`
                            : s.startLocation,
                        )
                        .join(' / ')}
                      {' · '}
                      <span className="whitespace-nowrap">
                        {t['timeline.archive.days'].replace('{n}', String(person.days))}
                      </span>
                      {' · '}
                      <span className="whitespace-nowrap">
                        {t['timeline.archive.cities'].replace('{n}', String(person.cityCount))}
                      </span>
                    </p>
                  </div>
                  <div className="col-span-2 md:mt-4">
                    <p
                      data-crew-contribution
                      className="max-w-xl text-base leading-relaxed text-neutral-900 md:text-lg"
                    >
                      {person.contribution}
                    </p>
                    {person.source && (
                      <a
                        href={person.source.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`mt-2 inline-flex cursor-pointer items-start gap-1 rounded-sm py-1 text-sm text-neutral-500 transition-colors duration-200 hover:text-neutral-900 ${FOCUS_RING}`}
                      >
                        <span>
                          {t['timeline.archive.source']}
                          {' · '}
                          {person.source.title}
                        </span>
                        <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="hidden self-center lg:block">
                  <CrewRouteMap
                    route={route}
                    map={map}
                    person={person}
                    startText={t['timeline.archive.mapStart']}
                    endText={t['timeline.archive.mapEnd']}
                    scsText={t['timeline.archive.mapScs']}
                  />
                </div>

                <button
                  type="button"
                  aria-label={t['timeline.archive.close']}
                  onClick={() => onSelect(null)}
                  className={`absolute right-2 top-2 flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-neutral-500 transition-colors duration-200 hover:text-neutral-900 ${FOCUS_RING}`}
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
