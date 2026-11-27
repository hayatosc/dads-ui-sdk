// Run from the repository root: DADS_HTML_DIR=/path/to/clone node scripts/compare-upstream.mjs
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { chromium, expect } from '@playwright/test';
import { build, preview } from 'vite';
import { witnessLanguageKeys } from './witness-language-keys.mjs';
import { witnessMenuEntry } from './witness-menu-entry.mjs';
import { witnessCarouselKeys } from './witness-carousel-keys.mjs';
import { applicationTabKeys, pageTabKeys, serviceTabKeys } from './witness-tab-modes.mjs';

const { upstreams: { html: source } } = JSON.parse(await readFile('core/sources.json', 'utf8'));
const checkout = process.env.DADS_HTML_DIR || '/tmp/dads-upstreams/html';
function git(...args) {
  return execFileSync('git', ['-C', checkout, ...args], { stdio: ['ignore', 'pipe', 'pipe'] });
}
let revision;
try { revision = git('rev-parse', 'HEAD').toString().trim(); } catch { /* Print setup below. */ }
if (revision !== source.revision) throw Error(`Expected DADS_HTML_DIR at ${source.revision}; found ${revision ?? 'no checkout'} in ${checkout}.\n` +
  `git clone ${source.repo} dads-html && git -C dads-html checkout --detach ${source.revision}\nDADS_HTML_DIR=./dads-html node scripts/compare-upstream.mjs`);

// Each probe is relative to the first matching specimen root. Widths driven by
// the sample copy or enclosing document aren't interchangeable with target sizes.
const typography = 'color font-family font-size font-weight line-height letter-spacing';
const field = `padding border-top border-radius background-color ${typography}`;
/** @typedef {[selector: string, properties: string, pseudo?: string]} StyleProbe */
/** @type {Array<[id: string, file: string, variant: string, root: string, probes: StyleProbe[]]>} */
const cases = [
  ['button', 'playground', 'solid-fill, md', '.dads-button[data-type="solid-fill"][data-size="md"]', [
    ['', `min-width min-height height ${field}`],
  ]],
  ['blockquote', 'playground', 'single paragraph', '.dads-blockquote', [
    ['', 'margin padding border-left'], ['p', `margin ${typography}`],
  ]],
  ['input-text', 'readonly', 'read-only, md', 'input[data-size="md"][readonly]', [['', `height ${field}`]]],
  ['input-text-disabled', 'input-text/disabled', 'disabled, md', 'input:disabled', [['', `height ${field}`]]],
  ['select-disabled', 'select/disabled', 'disabled select, md', '.dads-select__control:has(select:disabled)', [
    ['select', `height ${field}`], ['.dads-select__chevron', 'width height color'],
  ]],
  ['textarea-disabled', 'textarea/disabled', 'disabled textarea', 'textarea:disabled', [['', `resize ${field}`]]],
  ['date-picker', 'calendar/playground', 'standalone calendar, Today and Clear', '.dads-calendar', [
    ['', 'width color font-family font-size line-height letter-spacing'], ['.dads-calendar__controls', 'height boundingClientRect.height column-gap padding'],
    ['.dads-calendar__navigation', 'width height'], ['table[role="grid"]', 'width border-collapse'], ['th', 'width height color font-weight'],
    ['.dads-calendar__footer', 'padding column-gap justify-content'],
    ['.dads-calendar__footer button:first-child', `min-width min-height border-top border-radius padding color text-decoration-line`],
    ['.dads-calendar__footer button:last-child', `min-width min-height border-top border-radius padding color background-color`],
  ]],
  ['textarea', 'with-counter', 'editable with counter, empty', '.dads-textarea', [
    ['textarea', `resize ${field}`], ['.dads-textarea__counter', `margin-top ${typography}`],
  ]],
  ['radio', 'playground', 'enabled unchecked, sm, labelled', '.dads-radio[data-size="sm"]:has(input:enabled:not(:checked))', [
    ['', 'gap padding box-sizing height boundingClientRect.height'], ['input', 'width height border-top border-radius background-color'],
  ]],
  ['checkbox', 'playground', 'enabled unchecked, sm, labelled', '.dads-checkbox[data-size="sm"]:has(input:enabled:not(:checked):not(:indeterminate))', [
    ['', 'gap padding box-sizing height boundingClientRect.height'], ['input', 'width height border-top border-radius background-color'],
  ]],
  ['switch', 'playground-on-off', 'on/off, off', '.dads-switch-on-off__button[aria-checked="false"]', [
    ['', 'width height padding'], ['.dads-switch-on-off__track', 'width height border-top border-radius background-color'],
    ['.dads-switch-on-off__thumb', 'width height background-color'],
  ]],
  ['language-selector', 'playground', 'text sm, closed opener after keyboard dismissal', '.dads-language-selector', [
    ['button', `min-height column-gap padding outline outline-offset border-radius background-color ${typography}`],
    ['button svg:first-child', 'width height'], ['button svg:last-child', 'width height margin-top'],
  ]],
  ['menu-list-box', 'playground', 'open command menu, first regular item keyboard-focused', '.dads-menu-list-box__popup', [
    ['', 'border-top border-radius padding background-color box-shadow'],
    ['[role="menuitem"]:focus', `min-height padding outline outline-offset box-shadow background-color ${typography}`],
  ]],
  ['list', 'bullet', 'outer unordered, spacing 4', 'ul.dads-list[data-spacing="4"]:not([data-marker])', [
    ['', 'padding-left list-style-type'], [':scope > li', `padding ${typography}`],
  ]],
  ['description-list', 'bullet', 'bullet terms', '.dads-description-list[data-marker="bullet"]', [
    ['', 'margin row-gap'], ['dt', `margin-left list-style-type ${typography}`], ['dd', 'margin-left'],
  ]],
  ['divider', 'playground', 'semantic hr, solid gray 420, 1px', 'hr.dads-divider[data-width="1"][data-color="solid-gray-420"][data-style="solid"]', [
    ['', 'border-top margin opacity'],
  ]],
  ['chip-label', 'all-chip-labels', 'green filled-1 with icon', '.dads-chip-label[data-style="filled-1"][data-color="green"]', [
    ['', `min-height ${field}`], ['svg', 'width height color'],
  ]],
  ['accordion', 'playground', 'first closed disclosure panel, desktop', '.dads-accordion:not([open])', [
    ['', 'border-bottom'], ['summary', `padding ${typography}`], ['.dads-accordion__icon', 'width height top left border-top color'],
  ]],
  ['disclosure', 'playground', 'open, with return link', 'details.dads-disclosure', [
    ['summary', `gap align-items ${typography}`], ['.dads-disclosure__icon', 'width height rotate color'],
    ['.dads-disclosure__content', 'margin-top padding-left'], ['.dads-disclosure__back-link', 'gap color text-underline-offset'],
  ]],
  ['carousel', 'container', 'wide numbered navigation, first slide', '.dads-carousel', [
    ['.dads-carousel__step[aria-selected="true"]', 'width height border-radius background-color color outline-width outline-offset'],
  ]],
  ['tab-service', 'tab/basic', 'Tab-key links for an administrative service', '.dads-tab:has(.dads-tab__tab[aria-current="true"])', [
    ['.dads-tab__tab[aria-current] > span', `padding border-top ${typography}`], ['.dads-tab__panel', 'padding background-color'],
  ]],
  ['tab-links', 'tab/basic-static', 'navigation with a current-page link', '.dads-tab:has(.dads-tab__tab[aria-current="page"])', [
    ['.dads-tab__tab[aria-current] > span', `padding border-top ${typography}`], ['.dads-tab__tab[aria-current] > span', 'height background-color', '::before'],
  ]],
  ['tab', 'basic-aria', 'top, first selected application tab', '.dads-tab:has([role="tablist"]):is(:not([data-position]), [data-position="top"])', [
    ['[role="tab"][aria-selected="true"]', 'border-top background-color box-sizing height boundingClientRect.height'],
    ['[role="tab"][aria-selected="true"] > span', `padding border-top ${typography}`],
    ['[role="tab"][aria-selected="true"] > span', 'height background-color', '::before'],
    ['[role="tabpanel"]', 'padding border-left background-color'],
  ]],
  ['table', 'stripe-table', 'normal, striped, bottom cell borders', '.dads-table[data-row-stripe]', [
    ['table[data-cell-border="bottom"]', 'border-collapse'], ['th[scope="col"]', `padding background-color border-bottom ${typography}`],
    ['tbody tr:nth-child(2)', 'background-color'], ['tbody td', 'padding border-bottom vertical-align'],
  ]],
  ['emergency-banner', 'playground', 'desktop, timestamp and action link', '.dads-emergency-banner', [
    ['', 'row-gap border-top padding background-color'], ['h2', typography], ['.dads-emergency-banner__button', field],
  ]],
];

const dir = '.artifacts/comparison';
const reportPath = `${dir}/results.json`;
const outDir = resolve(dir, 'site');
const vite = { root: process.cwd(), configLoader: 'runner', cacheDir: resolve(dir, 'vite'), build: { outDir, copyPublicDir: false }, logLevel: 'warn' };
const viewport = { width: 1200, height: 900 };
const official = 'https://official.invalid';
const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp' };

await mkdir(dir, { recursive: true });
await rm(reportPath, { force: true }); // A failed rerun must not leave a previous verdict.
await build(vite);
const server = await preview({ ...vite, preview: { host: '127.0.0.1', port: 0, open: false } });
let browser;
try {
  const adapter = `http://127.0.0.1:${server.httpServer.address().port}`;
  browser = await chromium.launch({ args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, locale: 'ja-JP', timezoneId: 'Asia/Tokyo', colorScheme: 'light', serviceWorkers: 'block' });
  const errors = [];
  await context.route('**/*', async route => {
    const { origin, pathname } = new URL(route.request().url());
    if (origin === adapter) return route.continue();
    if (origin !== official) return route.abort('blockedbyclient');
    // Fulfil unmodified blobs from the pinned Git tree, not the working tree.
    const type = mime[extname(pathname)];
    if (pathname.startsWith('/src/') && type) {
      try {
        const body = git('show', `${revision}:${pathname.slice(1)}`);
        return route.fulfill({ body, contentType: type.startsWith('image/') ? type : `${type}; charset=utf-8`, headers: { 'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'" } });
      } catch (error) { errors.push(error.message); }
    }
    errors.push(`Missing official resource: ${pathname}`);
    return route.fulfill({ status: 404, body: '' });
  });
  context.on('page', page => page.on('pageerror', error => errors.push(error.message)));
  context.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  context.on('requestfailed', req => { if ([official, adapter].includes(new URL(req.url()).origin)) errors.push(`Failed: ${req.url()}`); });
  const report = { source, chromium: browser.version(), viewport, deviceScaleFactor: 1, externalNetwork: 'blocked', cases: [] };
  let differences = 0, comparisons = 0;
  for (const [id, file, variant, rootSelector, probes] of cases) {
    const upstreamFile = `src/components/${file.includes('/') ? file : `${id}/${file}`}.html`;
    const route = `/?component=${id === 'date-picker' || !file.includes('/') ? id : file.split('/')[0]}`;
    /** @type {Array<Array<Record<string, string>>>} */
    const snapshots = [];
    const screenshots = {};
    const keyboardWitness = {};
    for (const [side, url] of [['official', `${official}/${upstreamFile}`], ['adapter', adapter + route]]) {
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
      if (id === 'carousel') await page.setViewportSize({ width: 1400, height: 900 });
      if (id === 'date-picker') await page.clock.setFixedTime(new Date('2026-11-11T17:30:00Z'));
      await page.goto(url);
      if (id === 'menu-list-box') {
        if (side === 'official') {
          const selections = await page.evaluateHandle(() => {
            const indices = [];
            document.addEventListener('menuitemselect', event => indices.push(event.detail.selectedIndex));
            return indices;
          });
          const selected = expected => async () => assert.deepEqual(await selections.jsonValue(), expected);
          keyboardWitness[side] = await witnessMenuEntry(page, selected([0]), selected([0, 1]));
          await selections.dispose();
        } else {
          const sample = page.getByText('窓口で申請書をご提出ください。');
          keyboardWitness[side] = await witnessMenuEntry(page, () => expect(sample).toHaveCSS('font-size', '24px'), () => expect(sample).toHaveCSS('font-size', '16px'));
        }
        await page.keyboard.press('ArrowDown');
        await expect(page.getByRole('menuitem').first()).toBeFocused();
      }
      const root = page.locator(rootSelector).first();
      await root.waitFor();
      if (id === 'disclosure') await root.evaluate(details => { details.open = true; });
      if (id === 'language-selector') keyboardWitness[side] = await witnessLanguageKeys(page);
      if (id === 'date-picker') {
        const previous = root.getByRole('button', { name: '前の月' });
        const today = root.getByRole('button', { name: '今日' });
        const clear = root.getByRole('button', { name: '削除' });
        const output = side === 'official' ? page.locator('#playground-output') : page.getByRole('status', { name: '選択中の日付' });
        await previous.press('Enter');
        await root.getByRole('grid', { name: /2026年10月/ }).waitFor();
        await today.press('Enter');
        await root.getByRole('grid', { name: /2026年11月/ }).waitFor();
        const selectedCell = root.locator('[role="gridcell"][aria-selected="true"], [role="gridcell"]:has([data-selected])').first();
        assert.equal((await selectedCell.innerText()).trim(), '12');
        const selected = (await output.innerText()).trim();
        assert.match(selected, side === 'official' ? /2026年11月12日/ : /^2026-11-12$/);
        await page.keyboard.press('Shift+Tab');
        assert.equal(await clear.evaluate(el => el === document.activeElement), true);
        await page.keyboard.press('Space');
        const cleared = (await output.innerText()).trim();
        assert.equal(cleared, side === 'official' ? '' : '未選択');
        assert.equal(await root.locator('[aria-selected="true"], [data-selected]').count(), 0);
        keyboardWitness[side] = { timezone: 'Asia/Tokyo', previousMonth: '2026-10', selected, cleared };
        await page.keyboard.press('Tab');
      }
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const rows = [];
      for (const [selector, props, pseudo] of probes) {
        const target = selector ? root.locator(selector).first() : root;
        await target.waitFor();
        const values = await target.evaluate((element, [properties, pseudoElement]) => {
          const css = getComputedStyle(element, pseudoElement);
          return Object.fromEntries(properties.split(' ').map(property => [property, property === 'boundingClientRect.height'
            ? `${element.getBoundingClientRect().height}px`
            : css.getPropertyValue(property)]));
        }, [props, pseudo ?? null]);
        rows.push(values);
      }
      screenshots[side] = `${id}-${side}.png`;
      await root.screenshot({ path: `${dir}/${screenshots[side]}` });
      snapshots.push(rows);
      if (id === 'carousel') keyboardWitness[side] = await witnessCarouselKeys(page, root);
      if (id === 'tab-service') keyboardWitness[side] = await serviceTabKeys(page, root);
      if (id === 'tab') keyboardWitness[side] = await applicationTabKeys(page, root);
      if (id === 'tab-links') keyboardWitness[side] = await pageTabKeys(page, root, side === 'adapter');
      await page.close();
    }
    if (errors.length) throw Error(`${id}: ${errors.join('\n')}`);
    if (['language-selector', 'menu-list-box', 'tab', 'tab-service'].includes(id)) assert.deepEqual(keyboardWitness.adapter, keyboardWitness.official);
    const checks = probes.flatMap(([selector, , pseudo], i) => Object.entries(snapshots[0][i]).map(([property, officialValue]) => {
      const adapterValue = snapshots[1][i][property];
      if (!officialValue || !adapterValue) throw Error(`Empty CSS result: ${id} ${property}`);
      const equal = officialValue === adapterValue;
      if (!equal) { differences++; console.log(`${id} ${selector || ':scope'}${pseudo ?? ''} ${property}: ${officialValue} -> ${adapterValue}`); }
      comparisons++;
      return { selector: (selector || ':scope') + (pseudo ?? ''), property, official: officialValue, adapter: adapterValue, equal };
    }));
    report.cases.push({ id, upstreamFile, route, variant, rootSelector, ...(id === 'carousel' && { viewport: { width: 1400, height: 900 } }), screenshots, checks, ...(Object.keys(keyboardWitness).length && { keyboardWitness }) });
  }
  report.summary = { patterns: cases.length, comparisons, differences };
  await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
  console.log(`${reportPath}: ${cases.length} patterns, ${comparisons - differences}/${comparisons} equal, ${differences} different.`);
} finally {
  try { await browser?.close(); } finally { await server.close(); }
}
