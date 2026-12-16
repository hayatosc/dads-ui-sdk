import { Button } from '@dads-ui/react/button';
import { MenuList, MenuListLink } from '@dads-ui/react/menu-list';
import { ModalDialog } from '@dads-ui/react/modal-dialog';
import { NoticeBlock } from '@dads-ui/react/notice-block';
import { SearchBox } from '@dads-ui/react/search-box';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { getSearchEntries } from '../lib/docs-data';
import {
  createRetryingLoader,
  searchEntries,
  searchExcerpt,
  type SearchIndexEntry,
  type SearchResult,
} from '../lib/search';

// Shared by every mount: a loaded index is fetched once, a failed one again on the next open.
const loadSearchEntries = createRetryingLoader(() => getSearchEntries());

export interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const RESULT_LIMIT = 30;

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const [entries, setEntries] = useState<SearchIndexEntry[]>([]);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState<'loading' | 'loaded' | 'failed'>('loading');
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) setQuery('');
    onOpenChange(nextOpen);
  }

  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.isComposing) return;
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

  const trimmed = query.trim();
  const results = useMemo<SearchResult[]>(
    () =>
      trimmed
        ? searchEntries(entries, trimmed, RESULT_LIMIT)
        : entries
            .filter((entry) => !entry.page && entry.category === 'ガイド')
            .map((entry) => ({ entry, score: 0 })),
    [entries, trimmed],
  );

  function resultLinks(): HTMLAnchorElement[] {
    return Array.from(listRef.current?.querySelectorAll('a') ?? []);
  }

  // Arrow keys move between the box and the results, as in a combobox list.
  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const links = resultLinks();
    if (links.length === 0) return;
    const active = document.activeElement;
    const activeIndex = links.findIndex((link) => link === active);
    event.preventDefault();
    if (event.key === 'ArrowDown') {
      links[Math.min(activeIndex + 1, links.length - 1)]?.focus();
    } else if (activeIndex <= 0) {
      inputRef.current?.focus();
    } else {
      links[activeIndex - 1]?.focus();
    }
  }

  let status = '検索インデックスを読み込み中…';
  if (index === 'failed') {
    status = '検索インデックスを読み込めませんでした。';
  } else if (index === 'loaded') {
    if (!trimmed) status = 'キーワードを入力してください。下はガイドの一覧です。';
    else if (results.length >= RESULT_LIMIT) status = `上位 ${results.length} 件を表示`;
    else status = `${results.length} 件`;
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
            onKeyDown: handleKeyDown,
            placeholder: '例：ボタン、button、aria-current、トークン',
          }}
          onSubmit={(event) => {
            event.preventDefault();
            // Read the box itself: Enter can arrive before the list re-renders for the last keystroke.
            const first = searchEntries(entries, inputRef.current?.value ?? '', 1)[0];
            if (!first) return;
            handleOpenChange(false);
            window.location.assign(first.entry.url);
          }}
        />

        <p role="status" className="m-0 text-sm text-solid-gray-600">
          {status}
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
          <MenuList
            ref={listRef}
            aria-label="検索結果"
            onKeyDown={handleKeyDown}
            className="max-h-96 divide-y divide-solid-gray-420 overflow-y-auto rounded-6 border border-solid-gray-420"
          >
            {results.map(({ entry }) => (
              <li key={entry.url}>
                <MenuListLink
                  href={entry.url}
                  variant="box"
                  onClick={() => handleOpenChange(false)}
                  className="flex-col items-start gap-1 py-3"
                >
                  <span className="flex w-full items-baseline justify-between gap-2">
                    <span className="font-bold text-solid-gray-900">
                      {entry.page && (
                        <span className="font-normal text-solid-gray-700">{entry.page} › </span>
                      )}
                      {entry.title}
                    </span>
                    <span className="shrink-0 text-sm font-normal text-solid-gray-600">
                      {entry.category}
                    </span>
                  </span>
                  {entry.text && (
                    <span className="line-clamp-2 text-sm font-normal text-solid-gray-700">
                      {entry.page || !entry.description
                        ? searchExcerpt(entry.text, trimmed)
                        : entry.description}
                    </span>
                  )}
                </MenuListLink>
              </li>
            ))}
          </MenuList>
        ) : (
          index === 'loaded' && (
            <NoticeBlock color="gray" variant="border-rounded">
              <p className="m-0 text-sm text-solid-gray-700">
                一致するページが見つかりませんでした。別の言葉や英語のコンポーネント
                ID（例：checkbox）で試してください。
              </p>
            </NoticeBlock>
          )
        )}
      </div>
    </ModalDialog>
  );
}
