import { readFileSync } from 'node:fs';
import { expect, type Page, test } from '@playwright/test';
import { CAPTAINS_DIARY_PDF_URL } from '../../src/config/downloads';
import homeDict from '../../src/i18n/home';
import journalsDict from '../../src/i18n/journals';
import {
  DEFAULT_SCENE,
  isSceneId,
  SCENES,
  type SceneId,
  sceneLabel,
} from '../../src/lib/scenes.mjs';
import { expectNoHorizontalOverflow, installHarnessGuards } from './helpers';

// fs read instead of a JSON module import: the spec can run under native ESM
// (no bundler), where a bare `import … from '*.json'` needs an import attribute.
const yuqueJournalsData = JSON.parse(
  readFileSync(new URL('../../src/data/yuque-journals.json', import.meta.url), 'utf-8'),
) as {
  journals: {
    id: string;
    title: string;
    date: string | null;
    href: string;
    coverImage: string | null;
    category?: string;
  }[];
};

const journals = yuqueJournalsData.journals;
const totalCount = journals.length;
const coverCount = journals.filter((j) => Boolean(j.coverImage)).length;

// Mirrors the page rule: a missing/unknown category falls back to DEFAULT_SCENE.
const categoryOf = (journal: { category?: string }): SceneId =>
  isSceneId(journal.category) ? journal.category : DEFAULT_SCENE;

const expectedCategoryCounts = Object.fromEntries(
  SCENES.map((id) => [id, journals.filter((j) => categoryOf(j) === id).length]),
) as Record<SceneId, number>;

const byHref = new Map(journals.map((j) => [j.href, j]));

/** Locale-specific paths and dictionaries, derived from the i18n sources. */
const L = {
  zh: { listPath: '/journals', journals: journalsDict.zh, home: homeDict.zh },
  en: { listPath: '/en/journals', journals: journalsDict.en, home: homeDict.en },
} as const;

type LocaleKey = keyof typeof L;
const locales: LocaleKey[] = ['zh', 'en'];

/** Card anchor: the target="_blank" links inside <main> that wrap a heading. */
const CARD = 'main a[target="_blank"]:has(h2, h3, h4)';

function cards(page: Page) {
  return page.locator(CARD);
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Chip accessible name is `${label} ${count}`. Label and count are separate JSX
 * text nodes, so the accessible name normalises to a single space.
 */
function chip(page: Page, groupLabel: string, label: string, count: number) {
  return page
    .getByRole('group', { name: groupLabel })
    .getByRole('button', { name: new RegExp(`^${escapeRegExp(label)}\\s+${count}$`) });
}

/** Wait until the page island inside <main> has hydrated (`ssr` marker dropped). */
async function waitForHydration(page: Page) {
  await page.waitForFunction(
    () => document.querySelectorAll('main astro-island[ssr]').length === 0,
  );
}

/** Abort and record any request to the external PDF host; tests must never hit it. */
async function blockDownloadHost(page: Page) {
  const requested: string[] = [];
  await page.route('https://files.seeedstudio.com/**', async (route) => {
    requested.push(route.request().url());
    await route.abort();
  });
  return requested;
}

/** Sum the body bytes of every image response the page receives. */
function trackImageResponses(page: Page) {
  const state = { bytes: 0, responses: 0, failed: [] as string[] };
  const pending: Promise<unknown>[] = [];
  page.on('response', (response) => {
    if (response.request().resourceType() !== 'image') return;
    const status = response.status();
    if (status >= 400) state.failed.push(`${status} ${response.url()}`);

    const header = response.headers()['content-length'];
    const declared = header ? Number(header) : 0;
    if (declared) {
      state.bytes += declared;
      state.responses += 1;
      return;
    }
    pending.push(
      response
        .body()
        .then((body) => {
          state.bytes += body.length;
          state.responses += 1;
        })
        .catch(() => {
          // Body already discarded by the browser — nothing to add.
        }),
    );
  });
  return {
    async settled() {
      await Promise.all(pending.splice(0, pending.length));
      return { bytes: state.bytes, responses: state.responses, failed: [...state.failed] };
    },
  };
}

test.describe('journals download entry', () => {
  const entries: {
    name: string;
    path: string;
    locale: LocaleKey;
    dict: 'journals' | 'home';
    expected: { labelKey: string; hintKey?: string }[];
  }[] = [
    {
      name: 'journals-zh',
      path: '/journals',
      locale: 'zh',
      dict: 'journals',
      expected: [{ labelKey: 'hero.download', hintKey: 'hero.downloadHint' }],
    },
    {
      name: 'journals-en',
      path: '/en/journals',
      locale: 'en',
      dict: 'journals',
      expected: [{ labelKey: 'hero.download', hintKey: 'hero.downloadHint' }],
    },
  ];

  for (const entry of entries) {
    test(`${entry.name} exposes complete-diary download links`, async ({ page }) => {
      await installHarnessGuards(page);
      const requested = await blockDownloadHost(page);

      await page.goto(entry.path, { waitUntil: 'domcontentloaded' });

      const dict = L[entry.locale][entry.dict];
      const links = page.locator('[data-testid="journal-download"]');
      await expect(
        links,
        `${entry.name} should render ${entry.expected.length} download link(s)`,
      ).toHaveCount(entry.expected.length);

      for (const [index, spec] of entry.expected.entries()) {
        const label = dict[spec.labelKey];
        expect(label, `${entry.name} dictionary should carry ${spec.labelKey}`).toBeTruthy();
        const hint = spec.hintKey ? dict[spec.hintKey] : undefined;
        if (spec.hintKey) {
          expect(hint, `${entry.name} dictionary should carry ${spec.hintKey}`).toBeTruthy();
        }

        const link = links.nth(index);
        await expect(
          link,
          `${entry.name} download link #${index + 1} should be visible`,
        ).toBeVisible();

        // Attribute assertions only — no navigation, no request to the PDF host.
        expect(
          await link.getAttribute('href'),
          `${entry.name} download link #${index + 1} should point at the diary PDF`,
        ).toBe(CAPTAINS_DIARY_PDF_URL);
        expect(
          await link.getAttribute('target'),
          `${entry.name} download link #${index + 1} should open in a new tab`,
        ).toBe('_blank');
        expect(
          await link.getAttribute('rel'),
          `${entry.name} download link #${index + 1} should carry rel=noopener`,
        ).toContain('noopener');

        await expect(
          link,
          `${entry.name} download link #${index + 1} needs a non-empty accessible name`,
        ).toHaveAccessibleName(/\S/);
        const namePattern = hint
          ? new RegExp(`^${escapeRegExp(label)}\\s+${escapeRegExp(hint)}$`)
          : new RegExp(`^${escapeRegExp(label)}$`);
        await expect(
          link,
          `${entry.name} download link #${index + 1} accessible name should match dictionary`,
        ).toHaveAccessibleName(namePattern);
      }

      await expectNoHorizontalOverflow(page, `${entry.name} download entry`);
      expect(requested, `${entry.name} must not request files.seeedstudio.com`).toEqual([]);
    });
  }

  for (const homePath of ['/', '/en/']) {
    test(`${homePath} hides redundant download buttons`, async ({ page }) => {
      await installHarnessGuards(page);
      const requested = await blockDownloadHost(page);

      await page.goto(homePath, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('[data-testid="journal-download"]')).toHaveCount(0);
      await expectNoHorizontalOverflow(page, `${homePath} home without redundant downloads`);
      expect(requested, `${homePath} must not request files.seeedstudio.com`).toEqual([]);
    });
  }
});

test('trip totals agree across the journals and route pages', async ({ page }) => {
  await page.goto('/journals', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('main')).toContainText(
    '207 天 · 32,712 公里 · 69 城 · 28 省 · 108 场工作坊',
  );
  await page.goto('/route', { waitUntil: 'domcontentloaded' });
  const totals = page.locator('dl:visible').first();
  await expect(totals).toContainText(/69\s*城/);
  await expect(totals).toContainText(/28\s*省/);
  await expect(totals).toContainText(/108\s*场工作坊/);
  await expect(totals).toContainText(new RegExp(`${totalCount}\\s*篇日记`));
});

test.describe('journals list contract', () => {
  for (const locale of locales) {
    const { listPath, journals: dict } = L[locale];
    const groupLabel = dict['filter.categoryAria'];

    test(`${locale} renders every journal card with its source link`, async ({ page }) => {
      await installHarnessGuards(page);
      await page.goto(listPath, { waitUntil: 'domcontentloaded' });
      await waitForHydration(page);

      await expect(cards(page), `${locale} card count should match the data source`).toHaveCount(
        totalCount,
      );

      const rendered = await page.evaluate((selector) => {
        return Array.from(document.querySelectorAll(selector)).map((card) => {
          const heading = card.querySelector('h2, h3, h4');
          const meta = card.querySelector('p');
          const image = card.querySelector('img');
          return {
            href: card.getAttribute('href'),
            target: card.getAttribute('target'),
            title: heading?.textContent?.trim() ?? '',
            meta: meta?.textContent?.replace(/\s+/g, ' ').trim() ?? '',
            alt: image?.getAttribute('alt') ?? null,
          };
        });
      }, CARD);

      expect(
        rendered.filter((card) => card.target !== '_blank'),
        `${locale} every card should open in a new tab`,
      ).toEqual([]);

      const hrefs = rendered.map((card) => card.href);
      expect(
        hrefs.filter((href) => !href || !byHref.has(href)),
        `${locale} every card should link to a href from yuque-journals.json`,
      ).toEqual([]);
      expect(new Set(hrefs).size, `${locale} card hrefs should be unique`).toBe(totalCount);

      expect(
        rendered.filter((card) => card.title.length === 0),
        `${locale} every card should render a title`,
      ).toEqual([]);
      expect(
        rendered.filter((card) => card.title.startsWith('基地车日记')),
        `${locale} no card title should still carry the 基地车日记 prefix`,
      ).toEqual([]);
      expect(
        rendered.filter((card) => /^(?:[~～]|20\d{2}[.\-/])/.test(card.title)),
        `${locale} no card title should start with a leftover date`,
      ).toEqual([]);
      expect(
        rendered.filter((card) => {
          const source = card.href ? byHref.get(card.href) : undefined;
          return Boolean(source?.coverImage) && (!card.alt || card.alt.trim().length === 0);
        }),
        `${locale} every card image needs a non-empty alt`,
      ).toEqual([]);

      // Date contract, matched per card by href so a reorder cannot break it:
      // an ISO date renders as YYYY.MM.DD, a missing date renders the placeholder.
      const noDateText = locale === 'en' ? 'No date' : '暂无日期';
      const badDates = rendered.filter((card) => {
        const source = card.href ? byHref.get(card.href) : undefined;
        if (!source) return true;
        const expected =
          source.date && /^\d{4}-\d{2}-\d{2}$/.test(source.date)
            ? source.date.replace(/-/g, '.')
            : null;
        return expected === null ? !card.meta.includes(noDateText) : !card.meta.includes(expected);
      });
      expect(badDates, `${locale} every card should render its date as YYYY.MM.DD`).toEqual([]);

      await expectNoHorizontalOverflow(page, `${locale} journals`);
    });

    test(`${locale} chips show the total and every category count`, async ({ page }) => {
      await installHarnessGuards(page);
      await page.goto(listPath, { waitUntil: 'domcontentloaded' });
      await waitForHydration(page);

      const group = page.getByRole('group', { name: groupLabel });
      await expect(group, `${locale} should expose the category filter group`).toBeVisible();

      const measured = await group
        .getByRole('button')
        .evaluateAll((buttons) =>
          buttons.map((button) => (button.textContent ?? '').replace(/\s+/g, ' ').trim()),
        );

      const expected = [
        `${dict['filter.all']} ${totalCount}`,
        ...SCENES.map((id) => `${sceneLabel(locale, id)} ${expectedCategoryCounts[id]}`),
      ];
      expect(measured, `${locale} chip labels and counts should match the data source`).toEqual(
        expected,
      );
    });

    test(`${locale} filtering a scene narrows the list and syncs the URL`, async ({ page }) => {
      await installHarnessGuards(page);
      await page.goto(listPath, { waitUntil: 'domcontentloaded' });
      await waitForHydration(page);

      for (const id of SCENES) {
        await chip(page, groupLabel, sceneLabel(locale, id), expectedCategoryCounts[id]).click();
        await expect(
          cards(page),
          `${locale} ${id} filter should leave only that category's cards`,
        ).toHaveCount(expectedCategoryCounts[id]);
        expect(
          new URL(page.url()).searchParams.get('category'),
          `${locale} ${id} filter should write ?category=`,
        ).toBe(id);

        const hrefs = await cards(page).evaluateAll((elements) =>
          elements.map((element) => element.getAttribute('href')),
        );
        expect(
          hrefs.filter((href) => !href || categoryOf(byHref.get(href) ?? {}) !== id),
          `${locale} ${id} filter should only keep ${id} journals`,
        ).toEqual([]);
      }

      await chip(page, groupLabel, dict['filter.all'], totalCount).click();
      await expect(
        cards(page),
        `${locale} clearing the filter should restore every card`,
      ).toHaveCount(totalCount);
      expect(
        new URL(page.url()).searchParams.get('category'),
        `${locale} clearing the filter should drop ?category=`,
      ).toBeNull();
    });

    test(`${locale} restores a category from the URL`, async ({ page }) => {
      await installHarnessGuards(page);
      await page.goto(`${listPath}?category=maker`, { waitUntil: 'domcontentloaded' });
      await waitForHydration(page);

      await expect(cards(page), `${locale} ?category=maker should restore the filter`).toHaveCount(
        expectedCategoryCounts.maker,
      );
      await expect(
        chip(page, groupLabel, sceneLabel(locale, 'maker'), expectedCategoryCounts.maker),
        `${locale} maker chip should read as pressed`,
      ).toHaveAttribute('aria-pressed', 'true');
    });

    test(`${locale} shows the empty state for an unknown category and resets`, async ({ page }) => {
      await installHarnessGuards(page);
      await page.goto(`${listPath}?category=zzz`, { waitUntil: 'domcontentloaded' });
      await waitForHydration(page);

      await expect(cards(page), `${locale} unknown category should leave no cards`).toHaveCount(0);
      await expect(
        page.getByRole('heading', { name: dict['empty.title'] }),
        `${locale} unknown category should show the empty state`,
      ).toBeVisible();

      await page.getByRole('button', { name: dict['filters.reset'] }).click();
      await expect(cards(page), `${locale} reset should bring every card back`).toHaveCount(
        totalCount,
      );
      expect(
        new URL(page.url()).searchParams.get('category'),
        `${locale} reset should drop ?category=`,
      ).toBeNull();
    });
  }
});

test.describe('journals performance guardrails', () => {
  for (const locale of locales) {
    const { listPath } = L[locale];

    test(`${locale} card covers use the 480px WebP derivatives`, async ({ page }) => {
      await installHarnessGuards(page);
      const tracker = trackImageResponses(page);
      await page.goto(listPath, { waitUntil: 'domcontentloaded' });
      await waitForHydration(page);
      await page.waitForLoadState('load');
      await page.waitForTimeout(2500);

      // Lazy images below the fold have an empty currentSrc until they start
      // loading, so the contract is asserted on the src attribute for all cards
      // and on currentSrc only for images that actually loaded.
      const images = await page.evaluate((selector) => {
        return Array.from(document.querySelectorAll(selector))
          .map((card) => card.querySelector('img'))
          .filter((image): image is HTMLImageElement => image !== null)
          .map((image) => ({
            src: image.getAttribute('src') ?? '',
            currentSrc: image.currentSrc ?? '',
            complete: image.complete ?? false,
            naturalWidth: image.naturalWidth ?? 0,
          }));
      }, CARD);

      expect(images.length, `${locale} should render one image per covered card`).toBe(coverCount);

      const originals = images.filter(
        (image) => !/^\/yuque-journals\/card\/.+\.webp$/.test(image.src),
      );
      expect(
        originals,
        `${locale} every card cover should point at /yuque-journals/card/*.webp; ${originals.length} of ${images.length} do not, first: ${originals[0]?.src ?? 'n/a'}`,
      ).toEqual([]);

      const loaded = images.filter((image) => image.complete && image.naturalWidth > 0);
      const oversized = loaded.filter((image) => image.naturalWidth > 600);
      expect(
        oversized,
        `${locale} loaded card covers should not be the 960px originals; ${oversized.length} of ${loaded.length} loaded measured naturalWidth ${oversized[0]?.naturalWidth ?? 'n/a'}`,
      ).toEqual([]);

      const wrongCurrentSrc = loaded.filter(
        (image) => !/\/yuque-journals\/card\/.+\.webp$/.test(image.currentSrc),
      );
      expect(
        wrongCurrentSrc,
        `${locale} loaded card covers should resolve to the WebP derivative`,
      ).toEqual([]);

      const { failed } = await tracker.settled();
      expect(failed, `${locale} no image request should fail`).toEqual([]);
    });
  }

  test('image byte budget on /journals', async ({ page }, testInfo) => {
    await installHarnessGuards(page);
    const tracker = trackImageResponses(page);

    await page.goto('/journals', { waitUntil: 'load' });
    await page.waitForTimeout(2500);
    const { bytes, responses } = await tracker.settled();

    // Recorded even on success, so a passing run still reports the number.
    testInfo.annotations.push({
      type: 'image-bytes',
      description: `${bytes} bytes across ${responses} image responses (${testInfo.project.name})`,
    });

    expect(
      bytes,
      `image bytes on /journals (${testInfo.project.name}) measured ${bytes} across ${responses} image responses; budget 1_500_000`,
    ).toBeLessThan(1_500_000);
  });

  test('journals pages do not overflow horizontally', async ({ page }) => {
    await installHarnessGuards(page);
    for (const locale of locales) {
      await page.goto(L[locale].listPath, { waitUntil: 'domcontentloaded' });
      await waitForHydration(page);
      await expectNoHorizontalOverflow(page, `${locale} journals`);
    }
  });
});

test.describe('journals no-JS render', () => {
  test.use({ javaScriptEnabled: false });

  for (const locale of locales) {
    const { listPath } = L[locale];

    test(`${locale} renders readable content without JavaScript`, async ({ page }) => {
      await installHarnessGuards(page);

      const response = await page.goto(listPath, { waitUntil: 'load' });
      expect(response?.status(), `${locale} no-JS render should not fail HTTP`).toBeLessThan(400);

      await expect(
        page.getByRole('heading', { level: 1 }),
        `${locale} h1 should exist without JS`,
      ).toBeVisible();
      await expect(cards(page), `${locale} cards should be server-rendered without JS`).toHaveCount(
        totalCount,
      );

      // Opacity multiplies up the ancestor chain; a residual animation transform
      // anywhere between the element and <body> offsets it.
      const measured = await page.evaluate((selector) => {
        const read = (element: Element) => {
          let opacity = 1;
          const transforms: string[] = [];
          let node: Element | null = element;
          while (node && node !== document.body) {
            const style = window.getComputedStyle(node);
            const value = Number(style.opacity);
            if (!Number.isNaN(value)) opacity *= value;
            if (style.transform !== 'none' && style.transform !== 'matrix(1, 0, 0, 1, 0, 0)') {
              transforms.push(`${node.tagName.toLowerCase()}: ${style.transform}`);
            }
            node = node.parentElement;
          }
          return { opacity, transforms };
        };

        const h1 = document.querySelector('h1');
        const cardElements = Array.from(document.querySelectorAll(selector));
        return {
          h1: h1 ? read(h1) : null,
          imageCount: document.images.length,
          cards: cardElements.map((card) => {
            const rect = card.getBoundingClientRect();
            const style = window.getComputedStyle(card);
            return {
              ...read(card),
              hidden:
                rect.width <= 0 ||
                rect.height <= 0 ||
                style.visibility === 'hidden' ||
                style.display === 'none',
            };
          }),
        };
      }, CARD);

      // Collect every violation with its measured value instead of failing on
      // the first one, so one run reports the whole no-JS state.
      const failures: string[] = [];

      if (!measured.h1) {
        failures.push('h1: missing');
      } else {
        if (measured.h1.opacity !== 1) {
          failures.push(`h1: rendered opacity ${measured.h1.opacity}, expected 1`);
        }
        if (measured.h1.transforms.length > 0) {
          failures.push(`h1: residual transform ${measured.h1.transforms.join(' / ')}`);
        }
      }

      const hidden = measured.cards.filter((card) => card.hidden);
      if (hidden.length > 0) {
        failures.push(`${hidden.length} of ${measured.cards.length} cards occupy no space`);
      }

      const faded = measured.cards.filter((card) => card.opacity !== 1);
      if (faded.length > 0) {
        failures.push(
          `${faded.length} of ${measured.cards.length} cards have rendered opacity ${faded[0].opacity} (invisible until the island hydrates)`,
        );
      }

      const shifted = measured.cards.filter((card) => card.transforms.length > 0);
      if (shifted.length > 0) {
        failures.push(
          `${shifted.length} of ${measured.cards.length} cards carry residual transform ${shifted[0].transforms.join(' / ')}`,
        );
      }

      if (measured.imageCount < coverCount) {
        failures.push(
          `document.images.length is ${measured.imageCount}, expected at least ${coverCount} (one per covered card)`,
        );
      }

      expect(failures, `${locale} no-JS render should be readable`).toEqual([]);
    });
  }
});
