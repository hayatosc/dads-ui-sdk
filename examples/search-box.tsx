'use client';

import { useState } from 'react';
import { SearchBox } from '@dads-ui/react/search-box';

const documents = [
  { title: '申請の手引き', scope: 'guide', current: true },
  { title: '申請書様式', scope: 'form', current: true },
  { title: '旧申請書様式', scope: 'form', current: false },
];

export default function SearchBoxExample() {
  const [results, setResults] = useState<string[]>();
  const [empty, setEmpty] = useState(false);

  function search(keyword: string, data?: FormData) {
    const scope = data?.get('scope');
    setEmpty(!keyword);
    setResults(
      keyword
        ? documents
            .filter(
              (doc) =>
                doc.title.includes(keyword) &&
                (!scope || doc.scope === scope) &&
                (!data?.has('current') || doc.current),
            )
            .map((doc) => doc.title)
        : undefined,
    );
  }

  return (
    <>
      <SearchBox
        aria-label="資料検索"
        label="資料を検索"
        supportText="資料名の一部を入力してください。"
        onReset={() => {
          setEmpty(false);
          setResults(undefined);
        }}
        errorText={empty ? '検索語を入力してください。' : undefined}
        scope={{
          label: '検索対象',
          name: 'scope',
          options: [
            { label: 'すべて', value: '' },
            { label: '手引き', value: 'guide' },
            { label: '様式', value: 'form' },
          ],
        }}
        query={{ onChange: () => setEmpty(false) }}
        detail={{
          label: '詳細検索',
          children: (
            <label>
              <input type="checkbox" name="current" /> 現行の資料のみ
            </label>
          ),
        }}
        shortcuts={{ keywords: ['申請書', '手引き'], onSelect: search }}
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const query = data.get('q');
          search(typeof query === 'string' ? query.trim() : '', data);
        }}
      />
      <p role="status" className="sr-only">
        {empty ? '検索語を入力してください。' : results && `検索結果：${results.length}件`}
      </p>
      {results && (
        <section aria-label="検索結果" className="mt-6">
          <h2>検索結果：{results.length}件</h2>
          <ul>
            {results.map((title) => (
              <li key={title}>{title}</li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
