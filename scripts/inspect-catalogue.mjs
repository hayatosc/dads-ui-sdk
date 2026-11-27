import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import axe from 'axe-core';
import { chromium, expect } from '@playwright/test';
import { catalog } from './inventory.mjs';

export async function inspectCatalogue(baseURL, { id, width, capture = false } = {}) {
  const directory = '.artifacts/catalogue';
  await mkdir(directory, { recursive: true });
  const all = ['index', ...catalog.components.map(c => c.id), 'agent-bridge'];
  assert.ok(!id || all.includes(id), `Unknown component: ${id}`);
  const widths = width ? [Number(width)] : [1280, 320];
  const jobs = (id ? [id] : all).flatMap(name => widths.map(px => ({ name, px })));
  const results = [];
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? chromium.executablePath() });
  const version = browser.version();
  try {
    async function work() {
      const context = await browser.newContext({ baseURL, reducedMotion: 'reduce' });
      try {
        for (let job; (job = jobs.shift());) {
          const { name, px } = job;
          const page = await context.newPage();
          const errors = [];
          page.on('pageerror', error => errors.push(error.message));
          const record = { name, width: px, violations: [], errors };
          try {
            await page.setViewportSize({ width: px, height: 900 });
            if (name !== 'index') {
              const response = await page.request.get(`/r/${name}.json`);
              assert.ok(response.ok(), `Missing registry JSON for ${name}: ${response.status()}`);
              assert.equal((await response.json()).name, name);
            }
            await page.goto(name === 'index' ? '/' : `/?component=${name}`);
            await expect(page.locator('main > h1, .intro h1')).toBeVisible();
            if (name === 'index') {
              await expect(page.locator('.shelf li a')).toHaveCount(49);
              const filter = page.getByRole('searchbox');
              await filter.fill('date-picker');
              await expect(page.locator('.shelf li a')).toHaveCount(1);
              await filter.fill('');
            } else {
              await expect(page.locator('.example-loading')).toHaveCount(0);
              await expect(page.getByText('この部品の使用例はありません。')).toHaveCount(0);
            }
            await page.addScriptTag({ content: axe.source });
            record.violations = await page.evaluate(async () => {
              const run = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
              return run.violations.map(v => ({ id: v.id, impact: v.impact, elements: v.nodes.map(n => n.target) }));
            });
            record.scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
            if (record.scrollWidth > px) {
              record.overflow = await page.evaluate(() => [...document.querySelectorAll('main *')].filter(el => el.getBoundingClientRect().right > innerWidth && el.clientWidth).slice(0, 8).map(el => `${el.tagName}.${el.className}`));
              errors.push(`Horizontal overflow: ${record.scrollWidth}px at ${px}px`);
            }
          } catch (error) { errors.push(String(error)); }
          if (capture || errors.length || record.violations.length) await page.screenshot({ path: join(directory, `${name}-${px}.png`), fullPage: true, animations: 'disabled' });
          results.push(record);
          await page.close();
        }
      } finally { await context.close(); }
    }
    await Promise.all([work(), work(), work()]);
  } finally { await browser.close(); }
  results.sort((a, b) => a.name.localeCompare(b.name) || a.width - b.width);
  const failed = results.filter(r => r.violations.length || r.errors.length);
  const report = join(directory, `${id || 'all'}${width ? `-${width}` : ''}.json`);
  await writeFile(report, JSON.stringify({ version, axe: axe.version, results }, null, 2) + '\n');
  console.log(`Chromium ${version}: ${results.length} route/viewport inspections, ${failed.length} failed. ${report}`);
  if (failed.length) throw Error(failed.map(r => `${r.name} ${r.width}px: ${[...r.errors, ...r.violations.map(v => `${v.id} ${JSON.stringify(v.elements)}`)].join('; ')}`).join('\n'));
}
