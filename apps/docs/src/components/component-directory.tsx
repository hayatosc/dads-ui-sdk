import { Button } from '@dads-ui/react/button';
import { ChipLabel } from '@dads-ui/react/chip-label';
import { Link } from '@tanstack/react-router';
import { createContext, useContext, useState } from 'react';
import type { ComponentDirectoryEntry } from '../lib/docs-data';

export const ComponentDirectoryContext = createContext<readonly ComponentDirectoryEntry[]>([]);

const GROUPS = [
  ['display', '表示・情報'],
  ['forms', '入力・選択'],
  ['interaction', '操作・移動'],
] as const;

export interface ComponentDirectoryProps {
  items?: readonly ComponentDirectoryEntry[];
}

export function ComponentDirectory({ items }: ComponentDirectoryProps) {
  const contextItems = useContext(ComponentDirectoryContext);
  const components = items ?? contextItems;

  const [query, setQuery] = useState('');
  const normalized = query.trim().toLowerCase();

  const matches = components.filter(
    (item) =>
      !normalized ||
      item.label.toLowerCase().includes(normalized) ||
      item.id.toLowerCase().includes(normalized) ||
      item.description.toLowerCase().includes(normalized),
  );

  return (
    <div className="my-6 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-dads-gray-300 pb-4">
        <label className="grid w-full max-w-sm gap-1.5 text-sm font-bold text-dads-gray-900">
          コンポーネントを絞り込む
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="例：ボタン、date-picker、検索"
            className="w-full min-w-0 rounded-md border border-dads-gray-600 bg-dads-white px-3 py-2 text-base font-normal text-dads-gray-900 focus-visible:dads-focus-outline focus-visible:dads-focus-halo"
          />
        </label>
        <p role="status" className="m-0 font-mono text-xs text-dads-gray-700">
          {matches.length} 件 / 全 {components.length} 件
        </p>
      </div>

      {matches.length === 0 ? (
        <div className="rounded-lg border border-dads-gray-300 bg-dads-gray-50 p-6">
          <p className="mb-4 text-sm text-dads-gray-700">
            条件に一致するコンポーネントが見つかりませんでした。別のキーワードで試すか、絞り込みを解除してください。
          </p>
          <Button variant="outline" size="sm" onClick={() => setQuery('')}>
            絞り込みを解除
          </Button>
        </div>
      ) : (
        GROUPS.map(([groupId, groupLabel]) => {
          const groupItems = matches
            .filter((item) => item.group === groupId)
            .sort((a, b) => a.id.localeCompare(b.id, 'en'));
          if (groupItems.length === 0) return null;
          return (
            <section key={groupId} aria-labelledby={`dir-${groupId}`} className="space-y-3">
              <div className="flex items-center gap-3">
                <h2 id={`dir-${groupId}`} className="m-0 text-xl font-bold text-dads-gray-900">
                  {groupLabel}
                </h2>
                <ChipLabel variant="outlined" color="gray">
                  {String(groupItems.length)}
                </ChipLabel>
              </div>
              <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
                {groupItems.map((item) => (
                  <li key={item.id}>
                    <Link
                      to="/docs/$"
                      params={{ _splat: `components/${item.id}` }}
                      className="group flex h-full flex-col justify-between gap-2 rounded-lg border border-dads-gray-300 bg-dads-white p-4 text-dads-gray-900 no-underline transition-colors hover:border-dads-key-900 hover:bg-dads-gray-50 focus-visible:dads-focus-outline focus-visible:dads-focus-halo"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-bold group-hover:text-dads-key-900 group-hover:underline">
                          {item.label}
                        </span>
                        <code className="font-mono text-xs text-dads-gray-600">{item.id}</code>
                      </div>
                      <p className="m-0 line-clamp-2 text-xs leading-relaxed text-dads-gray-700">
                        {item.description}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}
    </div>
  );
}
