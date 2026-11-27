import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { cp, mkdir, mkdtemp, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, expect } from '@playwright/test';
import axe from 'axe-core';
import { buildRegistry } from './build-registry.mjs';
import { registryServer } from './serve-registry.mjs';
import { catalog, root } from './inventory.mjs';
import { witnessLanguageKeys } from './witness-language-keys.mjs';
import { witnessMenuEntry } from './witness-menu-entry.mjs';
import { witnessCarouselKeys } from './witness-carousel-keys.mjs';
import { applicationTabKeys, pageTabKeys, serviceTabKeys } from './witness-tab-modes.mjs';

const single = process.argv.includes('--button-only');
const work = await mkdtemp(join(tmpdir(), 'dads-shadcn-'));
const dir = join(work, 'application');
const registryDir = join(work, 'registry');
const artifact = resolve('.artifacts', single ? 'foundation' : 'consumer');
const log = [];
const evidence = { mode: single ? 'button' : 'all', checks: [] };
const own = JSON.parse(await readFile(new URL('package.json', root), 'utf8'));
const read = path => readFile(path, 'utf8');
const json = (path, data) => writeFile(path, JSON.stringify(data, null, 2) + '\n');
const server = registryServer(registryDir);
let vite;
let browser;
let passed = false;

async function run(command, args) {
  const child = spawn(command, args, { cwd: dir, env: { ...process.env, CI: 'true' }, stdio: ['ignore', 'pipe', 'pipe'] });
  for (const stream of [child.stdout, child.stderr]) stream.on('data', chunk => log.push(chunk.toString()));
  const [code] = await once(child, 'exit');
  if (code !== 0) throw Error(`${command} ${args.join(' ')} exited ${code}\n${log.slice(-12).join('')}`);
}

try {
  await mkdir(artifact, { recursive: true });
  await mkdir(registryDir);
  await cp(new URL('tests/fixtures/consumer/', root), dir, { recursive: true });
  await rename(join(dir, 'src/main.tsx.template'), join(dir, 'src/main.tsx'));
  const { index, items } = await buildRegistry(single ? { only: 'button' } : {});
  await Promise.all(items.map(item => json(join(registryDir, `${item.name}.json`), item)));
  await json(join(registryDir, 'registry.json'), index);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}/r`;
  const buttonPayload = await (await fetch(`${base}/button.json`)).text();
  const installed = join(dir, 'src/components/ui/dads');
  await json(join(dir, 'components.json'), { $schema: 'https://ui.shadcn.com/schema.json', style: 'new-york', tsx: true, rsc: false, tailwind: { config: '', css: 'src/style.css', baseColor: 'neutral', cssVariables: true }, aliases: { components: '@/components', ui: '@/components/ui', hooks: '@/hooks', utils: '@/lib/utils', lib: '@/lib' }, registries: { '@dads': `${base}/{name}.json` } });
  const baseDeps = { react: own.dependencies.react, 'react-dom': own.dependencies['react-dom'] };
  const devDependencies = Object.fromEntries(['vite', '@tailwindcss/vite', 'tailwindcss', '@types/react', '@types/react-dom', 'tsrs'].map(name => [name, own.devDependencies[name]]));
  await json(join(dir, 'package.json'), { name: 'dads-clean-consumer', private: true, type: 'module', packageManager: own.packageManager, dependencies: baseDeps, devDependencies });
  await run('ni', []);
  const shadcn = fileURLToPath(new URL('node_modules/.bin/shadcn', root));
  await run(shadcn, ['add', '@dads/button', '--yes']);
  assert.match(await read(join(installed, 'button.tsx')), /function Button\(/);
  assert.match(await read(join(installed, 'dads-theme.css')), /--color-key-900/);
  assert.match(await read(join(installed, 'dads-snippets-MIT.txt')), /2025 デジタル庁/);
  assert.deepEqual((await readdir(installed)).filter(name => name.endsWith('.tsx')), ['button.tsx']);
  assert.deepEqual((await readdir(installed)).filter(name => name.endsWith('.css')), ['dads-theme.css']);
  const consumerDependencies = async () => JSON.parse(await read(join(dir, 'package.json'))).dependencies;
  const buttonDeps = { ...baseDeps, cn: own.dependencies.cn };
  assert.deepEqual(await consumerDependencies(), buttonDeps);
  evidence.checks.push('A single button installed Tailwind TSX, the shared theme and notices; cn was the only new runtime dependency.');
  if (!single) {
    await run(shadcn, ['add', ...catalog.components.filter(c => c.id !== 'button').map(c => `@dads/${c.id}`), '@dads/agent-bridge', '--overwrite', '--yes']);
    for (const item of items) for (const file of item.files) assert.ok((await read(join(installed, file.target.replace('@ui/dads/', '')))).length > 0, file.target);
    assert.deepEqual(await consumerDependencies(), { ...buttonDeps, '@ui-sdk/core': own.dependencies['@ui-sdk/core'], '@ui-sdk/react': own.dependencies['@ui-sdk/react'] });
    evidence.checks.push(`${items.length} registry items installed through the CLI; every source/asset present; only the two pinned SDK packages added to direct dependencies.`);
    await rename(join(dir, 'src/service-guide.sdk.tsx.template'), join(dir, 'src/service-guide.tsx'));
  }
  const bin = name => join(dir, 'node_modules/.bin', name);
  await run(bin('tsrs'), ['--fast', '--noEmit']);
  await run(bin('vite'), ['build']);
  const port = process.env.DADS_CONSUMER_PORT ?? 4339;
  vite = spawn(bin('vite'), ['preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] });
  const ready = new Promise((ok, fail) => { const timer = setTimeout(() => fail(Error('Consumer Vite did not start')), 15000); vite.stdout.on('data', chunk => { log.push(chunk.toString()); if (chunk.toString().includes(`:${port}/`)) { clearTimeout(timer); ok(); } }); vite.stderr.on('data', chunk => log.push(chunk.toString())); vite.once('exit', code => { clearTimeout(timer); fail(Error(`Consumer Vite exited ${code}`)); }); });
  await ready;
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? chromium.executablePath() });
  const page = await browser.newPage({ timezoneId: 'Asia/Tokyo' });
  await page.clock.setFixedTime(new Date('2026-11-11T17:30:00Z'));
  const url = `http://127.0.0.1:${port}`;
  const button = page.getByRole('button', { name: '下書きを保存', exact: true });
  async function witness(stage, color, radius, space, minWidth) {
    await page.goto(url);
    await expect(button).toHaveCSS('background-color', color);
    await expect(button).toHaveCSS('border-radius', radius);
    await expect(button).toHaveCSS('padding-left', space);
    await expect(button).toHaveCSS('min-width', minWidth);
    if (!single) {
      await page.getByRole('tab', { name: '下書き' }).press('ArrowRight');
      await expect(page.getByRole('tab', { name: '受付時間' })).toBeFocused();
      await expect(page.getByRole('tabpanel', { name: '受付時間' })).toBeVisible();
    }
    await button.focus(); await button.press('Space');
    await expect(page.getByRole('status', { name: '保存状態' })).toHaveText('保存しました');
    await expect(button).toBeFocused();
    await page.addScriptTag({ content: axe.source });
    const violations = await page.evaluate(async () => (await window.axe.run(document)).violations.map(v => v.id));
    assert.deepEqual(violations, [], stage);
    await page.screenshot({ path: join(artifact, `${stage}.png`) });
    await page.goto(`${url}/?override`);
    const overridden = stage === 'local' ? '48px' : '32px';
    await expect(button).toHaveCSS('padding-inline-start', overridden);
    await expect(button).toHaveCSS('padding-inline-end', overridden);
    assert.equal(await button.evaluate(element => element.classList.contains('px-4')), false);
    evidence.checks.push(`${stage}: caller px-8 replaced px-4 in the installed button's class list and rendered ${overridden} inline padding.`);
    evidence.checks.push(`${stage}: ${color}, radius ${radius}, inline padding ${space}, minimum width ${minWidth}, Space saves the draft; no axe violations.${single ? '' : ' Installed SDK tabs change visible panel with ArrowRight.'}`);
  }
  async function carouselWitness(stage) {
    const viewport = page.viewportSize();
    await page.setViewportSize({ width: 1400, height: 900 });
    await page.goto(`${url}/?carousel`);
    const { count, steps } = await witnessCarouselKeys(page, page.getByRole('region', { name: '施設からのお知らせ' }));
    assert.equal(count, 4);
    evidence.checks.push(`${stage}: installed Carousel kept focus, selected marker and visible image in sync for all four arrows, wrapping at both ends (${steps.map(s => s.slide).join(' → ')}).`);
    if (viewport) await page.setViewportSize(viewport);
  }
  async function tabAndProgressWitness(stage) {
    const tabRoot = page.locator('.dads-tab');
    await page.goto(url);
    await applicationTabKeys(page, tabRoot);
    await page.goto(`${url}/?tabmode=service`);
    const service = await serviceTabKeys(page, tabRoot);
    await page.goto(`${url}/?tabmode=links`);
    const navigation = await pageTabKeys(page, tabRoot, true);
    evidence.checks.push(`${stage}: all three installed tab modes worked: sequential service links focused the H${service.headingLevel} panel heading after Enter, application arrows selected the labelled panel, and Enter on ${navigation.nativeHref} navigated to a document with the new current link; browser Back restored the starting page.`);
    await page.goto(`${url}/?progress`);
    const bar = page.getByRole('progressbar', { name: '受信した割合' });
    await expect(bar).toHaveAttribute('data-indeterminate', '');
    await page.getByRole('button', { name: '99.6% に更新' }).press('Enter');
    await expect(bar).toHaveAttribute('aria-valuenow', '99.6');
    await expect(bar).toHaveAttribute('aria-valuetext', '99.6%');
    await expect(bar).toHaveAttribute('data-progressing', '');
    await expect(bar.locator('.dads-progress-indicator__percentage')).toContainText('100%');
    const stroke = bar.locator('.dads-progress-indicator__bar');
    await expect(stroke).toHaveAttribute('pathLength', '100');
    await expect(stroke).toHaveCSS('stroke-dashoffset', 'calc(0.4px)');
    const offset = await stroke.evaluate(el => getComputedStyle(el).strokeDashoffset);
    await page.getByRole('button', { name: '100% に更新' }).press('Enter');
    await expect(bar).toHaveAttribute('data-complete', '');
    await page.getByRole('button', { name: '未確定に戻す' }).press('Enter');
    await expect(bar).toHaveAttribute('data-indeterminate', '');
    assert.equal(await bar.getAttribute('aria-valuenow'), null);
    evidence.checks.push(`${stage}: installed progress exposed 99.6 (progressing, stroke offset ${offset}) while displaying 100%; a real 100 marked completion and indeterminate removed aria-valuenow.`);
  }
  async function menuWitness(stage) {
    await page.goto(`${url}/?menu`);
    const output = page.getByRole('status', { name: '受付窓口の表示' });
    const steps = await witnessMenuEntry(page, () => expect(output).toHaveText('本日受付中'), () => expect(output).toHaveText('すべての窓口'));
    evidence.checks.push(`${stage}: installed MenuListBox pointer-to-keyboard sequence ${steps.join(' → ')}; both commands changed the displayed result.`);
  }
  async function languageWitness(stage) {
    await page.goto(`${url}/?language=ja`);
    const steps = await witnessLanguageKeys(page);
    evidence.checks.push(`${stage}: installed LanguageSelector matched all ${steps.length} keyboard observations, including unconsumed closed arrows, link focus while open, and Escape restoration.`);
  }
  async function calendarWitness(stage) {
    await page.goto(`${url}/?calendar`);
    const calendar = page.getByRole('group', { name: '申請予定日' });
    const output = page.getByRole('status', { name: '選択した申請予定日' });
    await calendar.getByRole('button', { name: '前の月' }).press('Enter');
    await expect(calendar.getByRole('grid', { name: /2026年10月/ })).toBeVisible();
    await calendar.getByRole('button', { name: '今日', exact: true }).press('Enter');
    await expect(output).toHaveText('2026-11-12');
    await expect(calendar.getByRole('gridcell', { selected: true })).toHaveText('12');
    await page.keyboard.press('Shift+Tab');
    await expect(calendar.getByRole('button', { name: '削除', exact: true })).toBeFocused();
    await page.keyboard.press('Space');
    await expect(output).toHaveText('未選択');
    await expect(calendar.getByRole('gridcell', { selected: true })).toHaveCount(0);
    evidence.checks.push(`${stage}: installed standalone Calendar selected the local day 2026-11-12 from October and cleared it via keyboard.`);
  }
  async function dateInputWitness(stage) {
    await page.goto(`${url}/?date=popup`);
    const group = page.getByRole('group', { name: '対象日' });
    const trigger = group.getByRole('button');
    await trigger.press('Enter');
    const popup = page.getByRole('dialog', { name: '対象日のカレンダー' });
    const years = popup.getByRole('combobox');
    await expect(years.getByRole('option')).toHaveCount(3);
    await years.selectOption('2027');
    await expect(popup.getByRole('gridcell', { name: /2027年11月12日/ })).toBeDisabled();
    await popup.getByRole('gridcell', { name: /2027年11月11日/ }).press('Enter');
    await expect(trigger).toBeFocused();
    const submit = page.getByRole('button', { name: '対象日を確認' });
    const result = page.getByRole('status', { name: '送信した対象日' });
    await submit.press('Enter');
    await expect(result).toHaveText('2027-11-11');
    const year = group.getByRole('textbox', { name: '年', exact: true });
    const month = group.getByRole('textbox', { name: '月', exact: true });
    const day = group.getByRole('textbox', { name: '日', exact: true });
    for (const [input, displayed, selected] of [['2026-03', '2026年3月', '2026-03-15'], ['2030-12', '2027年11月', '2027-11-11']]) {
      await day.fill(''); await year.fill(input.slice(0, 4)); await month.fill(input.slice(5));
      await trigger.press('Enter');
      const grid = popup.getByRole('grid', { name: displayed, exact: true });
      await expect(grid).toBeVisible();
      await expect(grid.getByRole('gridcell', { selected: true })).toHaveCount(0);
      assert.deepEqual(await group.evaluate(el => new FormData(el.closest('form')).getAll('visit')), ['']);
      await grid.locator(`[data-value="${selected}"]`).press('Enter');
      await expect(trigger).toBeFocused();
      await submit.press('Enter'); await expect(result).toHaveText(selected);
    }
    for (const layout of ['consolidated', 'separated']) {
      await page.goto(`${url}/?date=${layout}`);
      await expect(group.getByRole('textbox')).toHaveCount(3);
      await expect(trigger).toHaveCount(0);
      for (const [name, value] of [['年', '2000'], ['月', '02'], ['日', '29']]) await group.getByRole('textbox', { name, exact: true }).fill(value);
      await submit.press('Enter');
      await expect(result).toHaveText('2000-02-29');
    }
    evidence.checks.push(`${stage}: installed DatePicker offered three popup years and submitted its last enabled day (2027-11-11); partial drafts opened March 2026 or clamped to November 2027 without committing a day before selection; both trigger-free layouts submitted 2000-02-29.`);
  }
  async function uploadWitness(stage) {
    await page.goto(`${url}/?files`);
    const group = page.getByRole('group', { name: '添付資料' });
    const chooser = group.getByRole('button', { name: /ファイルを選択/ });
    const submit = page.getByRole('button', { name: '添付を確認' });
    const output = page.getByRole('status', { name: '送信する添付' });
    const checkbox = group.getByRole('checkbox');
    const mib = 1024 ** 2;
    await chooser.setInputFiles(['a', 'b', 'c', 'd', 'e'].map(name => ({ name: `${name}.pdf`, mimeType: 'application/pdf', buffer: Buffer.alloc(2 * mib) })));
    await expect(group.getByRole('alert')).toBeEmpty();
    await checkbox.press('Space');
    await expect(checkbox).toBeChecked();
    const dataTransfer = await page.evaluateHandle(() => { const data = new DataTransfer(); data.items.add(new File(['x'], 'extra.txt', { type: 'text/plain' })); return data; });
    await page.getByRole('heading', { level: 1 }).dispatchEvent('dragenter', { dataTransfer });
    await page.locator('.dads-file-upload__viewport-overlay').dispatchEvent('drop', { dataTransfer });
    await dataTransfer.dispose();
    await expect(group.getByRole('alert')).toContainText('5件まで');
    await expect(group.getByRole('alert')).toContainText('合計は10MB以下');
    const remove = group.getByRole('button', { name: 'extra.txtを解除' });
    await expect(remove).toHaveAccessibleDescription(/指定のファイル形式/);
    await submit.press('Enter');
    await expect(chooser).toBeFocused();
    await expect(output).toBeEmpty();
    await remove.press('Enter');
    await expect(group.getByRole('alert')).toBeEmpty();
    await submit.press('Enter');
    await expect(output).toHaveText('a.pdf、b.pdf、c.pdf、d.pdf、e.pdf');
    evidence.checks.push(`${stage}: installed FileUpload accepted the five-file/10 MiB boundary, marked an invalid sixth window-dropped file without losing its neighbors, and submitted the five native files after removal.`);
  }
  await witness('standard', 'rgb(0, 23, 193)', '8px', '16px', '96px');
  if (!single) { await menuWitness('standard'); await carouselWitness('standard'); await tabAndProgressWitness('standard'); await languageWitness('standard'); await calendarWitness('standard'); await dateInputWitness('standard'); await uploadWitness('standard'); }
  if (!single) {
    const style = join(dir, 'src/style.css');
    await writeFile(style, `${await read(style)}\n:root { --color-key-900: #006247; --color-key-1000: #004c38; --color-key-1200: #003426; --dads-radius-md: 1rem; --dads-space: .375rem; }\n`);
    const component = join(installed, 'button.tsx');
    const before = await read(component);
    assert.ok(before.includes('min-w-24'));
    const after = before.replace('min-w-24', 'min-w-28').replace(/(<button\b)/, '$1 data-local-design="service"').replace(/(data-size=\{size\}\s*)\/>/, '$1><span aria-hidden="true">✓ </span>{props.children}</button>');
    assert.notEqual(after, before);
    await writeFile(component, after);
    await run(bin('tsrs'), ['--fast', '--noEmit']);
    await run(bin('vite'), ['build']);
    await witness('local', 'rgb(0, 98, 71)', '16px', '24px', '168px');
    await expect(button).toHaveAttribute('data-local-design', 'service');
    await expect(button.locator('span[aria-hidden="true"]')).toHaveText('✓');
    await menuWitness('local');
    await carouselWitness('local');
    await tabAndProgressWitness('local');
    await languageWitness('local');
    await calendarWitness('local');
    await dateInputWitness('local');
    await uploadWitness('local');
    assert.equal(await (await fetch(`${base}/button.json`)).text(), buttonPayload);
    evidence.checks.push('The token, Tailwind utility and JSX changes stayed in the consumer; the button name and served registry item were unchanged.');
  }
  passed = true;
  await json(join(artifact, 'results.json'), evidence);
  console.log(evidence.checks.join('\n'));
} finally {
  await browser?.close();
  if (vite && vite.exitCode === null) { const exited = once(vite, 'exit'); vite.kill(); await exited; }
  if (server.listening) await new Promise(ok => server.close(ok));
  await writeFile(join(artifact, 'install-and-build.log'), log.join(''));
  if (passed) await rm(work, { recursive: true, force: true });
  else console.error(`Failed consumer retained at ${work}`);
}
