import { Button } from '@dads-ui/react/button';
import { Card, CardContent, CardLink, CardTitle } from '@dads-ui/react/card';
import { ChipLabel } from '@dads-ui/react/chip-label';
import { Heading } from '@dads-ui/react/heading';
import { NoticeBlock } from '@dads-ui/react/notice-block';
import { SearchBox } from '@dads-ui/react/search-box';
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
  headingLevel?: 'h2' | 'h3';
}

export function ComponentDirectory({ items, headingLevel = 'h2' }: ComponentDirectoryProps) {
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

  const cardTitleLevel = headingLevel === 'h2' ? 'h3' : 'h4';

  return (
    <div className="my-6 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-dads-gray-300 pb-6">
        <div className="w-full max-w-lg">
          <SearchBox
            aria-label="コンポーネントの絞り込み"
            label="コンポーネントを絞り込む"
            size="md"
            submitLabel="絞り込む"
            query={{
              value: query,
              onChange: (event) => setQuery(event.target.value),
              placeholder: '例：ボタン、date-picker、検索',
            }}
            onSubmit={(event) => event.preventDefault()}
          />
        </div>
        <p role="status" className="m-0 font-mono text-xs text-dads-gray-700">
          {matches.length} 件 / 全 {components.length} 件
        </p>
      </div>

      {matches.length === 0 ? (
        <NoticeBlock color="gray" variant="border-rounded">
          <p className="mt-0 mb-4 text-sm text-dads-gray-700">
            条件に一致するコンポーネントが見つかりませんでした。別の語句で試すか、絞り込みを解除してください。
          </p>
          <Button variant="outline" size="sm" onClick={() => setQuery('')}>
            絞り込みを解除
          </Button>
        </NoticeBlock>
      ) : (
        GROUPS.map(([groupId, groupLabel]) => {
          const groupItems = matches
            .filter((item) => item.group === groupId)
            .sort((a, b) => a.id.localeCompare(b.id, 'en'));
          if (groupItems.length === 0) return null;
          return (
            <section key={groupId} aria-labelledby={`dir-${groupId}`} className="space-y-4">
              <div className="flex items-center gap-3">
                <Heading
                  level={headingLevel}
                  size={20}
                  id={`dir-${groupId}`}
                  className="m-0 text-dads-gray-900"
                >
                  {groupLabel}
                </Heading>
                <ChipLabel variant="outlined" color="gray">
                  {`${groupItems.length} 件`}
                </ChipLabel>
              </div>
              <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
                {groupItems.map((item) => (
                  <li key={item.id} className="flex">
                    <Card className="h-full max-w-none transition-colors hover:border-dads-key-900">
                      <CardLink
                        href={`/docs/components/${item.id}`}
                        className="flex h-full flex-col gap-1.5 pb-5"
                      >
                        <CardTitle level={cardTitleLevel} className="mx-5 mt-4 text-base">
                          {item.label}
                        </CardTitle>
                        <CardContent className="gap-1.5 px-5 pb-0">
                          <code className="block font-mono text-xs font-normal text-dads-gray-600">
                            {item.id}
                          </code>
                          <p className="m-0 line-clamp-2 text-xs leading-relaxed text-dads-gray-700">
                            {item.description}
                          </p>
                        </CardContent>
                      </CardLink>
                    </Card>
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
