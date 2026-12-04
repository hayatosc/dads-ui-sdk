'use client';

import { useState } from 'react';
import { Checkbox } from '@dads-ui/react/checkbox';
import { SearchBox } from '@dads-ui/react/search-box';

const scopeOptions = [
  { label: 'すべて', value: '' },
  { label: '手続き案内', value: 'guide' },
  { label: '申請書様式', value: 'form' },
  { label: 'よくある質問', value: 'faq' },
] as const;

const shortcutKeywords = ['転入届', 'マイナンバーカード', '住民票の写し', '児童手当'] as const;

export default function SearchBoxDemo() {
  const [basicStatus, setBasicStatus] = useState('');
  const [detailQuery, setDetailQuery] = useState('');
  const [detailStatus, setDetailStatus] = useState('');

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">基本（検索対象セレクト付き）</h2>
        <div className="space-y-3">
          <SearchBox
            aria-label="サイト内検索"
            label="サイト内検索"
            supportText="手続き名やキーワードを入力してください。"
            scope={{ label: '検索対象', name: 'scope', options: scopeOptions }}
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              const rawQuery = data.get('q');
              const keyword = typeof rawQuery === 'string' ? rawQuery.trim() : '';
              const rawScope = data.get('scope');
              const scope = typeof rawScope === 'string' ? rawScope : '';
              const scopeLabel =
                scopeOptions.find((option) => option.value === scope)?.label ?? 'すべて';
              setBasicStatus(
                keyword
                  ? `「${keyword}」（対象：${scopeLabel}）で検索しました。`
                  : '検索キーワードを入力してください。',
              );
            }}
          />
          {basicStatus && (
            <p className="text-sm text-dads-gray-700" role="status">
              {basicStatus}
            </p>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">
          詳細検索・よくある検索キーワード付き
        </h2>
        <div className="space-y-3">
          <SearchBox
            aria-label="手続き・資料の詳細検索"
            label="手続き・資料を検索"
            supportText="条件を絞り込む場合は「詳細検索」を開いてください。"
            scope={{ label: '検索対象', name: 'detail-scope', options: scopeOptions }}
            query={{
              value: detailQuery,
              onChange: (event) => setDetailQuery(event.currentTarget.value),
            }}
            detail={{
              label: '詳細検索',
              children: <Checkbox label="オンライン申請可能な手続きのみ" name="onlineOnly" />,
            }}
            shortcuts={{
              keywords: shortcutKeywords,
              onSelect: (keyword) => {
                setDetailQuery(keyword);
                setDetailStatus(`「${keyword}」で検索しました。`);
              },
            }}
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              const rawQuery = data.get('q');
              const keyword = typeof rawQuery === 'string' ? rawQuery.trim() : '';
              const onlineOnly = data.has('onlineOnly');
              setDetailStatus(
                keyword
                  ? `「${keyword}」${onlineOnly ? '（オンライン申請可能のみ）' : ''}で検索しました。`
                  : '検索キーワードを入力してください。',
              );
            }}
            onReset={() => {
              setDetailQuery('');
              setDetailStatus('');
            }}
          />
          {detailStatus && (
            <p className="text-sm text-dads-gray-700" role="status">
              {detailStatus}
            </p>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">検索対象セレクトなし</h2>
        <SearchBox
          aria-label="法令・規定の検索"
          label="法令・規定を検索"
          supportText="法令名または条文のキーワードを入力してください。"
          onSubmit={(event) => event.preventDefault()}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">サイズ一覧</h2>
        <div className="space-y-4">
          <SearchBox
            aria-label="キーワード検索（大）"
            label="キーワード検索"
            size="lg"
            onSubmit={(event) => event.preventDefault()}
          />
          <SearchBox
            aria-label="キーワード検索（中）"
            label="キーワード検索"
            size="md"
            onSubmit={(event) => event.preventDefault()}
          />
          <SearchBox
            aria-label="キーワード検索（小）"
            label="キーワード検索"
            size="sm"
            onSubmit={(event) => event.preventDefault()}
          />
        </div>
      </section>
    </div>
  );
}
