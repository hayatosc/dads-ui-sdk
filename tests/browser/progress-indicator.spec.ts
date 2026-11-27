import { expect, test } from '@playwright/test';

test('announces fractional progress explicitly and announces completion only when the operation ends', async ({
  page,
}) => {
  await page.clock.install({ time: new Date('2026-09-01T12:00:00Z') });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?component=progress-indicator');
  const start = page.getByRole('button', { name: '読み込みを試す' });
  const status = page.getByRole('status');
  await expect(status).toBeEmpty();
  await page.clock.pauseAt(new Date('2026-09-01T12:01:00Z'));
  await start.press('Enter');
  const progress = page.getByRole('progressbar', { name: '読み込み中' });
  await expect(progress).toHaveAttribute('data-indeterminate');
  await expect(progress).not.toHaveAttribute('aria-valuenow');
  await expect(start).toBeDisabled();
  await expect(progress).toHaveCSS('border-radius', '16px');
  await expect(progress.locator('svg')).toHaveCSS('width', '240px');
  await expect(progress.locator('.dads-progress-indicator__bar')).toHaveCSS(
    'animation-name',
    'none',
  );
  await page.clock.runFor(200);
  await expect(status).toHaveText('読み込みを開始しました。');
  await page.clock.runFor(5000);
  await expect(progress).toHaveAttribute('aria-valuenow', '99.6');
  await expect(progress).toHaveAttribute('data-progressing');
  await expect(progress).not.toHaveAttribute('data-complete');
  await expect(progress).toContainText('100%');
  await expect(progress.locator('.dads-progress-indicator__bar')).toHaveCSS(
    'stroke-dashoffset',
    'calc(0.4px)',
  );
  await expect(status).toHaveText('99.6% 読み込みました。');
  await page.clock.runFor(2200);
  await expect(progress).toHaveAttribute('aria-valuenow', '100');
  await expect(progress).toHaveAttribute('data-complete');
  await expect(start).toBeDisabled();
  await expect(status).toBeEmpty();
  await page.clock.runFor(800);
  await expect(progress).toHaveCount(0);
  await page.clock.runFor(100);
  await expect(status).toHaveText('読み込みが完了しました。');
  await expect(start).toBeEnabled();
  await page.clock.runFor(5000);
  await expect(status).toBeEmpty();
});
