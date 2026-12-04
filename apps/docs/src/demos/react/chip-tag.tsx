'use client';

import { useState } from 'react';
import { Button } from '@dads-ui/react/button';
import { ChipTag } from '@dads-ui/react/chip-tag';

const initialFilters = ['東京都', 'オンライン申請可', 'マイナンバーカード対応', '手数料無料'];
const initialCategories = ['住民票・戸籍', '子育て支援', '防災情報'];
const initialCustomLabels = ['2026年度', 'PDF形式'];

function TagIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20 13.5 11.5 22 2 12.5V4h8.5L20 13.5ZM7.5 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ChipTagDemo() {
  const [filters, setFilters] = useState(initialFilters);
  const [categories, setCategories] = useState(initialCategories);
  const [customLabels, setCustomLabels] = useState(initialCustomLabels);

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">基本（絞り込み条件の解除）</h2>
        <div className="flex flex-wrap items-center gap-3">
          {filters.map((item) => (
            <ChipTag
              key={item}
              onRemove={() => setFilters((prev) => prev.filter((v) => v !== item))}
            >
              {item}
            </ChipTag>
          ))}
          {filters.length < initialFilters.length && (
            <Button variant="text" size="sm" onClick={() => setFilters(initialFilters)}>
              条件を元に戻す
            </Button>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">アイコン付き</h2>
        <div className="flex flex-wrap items-center gap-3">
          {categories.map((item) => (
            <ChipTag
              key={item}
              icon={<TagIcon />}
              onRemove={() => setCategories((prev) => prev.filter((v) => v !== item))}
            >
              {item}
            </ChipTag>
          ))}
          {categories.length < initialCategories.length && (
            <Button variant="text" size="sm" onClick={() => setCategories(initialCategories)}>
              条件を元に戻す
            </Button>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">カスタム解除ラベル</h2>
        <div className="flex flex-wrap items-center gap-3">
          {customLabels.map((item) => (
            <ChipTag
              key={item}
              removeLabel={`絞り込み条件「${item}」を解除`}
              onRemove={() => setCustomLabels((prev) => prev.filter((v) => v !== item))}
            >
              {item}
            </ChipTag>
          ))}
          {customLabels.length < initialCustomLabels.length && (
            <Button variant="text" size="sm" onClick={() => setCustomLabels(initialCustomLabels)}>
              条件を元に戻す
            </Button>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">無効状態</h2>
        <div className="flex flex-wrap items-center gap-3">
          <ChipTag aria-disabled="true" onRemove={() => undefined}>
            固定条件
          </ChipTag>
          <ChipTag disabled onRemove={() => undefined}>
            システム指定条件
          </ChipTag>
        </div>
      </section>
    </div>
  );
}
