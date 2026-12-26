import expeditionsData from '@/data/expeditions.json' with { type: 'json' };
import vesselsData from '@/data/vessels.json' with { type: 'json' };
import type { Locale } from '@/i18n/index';

export type VesselKind = 'vehicle' | 'boat' | 'bed' | 'pod';
export type ExpeditionStatus = 'live' | 'archived' | 'upcoming';

export type VesselSpec = {
  id: string;
  label: string;
  label_en?: string;
  value: string;
  value_en?: string;
};

export type LocalizedVesselSpec = {
  id: string;
  label: string;
  value: string;
};

export type Vessel = {
  id: string;
  kind: VesselKind;
  unitCode: string;
  name: string;
  name_en?: string;
  carrierLabel: string;
  carrierLabel_en?: string;
  tagline: string;
  tagline_en?: string;
  heroImage: string;
  heroImageAlt: string;
  heroImageAlt_en?: string;
  specs: VesselSpec[];
};

export type LocalizedVessel = {
  id: string;
  kind: VesselKind;
  unitCode: string;
  name: string;
  carrierLabel: string;
  tagline: string;
  heroImage: string;
  heroImageAlt: string;
  specs: LocalizedVesselSpec[];
};

export type ExpeditionDiaryPdfStats = {
  volumes: number;
  articles: number;
  stops: number;
  pages: number;
};

export type ExpeditionDiaryPdf = {
  url: string;
  stats: ExpeditionDiaryPdfStats;
};

export type Expedition = {
  id: string;
  vesselId: string;
  status: ExpeditionStatus;
  isDefault?: boolean;
  title: string;
  title_en?: string;
  subtitle: string;
  subtitle_en?: string;
  startDate: string;
  finaleDate: string;
  plannedDays: number;
  actualRoadKm?: number;
  workshops?: number;
  diaryPdf?: ExpeditionDiaryPdf;
};

export type LocalizedExpedition = {
  id: string;
  vesselId: string;
  status: ExpeditionStatus;
  isDefault?: boolean;
  title: string;
  subtitle: string;
  startDate: string;
  finaleDate: string;
  plannedDays: number;
  actualRoadKm?: number;
  workshops?: number;
  diaryPdf?: ExpeditionDiaryPdf;
};

export type CarrierTerms = {
  unitLabel: string;
  boardingLabel: string;
  distanceUnit: string;
  challengeLabel: string;
};

const vessels = vesselsData as Vessel[];
const expeditions = expeditionsData as Expedition[];

const CARRIER_TERMS: Record<VesselKind, Record<Locale, CarrierTerms>> = {
  vehicle: {
    zh: {
      unitLabel: '基地车',
      boardingLabel: '上车',
      distanceUnit: '公里',
      challengeLabel: '行车挑战',
    },
    en: {
      unitLabel: 'Base Vehicle',
      boardingLabel: 'Board',
      distanceUnit: 'km',
      challengeLabel: 'Driving challenge',
    },
  },
  boat: {
    zh: {
      unitLabel: '基地船',
      boardingLabel: '登船',
      distanceUnit: '海里',
      challengeLabel: '航行挑战',
    },
    en: {
      unitLabel: 'Base Vessel',
      boardingLabel: 'Embark',
      distanceUnit: 'nm',
      challengeLabel: 'Sailing challenge',
    },
  },
  bed: {
    zh: {
      unitLabel: '基地床',
      boardingLabel: '入驻',
      distanceUnit: '驻留天数',
      challengeLabel: '驻留挑战',
    },
    en: {
      unitLabel: 'Base Bed',
      boardingLabel: 'Check in',
      distanceUnit: 'days',
      challengeLabel: 'Residency challenge',
    },
  },
  pod: {
    zh: {
      unitLabel: '移动实验舱',
      boardingLabel: '进舱',
      distanceUnit: '公里',
      challengeLabel: '部署挑战',
    },
    en: {
      unitLabel: 'Mobile Pod',
      boardingLabel: 'Enter',
      distanceUnit: 'km',
      challengeLabel: 'Deployment challenge',
    },
  },
};

const pickText = (zh: string, en: string | undefined, locale: Locale): string =>
  locale === 'en' && en ? en : zh;

const newestByStartDate = (list: Expedition[]): Expedition =>
  [...list].sort((a, b) => b.startDate.localeCompare(a.startDate))[0];

export function getAllVessels(): Vessel[] {
  return [...vessels];
}

export function getVesselById(id: string): Vessel | undefined {
  return vessels.find((vessel) => vessel.id === id);
}

export function getAllExpeditions(): Expedition[] {
  return [...expeditions];
}

export function getPublicExpeditions(): Expedition[] {
  return expeditions.filter((exp) => exp.status === 'live' || exp.status === 'archived');
}

export function getActiveExpedition(list: Expedition[] = expeditions): Expedition {
  if (list.length === 0) {
    throw new Error('expeditions registry is empty');
  }
  const live = list.filter((exp) => exp.status === 'live');
  if (live.length > 0) return newestByStartDate(live);

  const defaults = list.filter((exp) => exp.isDefault === true);
  if (defaults.length > 0) return newestByStartDate(defaults);

  return newestByStartDate(list);
}

export function getExpeditionById(id: string): Expedition | undefined {
  return expeditions.find((exp) => exp.id === id);
}

export function localizeVessel(vessel: Vessel, locale: Locale): LocalizedVessel {
  return {
    id: vessel.id,
    kind: vessel.kind,
    unitCode: vessel.unitCode,
    name: pickText(vessel.name, vessel.name_en, locale),
    carrierLabel: pickText(vessel.carrierLabel, vessel.carrierLabel_en, locale),
    tagline: pickText(vessel.tagline, vessel.tagline_en, locale),
    heroImage: vessel.heroImage,
    heroImageAlt: pickText(vessel.heroImageAlt, vessel.heroImageAlt_en, locale),
    specs: vessel.specs.map((spec) => ({
      id: spec.id,
      label: pickText(spec.label, spec.label_en, locale),
      value: pickText(spec.value, spec.value_en, locale),
    })),
  };
}

export function localizeExpedition(exp: Expedition, locale: Locale): LocalizedExpedition {
  return {
    id: exp.id,
    vesselId: exp.vesselId,
    status: exp.status,
    isDefault: exp.isDefault,
    title: pickText(exp.title, exp.title_en, locale),
    subtitle: pickText(exp.subtitle, exp.subtitle_en, locale),
    startDate: exp.startDate,
    finaleDate: exp.finaleDate,
    plannedDays: exp.plannedDays,
    actualRoadKm: exp.actualRoadKm,
    workshops: exp.workshops,
    diaryPdf: exp.diaryPdf,
  };
}

export function getCarrierTerms(kind: VesselKind, locale: Locale): CarrierTerms {
  return CARRIER_TERMS[kind][locale];
}
