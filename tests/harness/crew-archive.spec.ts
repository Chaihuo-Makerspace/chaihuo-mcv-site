import { expect, test } from '@playwright/test';
import boardings from '../../src/data/boardings.json' with { type: 'json' };
import team from '../../src/data/team.json' with { type: 'json' };

const boarded = new Set(boardings.map((b) => b.crewId));
// 有具体记录的人才进档案；其余只在时间轴上
const crewIds = team.filter((m) => m.contribution && boarded.has(m.id)).map((m) => m.id);

for (const path of ['/', '/en/']) {
  test(`crew archive on ${path} opens each person's contribution`, async ({ page }) => {
    // 逐个点完所有人，整套并发跑时会超过默认 30 秒
    test.slow();
    await page.goto(path);
    const archive = page.locator('#crew-archive');
    const stage = archive.locator('[data-crew-stage]');
    await archive.scrollIntoViewIfNeeded();
    await expect(archive.locator('[data-crew-face]')).toHaveCount(crewIds.length);
    await expect(stage, 'nobody is open by default').toHaveCount(0);

    for (const id of crewIds) {
      await archive.locator(`[data-crew-face="${id}"]`).click();
      await expect(stage).toHaveAttribute('data-crew-stage', id);
      const member = team.find((m) => m.id === id);
      const text = path === '/' ? member?.contribution : member?.contribution_en;
      const contribution = stage.locator('[data-crew-contribution]');
      await expect.soft(contribution, id).toHaveText(text ?? '');
      await expect
        .soft(stage.locator('a'), id)
        .toHaveAttribute('href', new RegExp(`/${member?.contributionSource}$`));
    }
  });
}

test('the archive opens from the timeline and closes again', async ({ page }) => {
  await page.goto('/');
  const archive = page.locator('#crew-archive');
  const stage = archive.locator('[data-crew-stage]');
  await page.locator('[data-timeline-crew-id="jin-dongxu"] button').click();
  await expect(stage).toHaveAttribute('data-crew-stage', 'jin-dongxu');
  await stage.getByRole('button', { name: '收起' }).click();
  await expect(stage).toHaveCount(0);
  // 再点同一张脸也能收起
  const face = archive.locator('[data-crew-face="li-shiwen"]');
  await face.click();
  await expect(stage).toHaveAttribute('data-crew-stage', 'li-shiwen');
  await face.click();
  await expect(stage).toHaveCount(0);
});
