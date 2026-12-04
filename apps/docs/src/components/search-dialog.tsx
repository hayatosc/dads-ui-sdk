import { ChipLabel } from '@dads-ui/react/chip-label';
import { MenuList, MenuListButton } from '@dads-ui/react/menu-list';
import { ModalDialog } from '@dads-ui/react/modal-dialog';
import { NoticeBlock } from '@dads-ui/react/notice-block';
import { SearchBox } from '@dads-ui/react/search-box';
import { useNavigate } from '@tanstack/react-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getSearchEntries, type SearchIndexEntry } from '../lib/docs-data';

const QUICK_KEYWORDS = ['ボタン', 'テーブル', 'ダイアログ', 'トークン'] as const;

export interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const [entries, setEntries] = useState<SearchIndexEntry[]>([]);
  const [query, setQuery] = useState('');
  const [loaded, setLoaded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onOpenChange(!open);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const raf = window.requestAnimationFrame(() => inputRef.current?.focus());
    if (!loaded) {
      getSearchEntries()
        .then((data) => {
          setEntries(data);
          setLoaded(true);
        })
        .catch(() => setLoaded(true));
    }
    return () => window.cancelAnimationFrame(raf);
  }, [open, loaded]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries.slice(0, 12);
    return entries
      .filter((entry) => {
        const haystack = [entry.title, entry.category, entry.description, ...entry.keywords]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      })
      .slice(0, 20);
  }, [entries, query]);

  function selectResult(url: string) {
    onOpenChange(false);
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
      onOpenChange={onOpenChange}
      title="ドキュメントとコンポーネントを検索"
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
          {...(query.trim().length === 0
            ? {
                shortcuts: {
                  label: 'よく検索される語',
                  keywords: QUICK_KEYWORDS,
                  onSelect: (keyword: string) => setQuery(keyword),
                },
              }
            : {})}
          onSubmit={(event) => {
            event.preventDefault();
            const first = results[0];
            if (first) selectResult(first.url);
          }}
        />

        <p role="status" className="m-0 font-mono text-xs text-dads-gray-700">
          {loaded ? `${results.length} 件表示` : '検索インデックスを読み込み中…'}
        </p>

        {results.length > 0 ? (
          <MenuList className="max-h-80 divide-y divide-dads-gray-200 overflow-y-auto rounded-lg border border-dads-gray-300">
            {results.map((item) => (
              <li key={item.url}>
                <MenuListButton
                  variant="box"
                  onClick={() => selectResult(item.url)}
                  className="flex-col items-start gap-1 py-3"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-bold text-dads-gray-900">{item.title}</span>
                    <ChipLabel variant="outlined" color="gray">
                      {item.category}
                    </ChipLabel>
                  </div>
                  <span className="line-clamp-1 text-xs font-normal text-dads-gray-700">
                    {item.description}
                  </span>
                </MenuListButton>
              </li>
            ))}
          </MenuList>
        ) : (
          loaded && (
            <NoticeBlock color="gray" variant="border-rounded">
              <p className="m-0 text-sm text-dads-gray-700">
                一致するページが見つかりませんでした。コンポーネント名または英語 ID で試してください。
              </p>
            </NoticeBlock>
          )
        )}
      </div>
    </ModalDialog>
  );
}
