'use client';

import { useRef, useState } from 'react';
import { ChipTag } from '@dads-ui/react/chip-tag';

export default function ChipTagExample() {
  const [selected, setSelected] = useState(true);
  const input = useRef<HTMLInputElement>(null);
  return (
    <section className="space-y-4">
      <h2>検索条件</h2>
      <label>
        <input
          ref={input}
          type="checkbox"
          checked={selected}
          onChange={(e) => setSelected(e.currentTarget.checked)}
        />{' '}
        オンライン対応
      </label>
      <div aria-live="polite">
        {selected ? (
          <ChipTag
            onRemove={() => {
              setSelected(false);
              input.current?.focus();
            }}
          >
            オンライン対応
          </ChipTag>
        ) : (
          '条件は選択されていません。'
        )}
      </div>
    </section>
  );
}
