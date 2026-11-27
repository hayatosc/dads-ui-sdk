// From the repository root: DADS_HTML_DIR=/tmp/dads-upstreams/html node scripts/progress-witness.mjs
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { chromium, expect } from '@playwright/test';
import { build, preview } from 'vite';

const { upstreams: { html: source } } = JSON.parse(await readFile('core/sources.json', 'utf8'));
const checkout = process.env.DADS_HTML_DIR ?? '/tmp/dads-upstreams/html';
const officialOrigin = 'https://official.invalid';
const fixture = `${officialOrigin}/src/components/progress-indicator/`;
const dir = '.artifacts/progress-witness';
const cases = [0, 0.4, 99.6, 100, 123, -7, null, 99.6];

async function measure(progress) {
  await expect(progress).toBeVisible();
  return progress.evaluate(el => {
    const svg = el.querySelector('svg');
    const bar = el.querySelector('.dads-progress-indicator__bar');
    return {
      min: el.getAttribute('aria-valuemin'), max: el.getAttribute('aria-valuemax'), now: el.getAttribute('aria-valuenow'),
      valueText: el.getAttribute('aria-valuetext'), cssValue: getComputedStyle(el).getPropertyValue('--value'),
      percentage: el.querySelector('.dads-progress-indicator__percentage')?.innerText.trim() ?? '',
      width: svg.getBoundingClientRect().width, dashOffset: getComputedStyle(bar).strokeDashoffset,
      pathLength: bar.getAttribute('pathLength'), indeterminate: svg.hasAttribute('data-indeterminate'),
      sdkStates: ['progressing', 'complete', 'indeterminate'].filter(state => el.hasAttribute(`data-${state}`)),
    };
  });
}

await mkdir(dir, { recursive: true });
const vite = { root: process.cwd(), configLoader: 'runner', cacheDir: resolve(dir, 'vite'), build: { outDir: resolve(dir, 'site'), copyPublicDir: false }, logLevel: 'warn' };
await build(vite);
const server = await preview({ ...vite, preview: { host: '127.0.0.1', port: 0 } });
const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
const urls = { official: `${fixture}spinner-fill.html`, explicit: `${fixture}interactive-demo.html`, adapter: `${origin}/?component=progress-indicator` };
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? chromium.executablePath(), args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });
  const context = await browser.newContext({ locale: 'ja-JP', reducedMotion: 'reduce', serviceWorkers: 'block' });
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return route.continue();
    if (url.origin !== officialOrigin) return route.abort('blockedbyclient');
    const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' }[extname(url.pathname)];
    if (!mime || !url.pathname.startsWith('/src/')) return route.fulfill({ status: 404, body: '' });
    const body = execFileSync('git', ['-C', checkout, 'show', `${source.revision}:${url.pathname.slice(1)}`]);
    return route.fulfill({ body, contentType: `${mime}; charset=utf-8` });
  });
  const html = await context.newPage();
  const app = await context.newPage();
  const errors = [];
  for (const page of [html, app]) page.on('pageerror', error => errors.push(error.message));
  await html.goto(urls.official);
  await app.goto(urls.adapter);
  const spinner = html.locator('dads-progress-indicator[data-type="stacked"]');
  const passive = app.getByRole('progressbar', { name: '資料の準備中' });
  const input = app.getByRole('spinbutton', { name: '進捗率（%）' });
  const rows = [];
  for (const inputValue of cases) {
    const text = inputValue === null ? '' : String(inputValue);
    await spinner.evaluate((el, text) => text === '' ? el.removeAttribute('value') : el.setAttribute('value', text), text);
    await input.fill(text);
    const official = await measure(spinner);
    const adapter = await measure(passive);
    const value = inputValue === null ? null : Math.min(100, Math.max(0, inputValue));
    const { sdkStates, valueText, ...shared } = adapter;
    const { sdkStates: htmlStates, valueText: htmlText, ...reference } = official;
    assert.deepEqual(shared, reference, `HTML vs adapter at ${inputValue}`);
    assert.deepEqual([htmlStates, htmlText], [[], null]); // Only the SDK adds these.
    assert.deepEqual([shared.min, shared.max, shared.now], ['0', '100', value === null ? null : String(value)]);
    assert.deepEqual([shared.cssValue, shared.percentage, shared.indeterminate], [value === null ? '' : String(value), value === null ? '' : `(${Math.round(value)}%)`, value === null]);
    assert.deepEqual([shared.width, shared.pathLength], [48, '100']);
    if (value !== null) {
      const offset = /^calc\(([\d.]+)px\)$/.exec(shared.dashOffset);
      const distance = shared.dashOffset === '0%' ? 0 : Number(offset?.[1]);
      assert.ok(Math.abs(distance - (100 - value)) < 0.0001, `dash offset: ${shared.dashOffset}`);
    }
    assert.deepEqual(sdkStates, [value === null ? 'indeterminate' : value === 100 ? 'complete' : 'progressing']);
    assert.equal(valueText, value === null ? null : `${value}%`);
    rows.push({ input: inputValue, official, adapter });
  }

  // Exercise the pinned demo's explicit indicator through its public start/value/stop API.
  // Its own button generates only integers, so supply the same two readings as the app.
  await html.goto(urls.explicit);
  const fill = html.locator('#demo-fill-progress');
  const status = html.locator('#demo-fill-progress + [role="status"]');
  const appProgress = app.getByRole('progressbar', { name: '読み込み中', exact: true });
  const appStatus = app.getByRole('status');
  await context.clock.install({ time: new Date('2026-09-01T12:00:00Z') });
  await context.clock.pauseAt(new Date('2026-09-01T12:01:00Z'));
  await fill.evaluate(el => { el.value = null; el.start(); });
  await app.getByRole('button', { name: '読み込みを試す' }).press('Enter');
  const lifecycle = [];
  async function sample(phase, expectedOfficial, expectedAdapter) {
    await expect(status).toHaveText(expectedOfficial);
    await expect(appStatus).toHaveText(expectedAdapter);
    const row = { phase, official: await status.textContent(), adapter: await appStatus.textContent() };
    if (phase !== 'end') {
      row.linear = { official: await measure(fill), adapter: await measure(appProgress) };
      for (const key of ['min', 'max', 'now', 'cssValue', 'percentage', 'width', 'pathLength', 'dashOffset', 'indeterminate']) {
        assert.equal(row.linear.adapter[key], row.linear.official[key], `linear ${phase}: ${key}`);
      }
      assert.equal(row.linear.adapter.width, 240);
    }
    lifecycle.push(row);
  }
  await context.clock.runFor(200);
  await sample('start', '読み込みを開始しました', '読み込みを開始しました。');
  await fill.evaluate(el => { el.value = 99.6; });
  await context.clock.runFor(5000);
  // Unlike HTML's rounded ongoing text, keep the adapter's spoken percentage precise.
  await sample('ongoing', '100% 読み込みました。', '99.6% 読み込みました。');
  await expect(appProgress).toHaveAttribute('data-progressing');
  await fill.evaluate(el => { el.value = 100; });
  await context.clock.runFor(2200);
  await expect(fill).toBeVisible();
  await expect(appProgress).toHaveAttribute('data-complete');
  await sample('full but active', '', '');
  await context.clock.runFor(600);
  await expect(appProgress).toHaveCount(0);
  await fill.evaluate(el => el.stop());
  await expect(fill).toBeHidden();
  await context.clock.runFor(200);
  await sample('end', '読み込みが完了しました', '読み込みが完了しました。');
  assert.deepEqual(errors, []);
  const report = { source, urls, chromium: browser.version(), rows, lifecycle };
  await writeFile(`${dir}/report.json`, JSON.stringify(report, null, 2) + '\n');
  console.log(`Passed ${rows.length} readings and ${lifecycle.length} explicit lifecycle phases. See ${dir}/report.json`);
} finally {
  try { await browser?.close(); } finally { await server.close(); }
}
