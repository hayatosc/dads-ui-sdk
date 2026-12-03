import { expect, test } from '@playwright/test';
import { registrySchema } from '@shadcn/registry/schema';
import axeCore from 'axe-core';
import catalog from '../../packages/core/catalog.json';

declare const axe: typeof axeCore;

test.describe.configure({ mode: 'parallel' });
for (const { id, href } of [
  { id: 'index', href: '/' },
  { id: 'vue', href: '/vue/' },
  { id: 'vue-heading', href: '/vue/?component=heading' },
  { id: 'vue-table', href: '/vue/?component=table' },
  ...catalog.components.map(({ id }) => ({ id, href: `/?component=${id}` })),
  { id: 'agent-bridge', href: '/?component=agent-bridge' },
]) {
  for (const width of [320, 1280])
    test(`${id}: accessible at ${width}px`, async ({ page }) => {
      const errors: Error[] = [];
      page.on('pageerror', (error) => errors.push(error));
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(href);
      await expect(page.locator('main > h1, [data-catalogue-intro] h1')).toBeVisible();
      if (id === 'index') {
        await expect(page.locator('[data-catalogue-intro] h1')).toHaveCSS('font-weight', '750');
        const eyebrow = page.locator('[data-specimen] [data-catalogue-eyebrow]');
        await expect(eyebrow).toHaveText(
          `SPECIMEN 001 / ${String(catalog.components.length).padStart(3, '0')}`,
        );
        await expect(eyebrow).toHaveCSS('font-family', 'ui-monospace, monospace');
        await expect(eyebrow).toHaveCSS('font-weight', '700');
        const total = page.getByRole('status');
        await expect(total).toHaveCSS('font-family', 'ui-monospace, monospace');
        await expect(total).toHaveCSS('font-weight', '400');
        await page.keyboard.press('Tab');
        const skip = page.locator('a[href="#components"]').first();
        await expect(skip).toBeFocused();
        await expect(skip).toHaveCSS('outline-color', 'rgb(21, 21, 21)');
        await expect(skip).toHaveCSS('outline-width', '4px');
        await expect(skip).toHaveCSS('box-shadow', /rgb\(255, 212, 61\)/);
        const links = page.locator('[data-catalogue-shelf] li a');
        await expect(links).toHaveCount(catalog.components.length);
        const filter = page.getByRole('searchbox');
        await filter.fill('date-picker');
        await expect(links).toHaveCount(1);
        await filter.fill('');
        await expect(links).toHaveCount(catalog.components.length);
      } else if (id === 'vue') {
        const examples = page.getByRole('navigation', { name: '部品見本' });
        await expect(examples.locator('a[href^="?component="]')).toHaveCount(
          catalog.components.length - 2,
        );
        await expect(page.getByRole('button', { name: '窓口を保存' })).toBeVisible();
      } else if (id === 'vue-heading') {
        await expect(page.getByRole('region', { name: '市民講座のご案内' })).toBeVisible();
      } else if (id === 'vue-table') {
        await expect(page.getByRole('table', { name: /相談窓口の受付件数/ })).toBeVisible();
      } else {
        await expect(page.locator('[data-example-loading]')).toHaveCount(0);
        await expect(page.getByText('この部品の使用例はありません。')).toHaveCount(0);
      }
      await page.addScriptTag({ content: axeCore.source });
      const issues = await page.evaluate(async () =>
        (
          await axe.run(document, {
            runOnly: {
              type: 'tag',
              values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
            },
          })
        ).violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target) })),
      );
      expect(issues).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
      expect(errors).toEqual([]);
    });
}

test('the React example heading keeps its spacing on the block axis in vertical writing', async ({
  page,
}) => {
  await page.goto('/?component=button');
  const title = page.locator('main > h1');
  await title.evaluate((element: HTMLElement) => {
    element.style.writingMode = 'vertical-rl';
  });
  await expect(title).toHaveCSS('margin-block-start', '0px');
  await expect(title).toHaveCSS('margin-left', '24px');
  await expect(title).toHaveCSS('margin-bottom', '0px');
});

test('catalogue preflight uses the DADS sans family', async ({ page }) => {
  for (const href of ['/', '/vue/']) {
    await page.goto(href);
    const root = page.locator('html');
    await expect(root).toHaveCSS('font-family', /Noto Sans JP/u);
    await expect(root).not.toHaveCSS('font-family', /Segoe UI/u);
  }
});

test('React catalogue typography does not apply component link and focus styles to native markup', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('body')).toHaveCSS('font-family', /Noto Sans JP/u);
  const shelf = page
    .locator('[data-catalogue-shelf]')
    .filter({ has: page.locator('a[href="?component=header-container"]') });
  const link = shelf.locator('a[href="?component=header-container"]');
  const label = link.locator('span');
  await expect(link).toHaveCSS(
    'color',
    await shelf.evaluate((element) => getComputedStyle(element).color),
  );
  await expect(link).toHaveCSS('text-decoration-line', 'none');
  await expect(label).toHaveCSS('text-decoration-line', 'none');
  await link.hover();
  await expect(link).toHaveCSS('text-decoration-line', 'none');
  await expect(label).toHaveCSS('text-decoration-line', 'underline');
  await link.click();
  await page.keyboard.press('Tab');
  const select = page.getByRole('combobox', { name: 'ヘッダーの構成' });
  await expect(select).toBeVisible();
  for (
    let step = 0;
    step < 5 && !(await select.evaluate((element) => element.matches(':focus-visible')));
    step++
  ) {
    await page.keyboard.press('Tab');
  }
  await expect(select).toBeFocused();
  await expect(select).toHaveCSS('outline-style', 'auto');
  await expect(select).toHaveCSS('box-shadow', 'none');
});

test('the React catalogue links to an interactive Vue form and back', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Vue の部品見本を見る' }).click();
  await expect(page).toHaveURL(/\/vue\/$/);
  await expect(page).toHaveTitle('Vue の部品見本 | DADS 部品帳');
  await page.getByRole('button', { name: '窓口（必須） 選択してください' }).click();
  const search = page.getByRole('combobox', { name: '窓口（必須）の候補を検索' });
  await search.fill('東京');
  await search.press('ArrowDown');
  await search.press('Enter');
  await page.getByRole('button', { name: '窓口を保存' }).click();
  await expect(page.getByRole('status')).toHaveText('保存した窓口：東京');
  await page.getByRole('link', { name: 'React の部品一覧へ' }).click();
  await expect(page.getByRole('searchbox', { name: '部品を検索' })).toBeVisible();
});

test('Vue catalogue links open the selected example and return to the original form', async ({
  page,
}) => {
  await page.goto('/vue/');
  const nav = page.getByRole('navigation', { name: '部品見本' });
  const form = nav.getByRole('link', { name: '相談窓口の選択' });
  const heading = nav.getByRole('link', { name: '見出し' });
  await expect(form).toHaveAttribute('aria-current', 'page');
  await heading.click();
  await expect(page).toHaveURL(/\/vue\/\?component=heading$/);
  await expect(heading).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('region', { name: '市民講座のご案内' })).toBeVisible();
  await expect(page.getByRole('button', { name: '窓口を保存' })).toHaveCount(0);
  await form.click();
  await expect(page).toHaveURL(/\/vue\/$/);
  await expect(page.getByRole('button', { name: '窓口を保存' })).toBeVisible();
});

test('production serves both JSON registries and rejects removed and unknown items', async ({
  request,
}) => {
  for (const [dir, namespace] of [
    ['/r', 'dads'],
    ['/r/vue', 'dads-vue'],
  ] as const) {
    const index = await request.get(`${dir}/registry.json`);
    const registry = registrySchema.parse(await index.json());
    expect(registry.name).toBe(namespace);
    for (const { name } of registry.items) {
      const response = await request.get(`${dir}/${name}.json`);
      expect(response.ok()).toBe(true);
      expect(await response.json()).toMatchObject({ name });
    }
    for (const name of ['bottom-navigation', 'scroll-top-button', 'not-an-item']) {
      expect(registry.items.map((item) => item.name)).not.toContain(name);
      expect((await request.get(`${dir}/${name}.json`)).status()).toBe(404);
    }
  }
});
