import { ChipLabel } from '@dads-ui/react/chip-label';
import { ModalDialog } from '@dads-ui/react/modal-dialog';
import { useNavigate } from '@tanstack/react-router';
import { Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getSearchEntries, type SearchIndexEntry } from '../lib/docs-data';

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
      className="w-[min(40rem,100%-2rem)]"
    >
      <div className="space-y-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-dads-gray-600"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="例：ボタン、button、テーブル、トークン"
            aria-label="検索キーワード"
            className="w-full rounded-md border border-dads-gray-600 bg-dads-white py-2.5 pr-3 pl-9 text-base text-dads-gray-900 focus-visible:dads-focus-outline focus-visible:dads-focus-halo"
          />
        </div>

        <p role="status" className="m-0 font-mono text-xs text-dads-gray-700">
          {loaded ? `${results.length} 件表示` : '検索インデックスを読み込み中…'}
        </p>

        {results.length > 0 ? (
          <ul className="m-0 max-h-80 list-none divide-y divide-dads-gray-200 overflow-y-auto rounded-md border border-dads-gray-300 p-0">
            {results.map((item) => (
              <li key={item.url}>
                <button
                  type="button"
                  onClick={() => selectResult(item.url)}
                  className="flex w-full flex-col items-start gap-1 bg-dads-white px-4 py-3 text-left transition-colors hover:bg-dads-gray-50 focus-visible:dads-focus-outline focus-visible:dads-focus-halo"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-bold text-dads-gray-900">{item.title}</span>
                    <ChipLabel variant="outlined" color="gray">
                      {item.category}
                    </ChipLabel>
                  </div>
                  <span className="line-clamp-1 text-xs text-dads-gray-700">
                    {item.description}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          loaded && (
            <p className="rounded-md border border-dads-gray-200 bg-dads-gray-50 p-4 text-sm text-dads-gray-700">
              一致するページが見つかりませんでした。コンポーネント名または英語 ID で試してください。
            </p>
          )
        )}
      </div>
    </ModalDialog>
  );
}
