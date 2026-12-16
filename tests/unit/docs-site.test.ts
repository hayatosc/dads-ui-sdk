import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exampleCode, parseExampleBundle } from '../../apps/docs/src/lib/example-bundle';
import {
  createRetryingLoader,
  filterSearchEntries,
  matchesQuery,
} from '../../apps/docs/src/lib/search';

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

await test('the component directory filter matches every word across its fields', () => {
  const fields = ['日付ピッカー', 'date-picker', 'カレンダーから日付を選ぶ'];
  assert.equal(matchesQuery(fields, 'date カレンダー'), true);
  assert.equal(matchesQuery(fields, 'ＤＡＴＥ'), true);
  assert.equal(matchesQuery(fields, 'date button'), false);
  assert.equal(matchesQuery(fields, '　'), true);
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

await test('an example bundle without usable code is a failure, not a pending load', () => {
  const code = { code: 'x', html: '<pre>x</pre>', previewPath: '/preview/x' };
  assert.equal(parseExampleBundle(null), null);
  assert.equal(parseExampleBundle({}), null);
  assert.equal(parseExampleBundle({ react: { code: 1 } }), null);
  const reactOnly = parseExampleBundle({ react: code });
  assert.deepEqual(reactOnly, { react: code });
  assert.equal(exampleCode(reactOnly, 'react'), code);
  // The Vue tab must not show the React source under a .vue name.
  assert.equal(exampleCode(reactOnly, 'vue'), undefined);
});
