import {
  ArrowRight,
  Bot,
  BrainCircuit,
  Camera,
  ChevronRight,
  CircuitBoard,
  Cpu,
  Factory,
  GraduationCap,
  HeartHandshake,
  type LucideIcon,
  MapPin,
  MessagesSquare,
  Mic,
  PlugZap,
  Presentation,
  Radar,
  RadioTower,
  Sparkles,
  Thermometer,
  Truck,
} from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import { useState } from 'react';
import type { Locale } from '@/i18n/index';
import { localePath } from '@/i18n/index';
import type { LocalizedVessel } from '@/lib/fleet';
import { defaultViewport, fadeUp, springTransition, stagger } from './motion';

// lucide-react's `Github` brand icon is deprecated (lucide-icons/lucide#670)
// and due for removal; inlined here with the same path data so the open
// source link keeps its icon without pulling in a new icon package.
function GithubIcon({
  className,
  'aria-hidden': ariaHidden,
}: {
  className?: string;
  'aria-hidden'?: boolean;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden={ariaHidden}
    >
      <title>GitHub</title>
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

// ─── Types ───

interface SolutionRef {
  id: string;
  url: string;
  image: string;
  title: string;
}

interface ProofStopRef {
  id: string;
  label: string;
}

interface TechModule {
  id: string;
  icon: string;
  category: string;
  title: string;
  subtitle: string;
  description: string;
  devices: string[];
  solution?: SolutionRef | null;
  proofStop?: ProofStopRef | null;
}

interface EquipmentItem {
  name: string;
  spec: string;
}

interface EquipmentCategory {
  id: string;
  icon: string;
  title: string;
  items: EquipmentItem[];
}

interface CompanionInfo {
  id: string;
  name: string;
  bio: string;
  image: string;
}

interface CocreationItem {
  id: string;
  icon: string;
  title: string;
  description: string;
}

interface Course {
  id: string;
  code: string;
  title: string;
  tagline: string;
  url: string;
  scenarios: string[];
  solutions: SolutionRef[];
}

interface NoteEntry {
  date: string;
  title: string;
  description: string;
  image: string;
  tags: string[];
  yuqueUrl?: string;
  width?: number;
  height?: number;
}

interface Props {
  vessels: LocalizedVessel[];
  activeVessel: LocalizedVessel;
  activeExpeditionId: string;
  archiveLinkLabel: string;
  vesselSwitcherLabel: string;
  techModules: TechModule[];
  equipment: EquipmentCategory[];
  companion: CompanionInfo;
  courses: Course[];
  directions: CocreationItem[];
  programs: CocreationItem[];
  notes: NoteEntry[];
  locale?: Locale;
  t: Record<string, string>;
}

// ─── Icon map ───

const ICON_MAP: Record<string, LucideIcon> = {
  Cpu,
  Bot,
  Camera,
  Factory,
  Mic,
  RadioTower,
  Thermometer,
  Radar,
  PlugZap,
  CircuitBoard,
  BrainCircuit,
  GraduationCap,
  HeartHandshake,
  MapPin,
  MessagesSquare,
  Truck,
};

const GITHUB_URL = 'https://github.com/Chaihuo-Makerspace/chaihuo-mcv-gears';
const YUQUE_URL = 'https://www.yuque.com/chaihuo-mcv/home';
const ACADEMY_CONTACT_URL = 'https://opc.chaihuo.org/contact';

// ─── Section heading ───

function SectionHeading({
  eyebrow,
  title,
  subtitle,
  locale = 'zh',
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  locale?: Locale;
}) {
  return (
    <motion.div
      className="text-center mb-12"
      variants={stagger(0.15)}
      initial="hidden"
      whileInView="visible"
      viewport={defaultViewport}
    >
      {eyebrow && (
        <motion.p
          className={`text-xs font-semibold text-neutral-500 mb-3 ${
            locale === 'zh' ? 'tracking-[0.12em]' : 'tracking-[0.22em] uppercase'
          }`}
          variants={fadeUp}
          transition={springTransition}
        >
          {eyebrow}
        </motion.p>
      )}
      <motion.h2
        className="text-3xl md:text-4xl font-bold text-neutral-900"
        variants={fadeUp}
        transition={springTransition}
      >
        {title}
      </motion.h2>
      {subtitle && (
        <motion.p
          className="text-neutral-500 mt-3 max-w-2xl mx-auto"
          variants={fadeUp}
          transition={springTransition}
        >
          {subtitle}
        </motion.p>
      )}
    </motion.div>
  );
}

// ─── Vessel switcher (hidden when only one vessel exists) ───

function VesselSwitcher({
  vessels,
  selectedId,
  onSelect,
  label,
}: {
  vessels: LocalizedVessel[];
  selectedId: string;
  onSelect: (id: string) => void;
  label: string;
}) {
  if (vessels.length <= 1) return null;

  return (
    <div
      role="tablist"
      aria-label={label}
      className="mb-8 flex flex-wrap items-center justify-center gap-2"
    >
      {vessels.map((vessel) => {
        const selected = vessel.id === selectedId;
        return (
          <button
            key={vessel.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onSelect(vessel.id)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
              selected
                ? 'border-neutral-900 bg-neutral-900 text-white'
                : 'border-neutral-300 bg-surface-card text-neutral-700 hover:border-neutral-900 hover:text-neutral-900'
            }`}
          >
            <span className={`font-mono ${selected ? 'text-brand' : 'text-brand-dark'}`}>
              {vessel.unitCode}
            </span>
            <span aria-hidden="true" className={selected ? 'text-white/30' : 'text-neutral-300'}>
              ·
            </span>
            <span>{vessel.carrierLabel}</span>
            <span aria-hidden="true" className={selected ? 'text-white/30' : 'text-neutral-300'}>
              ·
            </span>
            <span>{vessel.name}</span>
          </button>
        );
      })}
    </div>
  );
}

// ─── Component ───

export default function DeconstructContent({
  vessels,
  activeVessel,
  activeExpeditionId,
  archiveLinkLabel,
  vesselSwitcherLabel,
  techModules,
  equipment,
  companion,
  courses,
  directions,
  programs,
  notes,
  locale = 'zh',
  t,
}: Props) {
  const [selectedVesselId, setSelectedVesselId] = useState(activeVessel.id);
  const displayedVessel = vessels.find((vessel) => vessel.id === selectedVesselId) ?? activeVessel;
  const isActiveVessel = displayedVessel.id === activeVessel.id;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-surface">
        {/* ═══════ 1. HERO — 理念 + 整车技术图 ═══════ */}
        <section className="pt-28 md:pt-32 pb-12 md:pb-14">
          <div className="page-rail">
            <VesselSwitcher
              vessels={vessels}
              selectedId={displayedVessel.id}
              onSelect={setSelectedVesselId}
              label={vesselSwitcherLabel}
            />

            <motion.div
              className="text-center mb-12"
              variants={stagger(0.2)}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
            >
              <motion.p
                className={`text-xs font-semibold text-neutral-500 mb-3 ${
                  locale === 'zh' ? 'tracking-[0.12em]' : 'tracking-[0.22em] uppercase'
                }`}
                variants={fadeUp}
                transition={springTransition}
              >
                {t['hero.subtitle']}
              </motion.p>
              <motion.div
                className="mb-4 flex flex-wrap items-center justify-center gap-2.5"
                variants={fadeUp}
                transition={springTransition}
              >
                <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-surface-card px-3 py-1 text-xs font-medium text-neutral-700">
                  <span className="font-mono text-brand-dark">{displayedVessel.unitCode}</span>
                  <span className="text-neutral-300" aria-hidden="true">
                    ·
                  </span>
                  <span>{displayedVessel.carrierLabel}</span>
                </span>
              </motion.div>
              <motion.h1
                className="text-4xl md:text-5xl font-bold tracking-tight text-neutral-900 mb-4"
                variants={fadeUp}
                transition={springTransition}
              >
                {displayedVessel.name}
              </motion.h1>
              <motion.p
                className="text-lg text-neutral-500 max-w-xl mx-auto"
                variants={fadeUp}
                transition={springTransition}
              >
                {isActiveVessel ? t['hero.body'] : displayedVessel.tagline}
              </motion.p>
              {vessels.length > 1 && isActiveVessel && activeExpeditionId && (
                <motion.div className="mt-5" variants={fadeUp} transition={springTransition}>
                  <a
                    href={localePath(`/expeditions/${activeExpeditionId}`, locale)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-brand transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded"
                  >
                    <span>{archiveLinkLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </motion.div>
              )}
            </motion.div>

            {/* 整车技术全景图 */}
            <motion.div
              className="rounded-2xl overflow-hidden shadow-md mb-5"
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
              transition={springTransition}
            >
              <img
                src={displayedVessel.heroImage}
                alt={displayedVessel.heroImageAlt}
                className="w-full h-auto"
                loading="lazy"
                width={2000}
                height={1620}
              />
            </motion.div>

            {/* 车辆速览 */}
            <motion.div
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4"
              variants={stagger(0.1)}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
            >
              {displayedVessel.specs.map((spec) => (
                <motion.div
                  key={spec.id}
                  variants={fadeUp}
                  transition={springTransition}
                  className="bg-surface-card rounded-lg px-2 py-4 text-center shadow-sm"
                >
                  <div className="text-lg font-bold text-neutral-900 whitespace-nowrap">
                    {spec.value}
                  </div>
                  <div className="text-xs text-neutral-500 mt-1 whitespace-nowrap">
                    {spec.label}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ═══════ 1b. 车载技术卡片 ═══════ */}
        <section className="pb-20">
          <div className="page-rail">
            <SectionHeading
              eyebrow={t['tech.eyebrow']}
              title={t['tech.title']}
              subtitle={t['tech.subtitle']}
              locale={locale}
            />

            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
              variants={stagger(0.08)}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
            >
              {techModules.map((mod) => {
                const IconComponent = ICON_MAP[mod.icon] ?? Cpu;
                const proofLabel = mod.proofStop
                  ? t['tech.proofStop'].replace('{city}', mod.proofStop.label)
                  : '';
                return (
                  <motion.article
                    key={mod.id}
                    className="bg-surface-card rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col"
                    variants={fadeUp}
                    transition={springTransition}
                    whileHover={{ y: -4 }}
                  >
                    {mod.solution && (
                      <div className="h-28 overflow-hidden -mx-5 -mt-5 mb-4 rounded-t-xl">
                        <img
                          src={mod.solution.image}
                          alt={mod.solution.title}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex items-center gap-2.5 mb-2">
                      <div className="w-8 h-8 bg-brand/10 rounded-lg flex items-center justify-center shrink-0">
                        <IconComponent className="w-4 h-4 text-brand" aria-hidden="true" />
                      </div>
                      <p className="text-[11px] tracking-wide text-neutral-500 uppercase">
                        {mod.category}
                      </p>
                    </div>
                    <h3 className="text-base font-semibold text-neutral-900 mb-1">{mod.title}</h3>
                    <p className="text-xs text-neutral-500 mb-2">{mod.subtitle}</p>
                    <p className="text-sm text-neutral-700 leading-relaxed flex-1">
                      {mod.description}
                    </p>
                    {mod.devices.length > 0 && (
                      <div className="my-4 flex flex-wrap gap-1.5">
                        {mod.devices.map((device) => (
                          <span
                            key={device}
                            className="font-mono bg-neutral-100 text-neutral-700 border border-neutral-200 px-2 py-0.5 rounded text-[11px]"
                          >
                            {device}
                          </span>
                        ))}
                      </div>
                    )}
                    {(mod.solution || mod.proofStop) && (
                      <div className="mt-auto pt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-neutral-200/70">
                        {mod.solution && (
                          <a
                            href={mod.solution.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${t['tech.viewSolution']}: ${mod.title}`}
                            className="inline-flex items-center gap-1 text-sm font-medium text-neutral-700 hover:text-neutral-900 transition-colors duration-200 cursor-pointer"
                          >
                            {t['tech.viewSolution']}
                            <ChevronRight className="w-4 h-4" aria-hidden="true" />
                          </a>
                        )}
                        {mod.proofStop && (
                          <a
                            href={`${localePath('/route', locale)}?city=${mod.proofStop.id}`}
                            aria-label={`${proofLabel} — ${mod.title}`}
                            className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-900 transition-colors duration-200 cursor-pointer"
                          >
                            <MapPin
                              className="w-3.5 h-3.5 text-brand-dark shrink-0"
                              aria-hidden="true"
                            />
                            {proofLabel}
                          </a>
                        )}
                      </div>
                    )}
                  </motion.article>
                );
              })}
            </motion.div>

            {/* 整车装备清单（扁平编辑排版，无嵌套卡片） */}
            {equipment.length > 0 && (
              <div className="mt-20 pt-16 border-t border-neutral-200/80">
                <SectionHeading
                  eyebrow={t['equipment.eyebrow']}
                  title={t['equipment.title']}
                  subtitle={t['equipment.subtitle']}
                  locale={locale}
                />
                <div
                  className={`grid grid-cols-1 ${
                    equipment.length === 2
                      ? 'md:grid-cols-2 gap-10 lg:gap-16 max-w-4xl mx-auto'
                      : 'md:grid-cols-3 gap-10'
                  }`}
                >
                  {equipment.map((category) => {
                    const CategoryIcon = ICON_MAP[category.icon] ?? Cpu;
                    return (
                      <div key={category.id}>
                        <div className="flex items-center gap-2.5 pb-3 border-b border-neutral-300">
                          <CategoryIcon
                            className="w-4 h-4 text-brand-dark shrink-0"
                            aria-hidden="true"
                          />
                          <h3 className="text-base font-semibold text-neutral-900">
                            {category.title}
                          </h3>
                        </div>
                        <ul className="divide-y divide-neutral-200/80">
                          {category.items.map((item) => (
                            <li
                              key={item.name}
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

            {/* 具身智能伙伴条（companion.json） */}
            {companion && (
              <div className="mt-14 pt-10 border-t border-neutral-200/80 flex flex-col sm:flex-row items-start sm:items-center gap-6">
                <img
                  src={companion.image}
                  alt={companion.name}
                  loading="lazy"
                  width={96}
                  height={96}
                  className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-2xl bg-surface-card border border-neutral-200 p-2 object-contain"
                />
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                    <h3 className="text-lg font-bold text-neutral-900">{companion.name}</h3>
                    <span
                      className={`text-[11px] font-semibold text-brand-dark bg-brand-light border border-brand/30 px-2.5 py-0.5 rounded-full ${
                        locale === 'zh' ? 'tracking-[0.08em]' : 'tracking-[0.14em] uppercase'
                      }`}
                    >
                      {t['companion.eyebrow']}
                    </span>
                  </div>
                  <p className="text-sm text-neutral-700 leading-relaxed">{companion.bio}</p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ═══════ 2. 合作伙伴共创 ═══════ */}
        <section className="border-y border-neutral-300 bg-surface-card py-20">
          <div className="page-rail">
            <SectionHeading
              eyebrow={t['cocreate.eyebrow']}
              title={t['cocreate.title']}
              subtitle={t['cocreate.subtitle']}
              locale={locale}
            />

            {/* 共创逻辑三步 */}
            <motion.div
              className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-14"
              variants={stagger(0.12)}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
            >
              {[
                {
                  icon: Presentation,
                  title: t['cocreate.logic1.title'],
                  desc: t['cocreate.logic1.desc'],
                },
                {
                  icon: GraduationCap,
                  title: t['cocreate.logic2.title'],
                  desc: t['cocreate.logic2.desc'],
                },
                {
                  icon: Sparkles,
                  title: t['cocreate.logic3.title'],
                  desc: t['cocreate.logic3.desc'],
                },
              ].map((step, index) => (
                <motion.div
                  key={step.title}
                  className="bg-surface rounded-xl p-5 shadow-sm"
                  variants={fadeUp}
                  transition={springTransition}
                >
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="w-8 h-8 bg-brand/10 rounded-full flex items-center justify-center shrink-0">
                      <step.icon className="w-4 h-4 text-brand" />
                    </div>
                    <span className="text-xs font-mono text-neutral-500">0{index + 1}</span>
                    <h4 className="text-base font-semibold text-neutral-900">{step.title}</h4>
                  </div>
                  <p className="text-sm text-neutral-700 leading-relaxed">{step.desc}</p>
                </motion.div>
              ))}
            </motion.div>

            {/* 课程体系 */}
            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-14"
              variants={stagger(0.08)}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
            >
              {courses.map((course) => (
                <motion.div
                  key={course.id}
                  className="bg-surface rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col"
                  variants={fadeUp}
                  transition={springTransition}
                  whileHover={{ y: -4 }}
                >
                  {/* 关联场景头图（可点击跳转方案页） */}
                  {course.solutions.length > 0 && (
                    <div
                      className={`grid gap-px ${course.solutions.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}
                    >
                      {course.solutions.map((sol) => (
                        <a
                          key={sol.id}
                          href={sol.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="relative block h-32 overflow-hidden cursor-pointer group/sol"
                          title={sol.title}
                        >
                          <img
                            src={sol.image}
                            alt={sol.title}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover/sol:scale-105 transition-transform duration-300"
                          />
                          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-neutral-950/70 to-transparent px-2.5 pb-1.5 pt-6 text-[11px] font-medium text-white">
                            {sol.title}
                          </span>
                        </a>
                      ))}
                    </div>
                  )}
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="w-9 h-9 rounded-lg bg-brand text-brand-foreground font-mono font-bold text-sm flex items-center justify-center shrink-0">
                        {course.code}
                      </span>
                      <h4 className="text-base font-semibold text-neutral-900">{course.title}</h4>
                    </div>
                    <p className="text-sm text-neutral-700 leading-relaxed flex-1">
                      {course.tagline}
                    </p>
                    <div className="mt-4">
                      <p className="text-[10px] tracking-wide text-neutral-500 uppercase mb-1.5">
                        {t['cocreate.courseScenarios']}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {course.scenarios.map((scenario) => (
                          <span
                            key={scenario}
                            className="text-[10px] font-medium text-neutral-700 bg-neutral-100 px-2 py-0.5 rounded"
                          >
                            {scenario}
                          </span>
                        ))}
                      </div>
                    </div>
                    <a
                      href={course.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${t['cocreate.courseLink']}: ${course.code} ${course.title}`}
                      className="mt-4 flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-900 transition-colors duration-200 cursor-pointer"
                    >
                      {t['cocreate.courseLink']}
                      <ChevronRight className="w-4 h-4" />
                    </a>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* 共创方案 — 有场景、有需求，我们开车过去 */}
            <motion.div
              className="mt-24 mb-8 text-center"
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
              transition={springTransition}
            >
              <h3 className="text-xl font-semibold text-neutral-900">
                {t['cocreate.programsTitle']}
              </h3>
              <p className="text-sm text-neutral-500 mt-2">{t['cocreate.programsSubtitle']}</p>
            </motion.div>
            <motion.div
              className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10"
              variants={stagger(0.1)}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
            >
              {programs.map((item, index) => {
                const IconComponent = ICON_MAP[item.icon] ?? MapPin;
                return (
                  <motion.div
                    key={item.id}
                    className="bg-surface rounded-xl p-5 shadow-sm"
                    variants={fadeUp}
                    transition={springTransition}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-brand/10 rounded-lg flex items-center justify-center shrink-0">
                        <IconComponent className="w-5 h-5 text-brand" />
                      </div>
                      <span className="text-xs font-mono text-neutral-500">0{index + 1}</span>
                    </div>
                    <h4 className="text-base font-semibold text-neutral-900 mb-1.5">
                      {item.title}
                    </h4>
                    <p className="text-sm text-neutral-700 leading-relaxed">{item.description}</p>
                  </motion.div>
                );
              })}
            </motion.div>

            <motion.div
              className="text-center"
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
              transition={springTransition}
            >
              <a
                href={ACADEMY_CONTACT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-brand text-brand-foreground px-8 py-3 rounded-full hover:bg-brand-hover transition-colors duration-200 cursor-pointer font-medium"
              >
                {t['cocreate.cta']}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </motion.div>
          </div>
        </section>

        {/* ═══════ 3. 开源改装与路线图 ═══════ */}
        <section className="py-20">
          <div className="page-rail">
            <SectionHeading
              eyebrow={t['opensource.eyebrow']}
              title={t['opensource.title']}
              subtitle={t['opensource.subtitle']}
              locale={locale}
            />

            {/* 呼唤朋友 — 把方案复制到更多地方 */}
            <motion.h3
              className="text-xl font-semibold text-neutral-900 mb-6 text-center"
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
              transition={springTransition}
            >
              {t['cocreate.directionsTitle']}
            </motion.h3>
            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-10"
              variants={stagger(0.08)}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
            >
              {directions.map((item) => {
                const IconComponent = ICON_MAP[item.icon] ?? CircuitBoard;
                return (
                  <motion.div
                    key={item.id}
                    className="bg-surface-card rounded-xl p-5 shadow-sm"
                    variants={fadeUp}
                    transition={springTransition}
                  >
                    <div className="w-10 h-10 bg-brand/10 rounded-lg flex items-center justify-center mb-4">
                      <IconComponent className="w-5 h-5 text-brand" />
                    </div>
                    <h4 className="text-base font-semibold text-neutral-900 mb-2">{item.title}</h4>
                    <p className="text-sm text-neutral-700 leading-relaxed">{item.description}</p>
                  </motion.div>
                );
              })}
            </motion.div>

            <motion.div
              className="text-center mb-14"
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
              transition={springTransition}
            >
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-neutral-300 bg-surface-card text-neutral-900 px-8 py-3 rounded-full hover:border-neutral-500 transition-colors duration-200 cursor-pointer font-medium"
              >
                <GithubIcon className="w-4 h-4" aria-hidden={true} />
                {t['opensource.github']}
              </a>
            </motion.div>

            {/* 改装手记 */}
            <motion.h3
              className="text-xl font-semibold text-neutral-900 mb-8 text-center"
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
              transition={springTransition}
            >
              {t['cases.title']}
            </motion.h3>

            <motion.div
              className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6"
              variants={stagger(0.1)}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
            >
              {notes.map((note) => (
                <motion.div
                  key={note.title}
                  className="flex flex-col bg-surface-card rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200"
                  variants={fadeUp}
                  transition={springTransition}
                >
                  <a
                    href={note.yuqueUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-1 flex-col cursor-pointer"
                  >
                    <div className="aspect-[16/10] overflow-hidden">
                      <img
                        src={note.image}
                        alt={note.title}
                        loading="lazy"
                        width={note.width}
                        height={note.height}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <h4
                        title={note.title}
                        className="text-sm font-semibold text-neutral-900 mb-1.5 line-clamp-2 leading-snug group-hover:text-brand transition-colors duration-200"
                      >
                        {note.title}
                      </h4>
                      {note.description && (
                        <p
                          title={note.description}
                          className="text-xs text-neutral-700 leading-relaxed line-clamp-2"
                        >
                          {note.description}
                        </p>
                      )}
                      <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                        <time className="text-xs text-neutral-500 font-mono shrink-0">
                          {note.date}
                        </time>
                        {note.tags && note.tags.length > 0 && (
                          <div className="flex flex-wrap justify-end gap-1">
                            {note.tags.slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className="text-[10px] font-medium text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </a>
                </motion.div>
              ))}
            </motion.div>

            {/* 移动端查看全部 */}
            <motion.div
              className="mb-14 text-center"
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
              transition={springTransition}
            >
              <a
                href={YUQUE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-900 transition-colors duration-200 cursor-pointer"
              >
                {t['cases.viewAll']}
                <ChevronRight className="w-4 h-4" />
              </a>
            </motion.div>
          </div>
        </section>

        {/* 底部 CTA */}
        <section className="border-t border-neutral-300 bg-surface-card py-16">
          <div className="page-rail">
            <div className="mx-auto max-w-2xl text-center">
              <h3 className="text-2xl font-bold text-neutral-900 mb-3">{t['cta.title']}</h3>
              <p className="text-neutral-500 mb-6">{t['cta.body']}</p>
              <a
                href={localePath('/guide', locale)}
                className="inline-flex items-center gap-2 bg-brand text-brand-foreground px-8 py-3 rounded-full hover:bg-brand-hover transition-colors duration-200 cursor-pointer font-medium"
              >
                {t['cta.button']}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </div>
    </MotionConfig>
  );
}
