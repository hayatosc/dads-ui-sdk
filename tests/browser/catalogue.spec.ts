import { expect, test } from '@playwright/test';
import axeCore from 'axe-core';
import catalog from '../../packages/core/catalog.json' with { type: 'json' };
import { parseRegistryIndex, parseRegistryItem } from '../../packages/cli/src/schema';

declare const axe: typeof axeCore;

test.describe.configure({ mode: 'parallel' });

for (const { id, href } of [
  { id: 'home', href: '/' },
  { id: 'docs-index', href: '/docs' },
  { id: 'docs-installation', href: '/docs/installation' },
  { id: 'docs-tokens', href: '/docs/tokens' },
  { id: 'docs-components', href: '/docs/components' },
  { id: 'docs-button', href: '/docs/components/button' },
  { id: 'preview-react-button', href: '/preview/react/button' },
  { id: 'preview-vue-button', href: '/preview/vue/button' },
  { id: 'preview-vue-heading', href: '/preview/vue/heading' },
  { id: 'preview-vue-table', href: '/preview/vue/table' },
]) {
  for (const width of [320, 1280]) {
    test(`${id}: accessible at ${width}px`, async ({ page }) => {
      const errors: Error[] = [];
      page.on('pageerror', (error) => errors.push(error));
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(href, { waitUntil: 'networkidle' });

      if (id === 'home' || id.startsWith('docs-')) {
        await expect(page.locator('h1').first()).toBeVisible();
      } else if (id === 'preview-react-button') {
        await expect(page.getByRole('button', { name: '下書きを保存' })).toBeVisible();
      } else if (id === 'preview-vue-button') {
        await expect(page.getByRole('button', { name: '申請を送信' })).toBeVisible();
      } else if (id === 'preview-vue-heading') {
        await expect(page.getByRole('region', { name: '市民講座のご案内' })).toBeVisible();
      } else if (id === 'preview-vue-table') {
        await expect(page.getByRole('table', { name: /相談窓口の受付件数/ })).toBeVisible();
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
      if (id === 'home' || id.startsWith('docs-')) {
        const foundationViolations = await page.evaluate(() => {
          const violations: string[] = [];
          const bodyStyle = getComputedStyle(document.body);
          if (bodyStyle.fontSize !== '16px') {
            violations.push(`body font-size expected 16px, got ${bodyStyle.fontSize}`);
          }
          if (Math.abs(parseFloat(bodyStyle.lineHeight) - 27.2) > 0.5) {
            violations.push(`body line-height expected ~27.2px (1.7), got ${bodyStyle.lineHeight}`);
          }
          if (!/Noto Sans JP/.test(bodyStyle.fontFamily)) {
            violations.push(`body font-family expected Noto Sans JP, got ${bodyStyle.fontFamily}`);
          }
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          const seen = new Set<Element>();
          let node = walker.nextNode();
          while (node) {
            if (node.nodeValue && node.nodeValue.trim()) {
              const el = node.parentElement;
              if (el && !seen.has(el)) {
                seen.add(el);
                const rect = el.getBoundingClientRect();
                const cs = getComputedStyle(el);
                const visible =
                  (rect.width > 1 || rect.height > 1) &&
                  cs.visibility !== 'hidden' &&
                  cs.display !== 'none' &&
                  cs.clipPath !== 'inset(50%)';
                if (visible) {
                  const fs = parseFloat(cs.fontSize);
                  if (fs < 13.99) {
                    violations.push(
                      `font-size < 14px (${cs.fontSize}) on <${el.tagName.toLowerCase()}> "${node.nodeValue.trim().slice(0, 24)}"`,
                    );
                  }
                  if (cs.fontWeight !== '400' && cs.fontWeight !== '700') {
                    violations.push(
                      `font-weight ${cs.fontWeight} (expected 400|700) on <${el.tagName.toLowerCase()}>`,
                    );
                  }
                  if (!/Noto Sans (JP|Mono)/.test(cs.fontFamily)) {
                    violations.push(
                      `non-DADS font-family (${cs.fontFamily}) on <${el.tagName.toLowerCase()}>`,
                    );
                  }
                }
              }
            }
            node = walker.nextNode();
          }
          return violations;
        });
        expect(foundationViolations).toEqual([]);
      }
      expect(errors).toEqual([]);
    });
  }
}

test('component page switches between React/Vue iframe previews, code tab, and search modal', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/docs/components/button', { waitUntil: 'networkidle' });

  const previewFrame = page.frameLocator('iframe').first();
  await expect(previewFrame.getByRole('button', { name: '下書きを保存' })).toBeVisible();

  await page.getByRole('button', { name: 'Vue', exact: true }).click();
  await expect(previewFrame.getByRole('button', { name: '申請を送信' })).toBeVisible();

  await page.getByRole('tab', { name: 'コード' }).click();
  await expect(page.locator('[data-docs-code] pre').first()).toBeVisible();

  await page.getByRole('button', { name: /検索/ }).click();
  const input = page.getByRole('searchbox', { name: '検索キーワード' });
  await input.fill('date-picker');
  const first = page
    .getByRole('dialog')
    .getByRole('link', { name: /日付ピッカー/ })
    .first();
  await expect(first).toBeVisible();
  const accepted = await input.evaluate((el) =>
    el.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        isComposing: true,
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  expect(accepted).toBe(true);
  await expect(input).toBeFocused();
  await input.press('ArrowDown');
  await expect(first).toBeFocused();
  await first.click();
  await expect(page.locator('h1')).toHaveText('日付ピッカー／カレンダー');
});

test('search finds generated content on both the component page and its section', async ({
  page,
}) => {
  await page.goto('/docs', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /検索/ }).click();
  const dialog = page.getByRole('dialog');
  const input = dialog.getByRole('searchbox');
  const url = '/docs/components/divider';
  await input.fill('DividerProps');
  await expect(dialog.locator(`a[href="${url}"]`)).toBeVisible();
  await expect(dialog.locator(`a[href="${url}#api"]`)).toBeVisible();
  await input.fill('separator semantics');
  await expect(dialog.locator(`a[href="${url}"]`)).toBeVisible();
  await expect(dialog.locator(`a[href="${url}#アクセシビリティ"]`)).toBeVisible();
  await expect(dialog.locator(`a[href="${url}#api"]`)).toHaveCount(0);
});

test('framework choices survive a failed write until storage works again', async ({ page }) => {
  await page.goto('/docs/components/button', { waitUntil: 'networkidle' });
  const vue = page.getByRole('button', { name: 'Vue', exact: true });
  await page.evaluate(() => {
    localStorage.setItem('dads-docs-framework', 'react');
    const descriptor = Object.getOwnPropertyDescriptor(Storage.prototype, 'setItem');
    if (!descriptor) throw new Error('Missing Storage.setItem');
    Storage.prototype.setItem = () => {
      Object.defineProperty(Storage.prototype, 'setItem', descriptor);
      throw new DOMException('Storage full', 'QuotaExceededError');
    };
  });
  await vue.click();
  await expect(vue).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'React', exact: true }).click();
  await expect(vue).toHaveAttribute('aria-pressed', 'false');
  await page.evaluate(() => {
    const key = 'dads-docs-framework';
    localStorage.setItem(key, 'vue');
    window.dispatchEvent(new StorageEvent('storage', { key, newValue: 'vue' }));
  });
  await expect(vue).toHaveAttribute('aria-pressed', 'true');
});

test('publishes valid React and Vue registry JSON endpoints', async ({ request }) => {
  for (const framework of ['react', 'vue'] as const) {
    const response = await request.get(`/r/${framework}/registry.json`);
    expect(response.ok()).toBe(true);
    const parsed = parseRegistryIndex(await response.json());
    expect(parsed.framework).toBe(framework);
    const components = parsed.items.filter((item) => item.kind === 'component');
    expect(components.length).toBe(catalog.components.length);

    const buttonResponse = await request.get(`/r/${framework}/button.json`);
    expect(buttonResponse.ok()).toBe(true);
    expect(parseRegistryItem(await buttonResponse.json()).name).toBe('button');
  }
});
