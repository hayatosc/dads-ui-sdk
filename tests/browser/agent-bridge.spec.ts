import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const url = '/preview/react/agent-bridge';
const name = 'dads_public_tab';
const id = 'public-guide';
const sentinel = 'UNLISTED-MEMO-714';
const read = { id, action: 'read' };
const select = (value: string) => ({ id, action: 'select', value });
const selected = (value: string) => ({ ok: true, id, value });
const unavailable = { ok: false, error: 'unavailable' };

type Request = Record<string, unknown>;

async function localCall(page: Page, input: Request): Promise<unknown> {
  await page.getByLabel('要求（JSON）').fill(JSON.stringify(input));
  await page.getByRole('button', { name: '要求を実行' }).click();
  return JSON.parse(await page.getByLabel('公開された結果').innerText());
}

/** Use Chromium's document methods, never a polyfill or the local executor. */
async function native(page: Page, input?: Request): Promise<unknown> {
  return page.evaluate(
    async ({ name, input }) => {
      const context = 'modelContext' in document ? document.modelContext : undefined;
      if (
        !context ||
        typeof context !== 'object' ||
        !('getTools' in context) ||
        typeof context.getTools !== 'function' ||
        !('executeTool' in context) ||
        typeof context.executeTool !== 'function'
      )
        throw new Error('Native WebMCP is missing');
      const tools: unknown = await context.getTools();
      if (!Array.isArray(tools)) throw new Error('Expected native tool list');
      const entries: readonly unknown[] = tools;
      const tool = entries.find(
        (item) => !!item && typeof item === 'object' && 'name' in item && item.name === name,
      );
      if (!input) return !!tool;
      if (!tool) throw new Error('Tool was not registered');
      const result: unknown = await context.executeTool(tool, input);
      if (typeof result !== 'string') throw new Error('Expected native WebMCP response');
      const parsed: unknown = JSON.parse(result);
      return parsed;
    },
    { name, input },
  );
}

for (const path of ['app', 'native'] as const) {
  test(`${path}: only the opted-in public tab and finite action are accessible`, async ({
    page,
  }) => {
    await page.goto(url);
    const start = page.getByRole('button', { name: 'アプリ内連携を開始' });
    await expect(start).toBeVisible();
    expect(await native(page)).toBe(false);
    await page.getByLabel('非公開のメモ').fill(sentinel);
    await start.click();
    expect(await native(page)).toBe(false);
    const invoke = path === 'app' ? localCall : native;
    if (path === 'native') {
      await page.getByRole('button', { name: 'ブラウザーにも公開' }).click();
      await expect(page.getByText('ブラウザーへの公開：登録済み')).toBeVisible();
      expect(await native(page)).toBe(true);
    }
    const overview = page.getByRole('tab', { name: '概要' });
    const hours = page.getByRole('tab', { name: '受付時間' });
    await expect(overview).toHaveAttribute('aria-selected', 'true');
    await expect(overview).toHaveCSS('font-weight', '700');
    expect(await invoke(page, read)).toEqual(selected('overview'));
    expect(await invoke(page, select('hours'))).toEqual(selected('hours'));
    expect(await invoke(page, select('hours'))).toEqual(selected('hours'));
    await expect(hours).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel', { name: '受付時間' })).toContainText('午前９時');
    expect(await invoke(page, read)).toEqual(selected('hours'));
    const disableHours = page.getByLabel('受付時間のタブを無効にする');
    await disableHours.check();
    await expect(hours).toBeDisabled();
    await expect(hours).toHaveAttribute('aria-selected', 'true');
    expect(await invoke(page, select('hours'))).toEqual(unavailable);
    await disableHours.uncheck();
    await hours.focus();
    await page.keyboard.press('ArrowLeft');
    await expect(overview).toBeFocused();
    expect(await invoke(page, read)).toEqual(selected('overview'));

    for (const input of [
      { id: 'private-memo', action: 'read' },
      { ...select('hours'), id: 'private-memo' },
      { ...read, action: 'press' },
      select('private'),
      { ...select('hours'), expect: sentinel },
      { ...read, value: 'hours' },
      { id, action: 'select' },
    ]) {
      expect(await invoke(page, input)).toEqual({ ok: false, error: 'denied' });
      await expect(overview).toHaveAttribute('aria-selected', 'true');
    }
    await disableHours.check();
    await expect(hours).toBeDisabled();
    expect(await invoke(page, select('hours'))).toEqual(unavailable);
    await expect(overview).toHaveAttribute('aria-selected', 'true');
    await page.getByLabel('案内を表示').uncheck();
    await expect(overview).toHaveCount(0);
    expect(await invoke(page, read)).toEqual(unavailable);
    expect(await invoke(page, select('overview'))).toEqual(unavailable);
    await page.getByLabel('案内を表示').check();
    expect(await invoke(page, read)).toEqual(selected('overview'));
    await expect(page.getByLabel('非公開のメモ')).toHaveValue(sentinel);
    await page.getByRole('button', { name: 'すべての連携を終了' }).click();
    await expect(start).toBeVisible();
    expect(await native(page)).toBe(false);
  });
}

test('a conflicting native tool registration can be retried after the owner withdraws it', async ({
  page,
}) => {
  const errors: Error[] = [];
  page.on('pageerror', (error) => errors.push(error));
  await page.goto(url);
  const owner = await page.evaluateHandle(async (name) => {
    const context = 'modelContext' in document ? document.modelContext : undefined;
    if (
      !context ||
      typeof context !== 'object' ||
      !('registerTool' in context) ||
      typeof context.registerTool !== 'function'
    ) {
      throw new Error('Native WebMCP is missing');
    }
    const owner = new AbortController();
    await context.registerTool(
      {
        name,
        description: 'Conflicting tool',
        inputSchema: { type: 'object', properties: {} },
        execute: () => 'occupied',
      },
      { signal: owner.signal },
    );
    return owner;
  }, name);
  await page.getByRole('button', { name: 'アプリ内連携を開始' }).click();
  const publish = page.getByRole('button', { name: 'ブラウザーにも公開' });
  await publish.click();
  await expect(page.getByText('ブラウザーへの公開：登録できませんでした')).toBeVisible();
  expect(await localCall(page, read)).toEqual(selected('overview'));
  await owner.evaluate((controller) => controller.abort());
  expect(await native(page)).toBe(false);
  await publish.click();
  await expect(page.getByText('ブラウザーへの公開：登録済み')).toBeVisible();
  expect(await native(page, read)).toEqual(selected('overview'));
  expect(errors).toEqual([]);
});

test('a delayed native acknowledgement cannot update the next bridge session', async ({ page }) => {
  await page.goto(url);
  await page.evaluate(() => {
    const context = 'modelContext' in document ? document.modelContext : undefined;
    if (
      !context ||
      typeof context !== 'object' ||
      !('registerTool' in context) ||
      typeof context.registerTool !== 'function'
    ) {
      throw new Error('Native WebMCP is missing');
    }
    const register = context.registerTool.bind(context);
    const acknowledgement = new Promise<void>((resolve) =>
      document.addEventListener('acknowledge-registration', () => resolve(), { once: true }),
    );
    Object.defineProperty(context, 'registerTool', {
      value: async (...args: unknown[]) => {
        await register(...args);
        await acknowledgement;
      },
    });
  });
  const start = page.getByRole('button', { name: 'アプリ内連携を開始' });
  const publish = page.getByRole('button', { name: 'ブラウザーにも公開' });
  await start.click();
  await publish.click();
  await expect(page.getByText('ブラウザーへの公開：登録中')).toBeVisible();
  expect(await native(page)).toBe(true);
  await page.getByRole('button', { name: 'すべての連携を終了' }).click();
  expect(await native(page)).toBe(false);
  await start.click();
  await page.evaluate(() => document.dispatchEvent(new Event('acknowledge-registration')));
  expect(await localCall(page, read)).toEqual(selected('overview'));
  await expect(page.getByText('ブラウザーへの公開：未登録')).toBeVisible();
});

test('explicit registration reports absence without disabling the application tool', async ({
  playwright,
  baseURL,
  launchOptions,
}) => {
  if (!baseURL) throw new Error('Missing catalogue base URL');
  const browser = await playwright.chromium.launch({
    ...launchOptions,
    args: ['--disable-blink-features=WebMCP'],
  });
  try {
    const page = await browser.newPage({ baseURL });
    await page.goto(url);
    expect(await page.evaluate(() => 'modelContext' in document)).toBe(false);
    await page.getByRole('button', { name: 'アプリ内連携を開始' }).click();
    await page.getByRole('button', { name: 'ブラウザーにも公開' }).click();
    await expect(page.getByText('ブラウザーへの公開：このブラウザーは未対応です')).toBeVisible();
    expect(await localCall(page, select('hours'))).toEqual(selected('hours'));
    await expect(page.getByRole('tab', { name: '受付時間' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  } finally {
    await browser.close();
  }
});
