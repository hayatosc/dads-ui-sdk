import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRetryingLoader, filterSearchEntries } from '../../apps/docs/src/lib/search';

const entry = (title: string, keywords: string[] = []) => ({
  title,
  url: `/docs/${title}`,
  category: 'コンポーネント',
  description: `${title}の説明`,
  keywords,
});

await test('site search matches every word of a query, in any order and width', () => {
  const entries = [
    entry('ボタン', ['button']),
    entry('テーブル', ['table']),
    entry('ラジオ', ['radio']),
  ];
  const titles = (query: string) => filterSearchEntries(entries, query).map(({ title }) => title);
  assert.deepEqual(titles('button ボタン'), ['ボタン']);
  assert.deepEqual(titles('ボタン　button'), ['ボタン']);
  assert.deepEqual(titles('ＴＡＢＬＥ'), ['テーブル']);
  assert.deepEqual(titles('button table'), []);
  assert.deepEqual(titles('  '), ['ボタン', 'テーブル', 'ラジオ']);
});

await test('a failed search index load is tried again on the next request', async () => {
  let calls = 0;
  const load = createRetryingLoader(async () => {
    calls += 1;
    if (calls === 1) throw new Error('offline');
    return ['index'];
  });
  await assert.rejects(load(), /offline/);
  assert.deepEqual(await load(), ['index']);
  // A loaded index is kept, not fetched again.
  assert.deepEqual(await load(), ['index']);
  assert.equal(calls, 2);
});
