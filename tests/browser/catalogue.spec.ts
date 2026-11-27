import { expect, test } from '@playwright/test';
import { registrySchema } from '@shadcn/registry/schema';
import axeCore from 'axe-core';
import catalog from '../../packages/core/catalog.json';

declare const axe: typeof axeCore;

test.describe.configure({ mode: 'parallel' });
for (const id of ['index', ...catalog.components.map(c => c.id), 'agent-bridge']) {
  for (const width of [320, 1280]) test(`${id}: accessible at ${width}px`, async ({ page }) => {
    const errors: Error[] = [];
    page.on('pageerror', error => errors.push(error));
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(id === 'index' ? '/' : `/?component=${id}`);
    await expect(page.locator('main > h1, .intro h1')).toBeVisible();
    if (id === 'index') {
      await expect(page.locator('.shelf li a')).toHaveCount(catalog.components.length);
      const filter = page.getByRole('searchbox');
      await filter.fill('date-picker');
      await expect(page.locator('.shelf li a')).toHaveCount(1);
      await filter.fill('');
      await expect(page.locator('.shelf li a')).toHaveCount(catalog.components.length);
    } else {
      await expect(page.locator('.example-loading')).toHaveCount(0);
      await expect(page.getByText('この部品の使用例はありません。')).toHaveCount(0);
    }
    await page.addScriptTag({ content: axeCore.source });
    const issues = await page.evaluate(async () => (await axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
    })).violations.map(v => ({ id: v.id, targets: v.nodes.map(n => n.target) })));
    expect(issues).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(errors).toEqual([]);
  });
}

test('production serves both JSON registries and returns 404 for unknown items', async ({ request }) => {
  for (const [dir, namespace] of [['/r', 'dads'], ['/r/vue', 'dads-vue']] as const) {
    const index = await request.get(`${dir}/registry.json`);
    const registry = registrySchema.parse(await index.json());
    expect(registry.name).toBe(namespace);
    for (const { name } of registry.items) {
      const response = await request.get(`${dir}/${name}.json`);
      expect(response.ok()).toBe(true);
      expect(await response.json()).toMatchObject({ name });
    }
    expect((await request.get(`${dir}/not-an-item.json`)).status()).toBe(404);
  }
});
