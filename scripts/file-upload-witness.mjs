// From the repository root: node scripts/file-upload-witness.mjs [--official-only]
// DADS_HTML_DIR must contain the pinned Git objects. The adapter uses a production build.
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
const playground = '/src/components/file-upload/playground.html';
const dir = '.artifacts/file-upload-witness';
const viewport = { width: 1200, height: 900 };
const mib = 1024 ** 2;
const file = (name, size = 1, type = 'application/pdf') => ({ name, size, type });
const messages = {
  count: /(?:ファイル数|個数|件数|5(?:件|個|ファイル)).*(?:超|上限|以下|まで)/,
  total: /(?:合計|総(?:容量|サイズ)).*(?:超|上限|以下|まで)/,
  format: /形式|拡張子/,
  size: /上限|超過|超え|以下/,
};
const json = (name, data) => writeFile(`${dir}/${name}.json`, JSON.stringify(data, null, 2) + '\n');
function blob(path) {
  return execFileSync('git', ['-C', checkout, 'show', `${source.revision}:${path.slice(1)}`]);
}

// Construct genuine browser FileList payloads; dispatch only public drag events,
// never assign input.files or call a component method to simulate a drop.
async function transfer(page, files) {
  return page.evaluateHandle(specs => {
    const data = new DataTransfer();
    for (const { name, size, type } of specs) data.items.add(new File([new Uint8Array(size)], name, { type }));
    return data;
  }, files);
}
async function localDrop(page, files) {
  const dataTransfer = await transfer(page, files);
  try {
    const zone = page.locator('.dads-file-upload__drop-area');
    for (const event of ['dragenter', 'dragover', 'drop']) await zone.dispatchEvent(event, { dataTransfer });
  } finally { await dataTransfer.dispose(); }
}

async function exercise(page, side, url, evidence) {
  const states = {};
  const list = page.locator('.dads-file-upload__file-list');
  const rows = list.locator('.dads-file-upload__file-item');
  const overlay = page.locator('.dads-file-upload__viewport-overlay');
  const checkbox = page.getByRole('checkbox', { name: 'ドラッグ＆ドロップの範囲をこのブラウザウィンドウ全体に広げる', exact: true });
  let initialLines;
  async function reset() {
    await page.goto(url);
    await expect(checkbox).toBeVisible();
    await expect(checkbox).not.toBeChecked();
    await expect(rows).toHaveCount(0);
    initialLines = (await page.locator('body').innerText()).split('\n');
  }
  async function capture(label) {
    const path = `${side}-${label}.png`;
    await page.screenshot({ path: `${dir}/${path}`, animations: 'disabled' });
    return path;
  }
  // Compare normalized visible feedback, not exact Japanese copy or generated IDs.
  // Keep the raw text, accessible buttons and screenshots alongside each assertion.
  async function state(label, files, { count = false, total = false, format, size, accepted = false } = {}) {
    await expect(rows, label).toHaveCount(files.length);
    const text = (await page.locator('body').innerText()).split('\n').filter(line => !initialLines.includes(line));
    const items = [];
    const actual = { count: text.some(line => messages.count.test(line)), total: text.some(line => messages.total.test(line)), items: [] };
    for (const { name } of files) {
      const row = rows.filter({ hasText: name });
      const info = row.locator('.dads-file-upload__file-info');
      await expect(info, label).toBeVisible();
      const detail = await info.innerText();
      assert.ok(detail.includes(name), `${label}: missing filename in row: ${detail}`);
      const remover = row.getByRole('button', { name: new RegExp(`(?=.*${RegExp.escape(name)})(?=.*解除)`) });
      await expect(remover, label).toBeVisible();
      items.push({ name, detail, remover: await remover.ariaSnapshot() });
      actual.items.push({ name, format: messages.format.test(detail), size: messages.size.test(detail) });
    }
    evidence[label] = { text, items, screenshot: await capture(label) };
    assert.deepEqual(actual, { count, total, items: files.map(({ name }) => ({ name, format: name === format, size: name === size })) }, label);
    if (accepted) {
      actual.native = await page.locator('input[type=file][name]:enabled').evaluateAll(inputs => inputs.flatMap(input =>
        [...input.files].map(({ name, size, type }) => ({ name, size, type }))));
      evidence[label].native = actual.native;
      assert.deepEqual(actual.native, files, `${label}: native file values`);
    }
    states[label] = actual;
  }
  async function remove(name) {
    await rows.filter({ hasText: name }).getByRole('button', { name: new RegExp(`(?=.*${RegExp.escape(name)})(?=.*解除)`) }).press('Enter');
  }

  await reset();
  const five = [file('one.pdf'), file('two.doc', 2, 'application/msword'), file('three.png', 3, 'image/png'), file('four.pdf'), file('five.pdf')];
  const choose = page.getByRole('button', { name: /ファイルを選択/ });
  // The official trigger is a button; a labelled native picker is also valid.
  const trigger = await choose.count() ? choose : page.getByLabel(/添付資料/).and(page.locator('input[type=file]'));
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), trigger.press('Enter')]);
  assert.ok(chooser.isMultiple());
  await chooser.setFiles(five.map(({ name, type, size }) => ({ name, mimeType: type, buffer: Buffer.alloc(size) })));
  await state('five-chooser', five, { accepted: true });
  const sixth = file('six.pdf');
  await localDrop(page, [sixth]);
  await state('six', [...five, sixth], { count: true });
  await remove(sixth.name);
  await state('count-restored', five, { accepted: true });

  await reset();
  const ten = [file('first.pdf', 5 * mib), file('second.pdf', 5 * mib)];
  await localDrop(page, ten);
  await state('ten-mib', ten, { accepted: true });
  const extra = file('extra.pdf');
  await localDrop(page, [extra]);
  await state('ten-mib-plus-byte', [...ten, extra], { total: true });
  await remove(extra.name);
  await state('total-restored', ten, { accepted: true });

  await reset();
  const keep = file('keep.pdf', 23), wrong = file('wrong.txt', 13, 'text/plain'), big = file('big.pdf', 5 * mib + 1);
  await localDrop(page, [keep, wrong, big]);
  await state('mixed', [keep, wrong, big], { format: wrong.name, size: big.name });
  await remove(wrong.name);
  await state('mixed-one-removed', [keep, big], { size: big.name });
  await remove(big.name);
  await state('mixed-restored', [keep], { accepted: true });
  if (side === 'adapter') {
    const form = page.locator('form').filter({ has: checkbox });
    const submit = form.locator('button[type=submit],input[type=submit]').and(form.getByRole('button', { name: /\S/ }));
    const observation = await form.evaluateHandle(el => {
      const submission = { values: null };
      el.addEventListener('submit', () => {
        submission.values = [...new FormData(el).values()].filter(value => value instanceof File && value.name)
          .map(({ name, size, type }) => ({ name, size, type }));
      }, { once: true });
      return submission;
    });
    await submit.press('Enter');
    await expect(form.getByText('確認結果：keep.pdf', { exact: true })).toBeVisible();
    const values = await observation.evaluate(submission => submission.values);
    await observation.dispose();
    evidence['mixed-restored'].submitted = values;
    assert.deepEqual(values, [keep], 'submitted native form values');
  }

  await reset();
  const outside = file('outside.pdf', 7);
  async function viewportDrop(label, enabled) {
    const dataTransfer = await transfer(page, [outside]);
    try {
      // Hit-test a point *outside* the local target again for every event: if
      // the overlay covers it, the real overlay (or its child) receives drop.
      const point = await page.locator('.dads-file-upload__drop-area').evaluate(area => {
        const rect = area.getBoundingClientRect();
        return [[8, 8], [innerWidth / 2, innerHeight - 32]].find(([x, y]) =>
          document.elementFromPoint(x, y) && (x < rect.left || x >= rect.right || y < rect.top || y >= rect.bottom));
      });
      assert.ok(point, 'no viewport point outside the local drop area');
      async function dispatch(type) {
        await page.evaluate(({ point: [x, y], type, dataTransfer }) => {
          const hit = document.elementFromPoint(x, y);
          if (!hit) throw Error('no hit target at outside point');
          hit.dispatchEvent(new DragEvent(type, { clientX: x, clientY: y, bubbles: true, cancelable: true, dataTransfer }));
        }, { point, type, dataTransfer });
      }
      await dispatch('dragenter'); await dispatch('dragover');
      if (enabled) {
        await expect(overlay).toBeVisible();
        const box = await overlay.boundingBox();
        assert.ok(box && box.x <= point[0] && point[0] < box.x + box.width && box.y <= point[1] && point[1] < box.y + box.height, 'overlay misses outside point');
      } else await expect(overlay).toBeHidden();
      evidence[`${label}-drag`] = { point, overlay: await overlay.isVisible(), screenshot: await capture(`${label}-drag`) };
      assert.equal(evidence[`${label}-drag`].overlay, enabled);
      await dispatch('drop');
      await expect(overlay).toBeHidden();
    } finally { await dataTransfer.dispose(); }
  }
  await viewportDrop('local-only', false);
  await state('outside-ignored', [], { accepted: true });
  await checkbox.press('Space');
  await expect(checkbox).toBeChecked();
  await viewportDrop('window', true);
  await state('outside-accepted', [outside], { accepted: true });
  await checkbox.press('Space');
  await expect(checkbox).not.toBeChecked();
  await viewportDrop('local-again', false);
  await state('outside-ignored-again', [outside], { accepted: true });
  return states;
}

await rm(dir, { recursive: true, force: true });
await mkdir(dir, { recursive: true });
blob(playground); // Fail before launching Chromium if the pin isn't available.
const browser = await chromium.launch({ args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });
let server;
try {
  async function run(side, url) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1, locale: 'ja-JP', reducedMotion: 'reduce', serviceWorkers: 'block' });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors = [], evidence = {};
    const origin = new URL(url).origin;
    page.on('pageerror', err => errors.push(err.message));
    page.on('response', res => { if (res.status() >= 400) errors.push(`${res.status()} ${res.url()}`); });
    page.on('requestfailed', req => { if (new URL(req.url()).origin === origin) errors.push(`Failed: ${req.url()}`); });
    await context.route('**/*', async route => {
      const { origin: requested, pathname } = new URL(route.request().url());
      if (requested !== origin) return route.abort('blockedbyclient');
      if (side === 'adapter') return route.continue();
      const type = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' }[extname(pathname)];
      if (type && pathname.startsWith('/src/')) {
        try { return await route.fulfill({ body: blob(pathname), contentType: `${type}; charset=utf-8` }); }
        catch (err) { errors.push(String(err)); }
      }
      return route.fulfill({ status: 404, body: '' });
    });
    const report = { side, url, source, chromium: browser.version(), viewport, evidence, errors };
    try {
      const states = await exercise(page, side, url, evidence);
      assert.deepEqual(errors, [], `${side}: browser errors`);
      report.states = states;
      console.log(`${side}: ${Object.keys(states).length} states passed`);
      return states;
    } catch (error) {
      report.failure = String(error);
      throw error;
    } finally {
      await json(side, report);
      await context.close();
    }
  }
  const reference = await run('official', official + playground);
  if (!officialOnly) {
    const vite = { root: process.cwd(), configLoader: 'runner', cacheDir: resolve(dir, 'vite'), build: { outDir: resolve(dir, 'site'), copyPublicDir: false }, logLevel: 'warn' };
    await build(vite);
    server = await preview({ ...vite, preview: { host: '127.0.0.1', port: 0, open: false } });
    const adapter = await run('adapter', `http://127.0.0.1:${server.httpServer.address().port}/?component=file-upload`);
    assert.deepEqual(adapter, reference, 'official vs installable behavior');
    console.log('All official and catalogue states match.');
  }
  console.log(`Evidence: ${dir}`);
} finally { try { await browser.close(); } finally { await server?.close(); } }
