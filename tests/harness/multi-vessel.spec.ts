import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { CAPTAINS_DIARY_PDF_URL } from '../../src/config/downloads';
import { type Expedition, getActiveExpedition, getCarrierTerms } from '../../src/lib/fleet';
import { collectRuntimeErrors, expectNoHorizontalOverflow, installHarnessGuards } from './helpers';

const readJson = <T>(relativePath: string): T =>
  JSON.parse(readFileSync(new URL(relativePath, import.meta.url), 'utf-8')) as T;

const boardings = readJson<Array<{ crewId: string }>>('../../src/data/boardings.json');
const team = readJson<Array<{ id: string; contribution?: string }>>('../../src/data/team.json');
const equipment = readJson<Array<{ items: unknown[] }>>('../../src/data/equipment.json');
const yuqueJournals = readJson<{ journals: unknown[] }>('../../src/data/yuque-journals.json');
const expeditions = readJson<Expedition[]>('../../src/data/expeditions.json');

const boarded = new Set(boardings.map((b) => b.crewId));
const expectedCrewCount = team.filter((m) => m.contribution && boarded.has(m.id)).length;
const expectedEquipmentCount = equipment.reduce((sum, cat) => sum + cat.items.length, 0);

const archiveRoutes = [
  { path: '/expeditions/prometheus-2026', locale: 'zh' as const },
  { path: '/en/expeditions/prometheus-2026', locale: 'en' as const },
];

for (const route of archiveRoutes) {
  test(`expedition archive renders complete dossier on ${route.path}`, async ({ page }) => {
    await installHarnessGuards(page);
    const runtimeErrors = collectRuntimeErrors(page);

    // Block external PDF host so tests never hit files.seeedstudio.com.
    const pdfRequests: string[] = [];
    await page.route('https://files.seeedstudio.com/**', async (intercepted) => {
      pdfRequests.push(intercepted.request().url());
      await intercepted.abort();
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto(route.path, { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBe(200);

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText('2026.04.22 – 2026.11.15')).toBeVisible();

    const metrics = page.getByTestId('expedition-metrics');
    await expect(metrics).toBeVisible();
    await expect(metrics).toContainText('207');
    await expect(metrics).toContainText('32,712');
    await expect(metrics).toContainText('108');
    await expect(metrics).toContainText(String(yuqueJournals.journals.length));

    await expect(
      page.getByTestId('expedition-route-section').locator('svg[role="img"]'),
    ).toBeVisible();

    const specs = page.getByTestId('expedition-vessel-specs');
    await expect(specs).toContainText('430 km');
    await expect(specs).toContainText('275 TOPS');

    const manifestItems = page
      .getByTestId('expedition-equipment-manifest')
      .locator('[data-equipment-item]');
    await expect(manifestItems).toHaveCount(expectedEquipmentCount);

    const crewArchive = page.locator('#crew-archive');
    await crewArchive.scrollIntoViewIfNeeded();
    await expect(crewArchive.locator('[data-crew-face]')).toHaveCount(expectedCrewCount);

    await expect(page.getByTestId('expedition-videos-section')).toBeVisible();

    const pdfLink = page.getByTestId('journal-download');
    await expect(pdfLink).toHaveCount(1);
    await expect(pdfLink).toHaveAttribute('href', CAPTAINS_DIARY_PDF_URL);
    await expect(pdfLink).toHaveAttribute('target', '_blank');
    expect(await pdfLink.getAttribute('rel')).toContain('noopener');
    expect(pdfRequests).toEqual([]);

    await expectNoHorizontalOverflow(page, `${route.path} (desktop 1440x900)`);

    await page.setViewportSize({ width: 390, height: 844 });
    await expectNoHorizontalOverflow(page, `${route.path} (mobile 390x844)`);

    expect(runtimeErrors).toEqual([]);
  });
}

test('getCarrierTerms returns distinct accurate zh/en terms for vehicle, boat, and bed', () => {
  const vehicleZh = getCarrierTerms('vehicle', 'zh');
  const boatZh = getCarrierTerms('boat', 'zh');
  const bedZh = getCarrierTerms('bed', 'zh');

  expect(vehicleZh.unitLabel).toBe('基地车');
  expect(boatZh.unitLabel).toBe('基地船');
  expect(bedZh.unitLabel).toBe('基地床');
  expect(new Set([vehicleZh.boardingLabel, boatZh.boardingLabel, bedZh.boardingLabel]).size).toBe(
    3,
  );
  expect(new Set([vehicleZh.distanceUnit, boatZh.distanceUnit, bedZh.distanceUnit]).size).toBe(3);

  const vehicleEn = getCarrierTerms('vehicle', 'en');
  const boatEn = getCarrierTerms('boat', 'en');
  const bedEn = getCarrierTerms('bed', 'en');

  expect(vehicleEn.unitLabel).toBe('Base Vehicle');
  expect(boatEn.unitLabel).toBe('Base Vessel');
  expect(bedEn.unitLabel).toBe('Base Bed');
  expect(new Set([vehicleEn.boardingLabel, boatEn.boardingLabel, bedEn.boardingLabel]).size).toBe(
    3,
  );
  expect(new Set([vehicleEn.distanceUnit, boatEn.distanceUnit, bedEn.distanceUnit]).size).toBe(3);
});

test('getActiveExpedition prefers a live expedition over archived default without dropping archive', () => {
  const simulatedLive: Expedition = {
    id: 'base-bed-2027',
    vesselId: 'base-bed',
    status: 'live',
    title: '2027 驻留计划',
    title_en: '2027 Residency',
    subtitle: '模拟进行中的第二季航程',
    subtitle_en: 'Simulated active season two expedition',
    startDate: '2027-03-01',
    finaleDate: '2027-09-01',
    plannedDays: 184,
  };

  const registry = [...expeditions, simulatedLive];
  const active = getActiveExpedition(registry);

  expect(active.id).toBe('base-bed-2027');
  expect(registry.some((exp) => exp.id === 'prometheus-2026' && exp.status === 'archived')).toBe(
    true,
  );
  expect(registry).toHaveLength(expeditions.length + 1);
});
