import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  normalizeSearchText,
  searchEntries,
  searchExcerpt,
  type SearchIndexEntry,
} from '../../apps/docs/src/lib/search';

const entries: SearchIndexEntry[] = [
  {
    url: '/docs/components/button',
    title: 'ボタン',
    category: '操作・移動',
    text: '送信や保存などのアクション実行に使います。React と Vue の両方で使えます。',
    keywords: ['button', 'interaction'],
  },
  {
    url: '/docs/components/checkbox',
    title: 'チェックボックス',
    category: '入力・選択',
    text: '複数の選択肢から選びます。',
    keywords: ['checkbox', 'forms'],
  },
  {
    url: '/docs/updating#コンポーネントを更新する',
    title: 'コンポーネントを更新する',
    page: '更新とトラブルシューティング',
    category: 'ガイド',
    text: 'dads diff で差分を確かめてから --overwrite を付けて add します。',
    keywords: [],
  },
];

const urls = (query: string) => searchEntries(entries, query).map((r) => r.entry.url);

await test('search folds width, case and kana', () => {
  assert.equal(normalizeSearchText('ﾎﾞﾀﾝ ＢＵＴＴＯＮ'), 'ぼたん button');
  assert.deepEqual(urls('ぼたん'), ['/docs/components/button']);
  assert.deepEqual(urls('ｂｕｔｔｏｎ'), ['/docs/components/button']);
});

await test('search requires every term, in any field', () => {
  assert.deepEqual(urls('ボタン vue'), ['/docs/components/button']);
  assert.deepEqual(urls('ボタン checkbox'), []);
  assert.deepEqual(urls('--overwrite'), ['/docs/updating#コンポーネントを更新する']);
  assert.deepEqual(urls('   '), []);
});

await test('search ranks title hits above body hits', () => {
  const extra: SearchIndexEntry = {
    url: '/docs/components/radio',
    title: 'ラジオボタン',
    category: '入力・選択',
    text: 'チェックボックスと違い一つだけ選びます。',
    keywords: ['radio'],
  };
  assert.deepEqual(
    searchEntries([extra, ...entries], 'チェックボックス').map((r) => r.entry.url),
    ['/docs/components/checkbox', '/docs/components/radio'],
  );
});

await test('search excerpts start near the first match', () => {
  const text = `${'あ'.repeat(50)}目的の語${'い'.repeat(100)}`;
  const excerpt = searchExcerpt(text, '目的', 20);
  assert.ok(excerpt.startsWith('…'));
  assert.ok(excerpt.includes('目的の語'));
  assert.ok(excerpt.endsWith('…'));
  assert.equal(searchExcerpt('短い本文', '本文'), '短い本文');
});
