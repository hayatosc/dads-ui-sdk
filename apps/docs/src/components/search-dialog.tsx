import { Button } from '@dads-ui/react/button';
import { MenuList, MenuListButton } from '@dads-ui/react/menu-list';
import { ModalDialog } from '@dads-ui/react/modal-dialog';
import { NoticeBlock } from '@dads-ui/react/notice-block';
import { SearchBox } from '@dads-ui/react/search-box';
import { useNavigate } from '@tanstack/react-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getSearchEntries, type SearchIndexEntry } from '../lib/docs-data';
import { createRetryingLoader, filterSearchEntries } from '../lib/search';

// Shared by every mount: a loaded index is fetched once, a failed one again on the next open.
const loadSearchEntries = createRetryingLoader(() => getSearchEntries());

export interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const [entries, setEntries] = useState<SearchIndexEntry[]>([]);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState<'loading' | 'loaded' | 'failed'>('loading');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) setQuery('');
    onOpenChange(nextOpen);
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (open) setQuery('');
        onOpenChange(!open);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  function loadIndex() {
    loadSearchEntries().then(
      (data) => {
        setEntries(data);
        setIndex('loaded');
      },
      () => setIndex('failed'),
    );
  }

  useEffect(() => {
    if (!open) return;
    const raf = window.requestAnimationFrame(() => inputRef.current?.focus());
    let current = true;
    // Opening again after a failure tries again; a loaded index resolves from the cache.
    loadSearchEntries().then(
      (data) => {
        if (!current) return;
        setEntries(data);
        setIndex('loaded');
      },
      () => current && setIndex('failed'),
    );
    return () => {
      current = false;
      window.cancelAnimationFrame(raf);
    };
  }, [open]);

  const results = useMemo(() => filterSearchEntries(entries, query), [entries, query]);

  function selectResult(url: string) {
    handleOpenChange(false);
    if (url === '/docs') {
      void navigate({ to: '/docs/$', params: { _splat: '' } });
    } else if (url.startsWith('/docs/')) {
      void navigate({ to: '/docs/$', params: { _splat: url.slice('/docs/'.length) } });
    } else {
      void navigate({ to: '/' });
    }
  }

  return (
    <ModalDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="サイト内検索"
      scroll="inner"
      className="[&>div]:w-[min(40rem,100%)]"
    >
      <div className="space-y-4">
        <SearchBox
          aria-label="サイト内検索"
          label="検索キーワード"
          size="md"
          submitLabel="検索"
          query={{
            ref: inputRef,
            value: query,
            onChange: (event) => setQuery(event.target.value),
            placeholder: '例：ボタン、button、テーブル、トークン',
          }}
          onSubmit={(event) => {
            event.preventDefault();
            const first = results[0];
            if (first) selectResult(first.url);
          }}
        />

        <p role="status" className="m-0 font-mono text-sm text-solid-gray-600">
          {index === 'loaded'
            ? `${results.length} 件表示`
            : index === 'failed'
              ? '検索インデックスを読み込めませんでした。'
              : '検索インデックスを読み込み中…'}
        </p>
        {index === 'failed' && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setIndex('loading');
              loadIndex();
            }}
          >
            再試行
          </Button>
        )}

        {results.length > 0 ? (
          <MenuList className="max-h-80 divide-y divide-solid-gray-420 overflow-y-auto rounded-6 border border-solid-gray-420">
            {results.map((item) => (
              <li key={item.url}>
                <MenuListButton
                  variant="box"
                  onClick={() => selectResult(item.url)}
                  className="flex-col items-start gap-1 py-3"
                >
                  <div className="flex w-full items-baseline justify-between gap-2">
                    <span className="font-bold text-solid-gray-900">{item.title}</span>
                    <span className="shrink-0 text-sm text-solid-gray-600">{item.category}</span>
                  </div>
                  <span className="line-clamp-1 text-sm font-normal text-solid-gray-700">
                    {item.description}
                  </span>
                </MenuListButton>
              </li>
            ))}
          </MenuList>
        ) : (
          index === 'loaded' && (
            <NoticeBlock color="gray" variant="border-rounded">
              <p className="m-0 text-sm text-solid-gray-700">
                一致するページが見つかりませんでした。コンポーネント名や英語 ID で試してください。
              </p>
            </NoticeBlock>
          )
        )}
      </div>
    </ModalDialog>
  );
}
