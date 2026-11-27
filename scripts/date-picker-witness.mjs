// From the repository root: node scripts/date-picker-witness.mjs [--official-only]
// DADS_HTML_DIR must contain the pinned Git objects. No upstream asset is fetched online.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { chromium, expect } from '@playwright/test';
import { build, preview } from 'vite';

const officialOnly = process.argv[2] === '--official-only';
assert.deepEqual(process.argv.slice(2), officialOnly ? ['--official-only'] : []);
const { upstreams: { html: source } } = JSON.parse(await readFile('core/sources.json', 'utf8'));
const checkout = process.env.DADS_HTML_DIR ?? '/tmp/dads-upstreams/html';
const official = 'https://official.invalid';
const playground = layout => `/src/components/date-picker/playground-${layout}.html`;
const dir = '.artifacts/date-picker-witness';
const viewport = { width: 1200, height: 900 };
const timezoneId = 'Asia/Tokyo';
const instant = '2026-11-11T17:30:00Z';
const draftInstant = '2025-06-14T17:30:00Z'; // June 15 in Tokyo: June 15, 2024 through June 14, 2026 are enabled.
const draftCases = [
  { id: 'march', draft: '2025-03-', month: '2025年3月', final: '2025-03-02' },
  { id: 'below', draft: '2024-03-', month: '2024年6月', final: '2024-06-16' },
  { id: 'above', draft: '2026-09-', month: '2026年6月', final: '2026-06-02' },
  { id: 'blank', draft: '--', month: '2025年6月', final: '2025-06-16' },
  { id: 'year-only', draft: '2024--', month: '2025年6月', final: '2025-06-16' },
  { id: 'blank-after-browsing', browsePrevious: true, draft: '--', month: '2025年5月', final: '2025-05-02' },
  { id: 'year-only-after-browsing', browsePrevious: true, draft: '2024--', month: '2025年5月', final: '2025-05-02' },
];
const layouts = ['consolidated', 'separated'];
const seed = '2026-10-16';
const leap = '2024-02-29';
const enabledDates = ['2025-11-12', '2025-11-13', '2027-11-11'];
function blob(path) {
  return execFileSync('git', ['-C', checkout, 'show', `${source.revision}:${path.slice(1)}`]);
}
function segments(picker) {
  return ['年', '月', '日'].map(name => picker.getByRole('textbox', { name, exact: true }));
}
async function readDate(picker) {
  return (await Promise.all(segments(picker).map(input => input.inputValue()))).join('-');
}
async function typeDate(picker, date) {
  const fields = segments(picker);
  for (const [i, part] of date.split('-').entries()) {
    await fields[i].fill('');
    if (part) await fields[i].pressSequentially(part);
  }
  assert.equal(await readDate(picker), date);
}
async function screenshot(target, side, state) {
  const file = `${side}-${state}.png`;
  await target.screenshot({ path: `${dir}/${file}`, animations: 'disabled' });
  return file;
}
function popupControls(page, reference) {
  const picker = reference ? page.locator('dads-date-picker') : page.getByRole('group', { name: '来庁希望日（必須）', exact: true });
  const trigger = picker.getByRole('button', { name: /カレンダー/ });
  const dialog = page.getByRole('dialog', { name: reference ? 'カレンダー' : '来庁希望日（必須）のカレンダー', exact: true });
  return { picker, trigger, dialog };
}
async function popup(page, report) {
  const { side } = report;
  const reference = side === 'official';
  const { picker, trigger, dialog } = popupControls(page, reference);
  const select = dialog.getByRole('combobox');
  for (const year of ['2025', '2027']) {
    for (const day of ['11', '12', '13']) {
      const date = `${year}-11-${day}`;
      await page.goto(report.urls.popup);
      await typeDate(picker, seed);
      await trigger.press('Enter');
      await expect(dialog.getByRole('grid', { name: /2026年10月/ })).toBeVisible();
      // Read the native options actually offered by this popup, including their Japanese era labels.
      const options = await select.evaluate(el => [...el.options].map(({ value, label, disabled }) => ({ value, label, disabled })));
      report.yearOptions ??= options;
      assert.deepEqual(options, report.yearOptions);
      assert.deepEqual(options.map(option => option.value), ['2025', '2026', '2027']);
      await dialog.getByRole('button', { name: '次の月' }).click();
      await select.selectOption(year);
      const grid = dialog.getByRole('grid', { name: `${year}年11月`, exact: true });
      const label = `${year}年11月${day}日`;
      // Upstream hides disabled buttons with CSS, but leaves their labelled DOM
      // node in the exact gridcell; the SDK makes the gridcell itself actionable.
      const cell = reference ? grid.getByRole('gridcell').filter({ has: page.locator(`button[aria-label*="${label}"]`) }) : grid.getByRole('gridcell', { name: new RegExp(label) });
      await expect(cell).toBeVisible();
      const control = reference ? cell.locator('button') : cell;
      const disabled = await control.isDisabled();
      const dayVisible = await (reference ? control : cell.locator('span')).isVisible();
      const row = report.boundaries[date] = { disabled, dayVisible, before: await readDate(picker), popup: await screenshot(dialog, side, date) };
      assert.equal(disabled, !enabledDates.includes(date), date);
      assert.equal(dayVisible, !disabled, `${date}: only an available day's number is visible`);
      // A real pointer press, even on a disabled day: don't let Playwright skip the
      // attempt by waiting for enabledness. No event dispatch or widget methods.
      if (disabled) await cell.click({ force: true });
      else await control.click();
      if (disabled) await expect(dialog).toBeVisible();
      else await expect(dialog).toBeHidden();
      row.after = await readDate(picker);
      row.stillOpen = await dialog.isVisible();
      assert.equal(row.after, disabled ? seed : date, `${date}: segments after pointer selection`);
      if (!disabled) row.selected = await screenshot(picker, side, `${date}-selected`);
    }
  }
}
// Observe, but do not synthesize, the native submit event and its successful controls.
async function submit(form, buttonName, fieldName) {
  const observation = await form.evaluateHandle((el, name) => {
    const seen = { submitted: null };
    el.addEventListener('submit', () => { seen.submitted = new FormData(el).getAll(name); }, { once: true });
    return seen;
  }, fieldName);
  try {
    await form.getByRole('button', { name: buttonName, exact: true }).press('Enter');
    return await observation.evaluate(seen => seen.submitted);
  } finally { await observation.dispose(); }
}
async function partialDrafts(page, report) {
  const { side } = report;
  const reference = side === 'official';
  const { picker, trigger, dialog } = popupControls(page, reference);
  const grid = dialog.getByRole('grid');
  const form = reference ? page.locator('form') : page.getByRole('form', { name: '来庁希望日の指定', exact: true });
  await page.clock.setFixedTime(new Date(draftInstant));
  for (const { id, browsePrevious, draft, month, final } of draftCases) {
    await page.goto(report.urls.popup);
    if (reference) await expect(form).toHaveCount(0);
    // Start each reopen from a real, selected day in the local current month.
    await typeDate(picker, '2025-06-15');
    await trigger.press('Enter');
    await expect(grid.getByRole('gridcell', { selected: true })).toHaveCount(1);
    if (browsePrevious) await dialog.getByRole('button', { name: '前の月' }).press('Enter');
    const previousMonth = browsePrevious ? '2025年5月' : '2025年6月';
    await expect(grid).toHaveAccessibleName(previousMonth);
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await typeDate(picker, draft);
    const row = report.partialDrafts[id] = { previousMonth, before: await readDate(picker), fields: await screenshot(picker, side, `${id}-draft`) };
    await trigger.press('Enter');
    await expect(grid).toBeVisible();
    row.opened = await readDate(picker);
    row.shownMonth = await grid.getAttribute('aria-label');
    row.selectedDays = await grid.getByRole('gridcell', { selected: true }).count();
    row.popup = await screenshot(dialog, side, `${id}-opened`);
    assert.equal(row.opened, draft, `${side}/${id}: opening changed typed segments`);
    assert.equal(row.selectedDays, 0, `${side}/${id}: a draft must not select a day`);
    assert.equal(row.shownMonth, month, `${side}/${id}: month shown for ${draft}`);
    // No locator.press() on a day: use the actual focus placed by the popup.
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    row.focusReturned = await trigger.evaluate(el => el === document.activeElement);
    row.final = await readDate(picker);
    assert.equal(row.final, final, `${side}/${id}: keyboard selection`);
    if (reference) row.submission = 'Not applicable: the pinned playground has no form.';
    else {
      row.submission = await submit(form, '希望日を確認', 'visit');
      assert.deepEqual(row.submission, [final]);
      await expect(form.getByText(`来庁希望日：${final}`, { exact: true })).toBeVisible();
    }
    row.completed = await screenshot(reference ? picker : form, side, `${id}-completed`);
  }
}
async function inputOnly(page, report, layout) {
  const { side } = report;
  const reference = side === 'official';
  await page.goto(report.urls[layout]);
  const form = reference ? page.locator('form') : page.getByRole('form', { name: 'カレンダーなしの日付入力', exact: true });
  if (reference) await expect(form).toHaveCount(0);
  else await form.getByRole('combobox', { name: '入力欄の形式', exact: true }).selectOption(layout);
  const picker = reference ? page.locator('dads-date-picker') : form.getByRole('group', { name: '対象日', exact: true });
  await expect(picker).toBeVisible();
  await expect(picker.locator('button, [aria-haspopup="dialog"], [role="dialog"]')).toHaveCount(0);
  await typeDate(picker, leap);
  const [year, month] = segments(picker);
  await year.press('End');
  await year.press('ArrowRight');
  const focus = layout === 'consolidated' ? month : year;
  await expect(focus).toBeFocused();
  const row = report.inputOnly[layout] = { date: await readDate(picker), focusedAfterRight: await focus.inputValue(), triggerCount: await picker.getByRole('button').count() };
  if (reference) row.submission = 'Not applicable: the pinned playground has no form.';
  else {
    row.submission = await submit(form, '対象日を確認', 'manual');
    assert.deepEqual(row.submission, [leap]);
    const output = form.getByRole('status', { name: '送信した対象日', exact: true });
    await expect(output).toHaveText(leap);
    row.output = await output.innerText();
  }
  row.screenshot = await screenshot(reference ? picker : form, side, layout);
}

await rm(dir, { recursive: true, force: true });
await mkdir(dir, { recursive: true });
const browser = await chromium.launch({ args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });
let server;
async function run(side, origin) {
  const context = await browser.newContext({ viewport, locale: 'ja-JP', timezoneId, reducedMotion: 'reduce', deviceScaleFactor: 1, serviceWorkers: 'block' });
  const urls = Object.fromEntries(['popup', ...layouts].map(key => [key, origin + (side === 'adapter' ? '/?component=date-picker' : playground(key === 'popup' ? 'consolidated-with-calendar' : key))]));
  const report = { side, source, urls, instant, draftInstant, timezoneId, viewport, chromium: browser.version(), boundaries: {}, inputOnly: {}, partialDrafts: {}, errors: [] };
  try {
    await context.route('**/*', async route => {
      const { origin: requested, pathname } = new URL(route.request().url());
      if (requested !== origin) return route.abort('blockedbyclient');
      if (side === 'adapter') return route.continue();
      const type = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' }[extname(pathname)];
      if (type && pathname.startsWith('/src/')) {
        try { return await route.fulfill({ body: blob(pathname), contentType: `${type}; charset=utf-8` }); }
        catch (error) { report.errors.push(String(error)); }
      }
      return route.fulfill({ status: 404, body: '' });
    });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on('pageerror', error => report.errors.push(error.message));
    page.on('response', res => { if (res.status() >= 400) report.errors.push(`${res.status()} ${res.url()}`); });
    page.on('requestfailed', req => { if (new URL(req.url()).origin === origin) report.errors.push(`Failed: ${req.url()}`); });
    await page.clock.setFixedTime(new Date(instant));
    await popup(page, report);
    for (const layout of layouts) await inputOnly(page, report, layout);
    await partialDrafts(page, report);
    assert.deepEqual(report.errors, [], `${side}: browser errors`);
    console.log(`${side}: ${Object.keys(report.boundaries).length} boundary days, both input-only layouts and ${draftCases.length} partial-draft reopens passed.`);
    return {
      yearOptions: report.yearOptions,
      partialDrafts: Object.fromEntries(Object.entries(report.partialDrafts).map(([key, { before, opened, shownMonth, selectedDays, final, focusReturned }]) => [key, { before, opened, shownMonth, selectedDays, final, focusReturned }])),
      boundaries: Object.fromEntries(Object.entries(report.boundaries).map(([key, { disabled, dayVisible, before, after, stillOpen }]) => [key, { disabled, dayVisible, before, after, stillOpen }])),
      inputOnly: Object.fromEntries(Object.entries(report.inputOnly).map(([key, { date, focusedAfterRight, triggerCount }]) => [key, { date, focusedAfterRight, triggerCount }])),
    };
  } catch (error) {
    report.failure = String(error);
    throw error;
  } finally {
    await writeFile(`${dir}/${side}.json`, JSON.stringify(report, null, 2) + '\n');
    await context.close();
  }
}
try {
  const reference = await run('official', official);
  if (!officialOnly) {
    const vite = { root: process.cwd(), configLoader: 'runner', cacheDir: resolve(dir, 'vite'), build: { outDir: resolve(dir, 'site'), copyPublicDir: false }, logLevel: 'warn' };
    await build(vite);
    server = await preview({ ...vite, preview: { host: '127.0.0.1', port: 0, open: false } });
    const adapter = await run('adapter', `http://127.0.0.1:${server.httpServer.address().port}`);
    assert.deepEqual(adapter, reference, 'official vs catalogue DatePicker');
    console.log('All official and catalogue DatePicker observations match.');
  }
  console.log(`Evidence: ${dir}`);
} finally { try { await browser.close(); } finally { await server?.close(); } }
