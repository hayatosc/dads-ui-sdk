import { Breadcrumb } from '@dads-ui/react/breadcrumb';
import { Button } from '@dads-ui/react/button';
import { ChipLabel } from '@dads-ui/react/chip-label';
import { Divider } from '@dads-ui/react/divider';
import { Drawer } from '@dads-ui/react/drawer';
import { HamburgerMenuButton } from '@dads-ui/react/hamburger-menu-button';
import { MenuList, MenuListLink } from '@dads-ui/react/menu-list';
import { Link } from '@tanstack/react-router';
import { AnchorProvider, useActiveAnchor, type TOCItemType } from 'fumadocs-core/toc';
import { ChevronLeft, ChevronRight, ExternalLink, Search } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import catalog from '../../../../packages/core/catalog.json';
import type { SerializedDocPage, SidebarNode } from '../lib/docs-data';
import { SearchDialog } from './search-dialog';

const GROUP_LABELS: Record<'display' | 'forms' | 'interaction', string> = {
  display: '表示・情報',
  forms: '入力・選択',
  interaction: '操作・移動',
};

export function SiteHeader({
  showMenuTrigger = false,
  onOpenMenu,
}: {
  showMenuTrigger?: boolean;
  onOpenMenu?: () => void;
}) {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 border-t-6 border-b border-t-dads-key-900 border-b-dads-gray-300 bg-dads-white/95">
        <div className="mx-auto flex min-h-16 max-w-360 items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            {showMenuTrigger && onOpenMenu && (
              <div className="lg:hidden">
                <HamburgerMenuButton expanded={false} label="メニュー" onClick={onOpenMenu} />
              </div>
            )}
            <Link
              to="/"
              className="flex items-center gap-2.5 text-dads-gray-900 no-underline focus-visible:dads-focus-outline focus-visible:dads-focus-halo"
            >
              <span
                aria-hidden="true"
                className="inline-flex size-7 items-center justify-center rounded bg-dads-key-900 font-mono text-xs font-bold text-dads-white"
              >
                DA
              </span>
              <span className="text-base font-bold tracking-tight">DADS UI</span>
              <span className="hidden text-xs text-dads-gray-600 sm:inline">非公式レジストリ</span>
            </Link>
            <nav aria-label="主要ナビゲーション" className="ms-4 hidden items-center gap-5 md:flex">
              <Link
                to="/docs/$"
                params={{ _splat: '' }}
                className="text-sm font-medium text-dads-gray-800 no-underline hover:text-dads-key-900 hover:underline focus-visible:dads-focus-outline focus-visible:dads-focus-halo"
              >
                ドキュメント
              </Link>
              <Link
                to="/docs/$"
                params={{ _splat: 'components' }}
                className="text-sm font-medium text-dads-gray-800 no-underline hover:text-dads-key-900 hover:underline focus-visible:dads-focus-outline focus-visible:dads-focus-halo"
              >
                コンポーネント
              </Link>
              <Link
                to="/docs/$"
                params={{ _splat: 'tokens' }}
                className="text-sm font-medium text-dads-gray-800 no-underline hover:text-dads-key-900 hover:underline focus-visible:dads-focus-outline focus-visible:dads-focus-halo"
              >
                トークン
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Button
              variant="outline"
              size="sm"
              className="gap-2 border-dads-gray-400 bg-dads-gray-50 px-3 font-normal text-dads-gray-700"
              onClick={() => setSearchOpen(true)}
            >
              <Search className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">検索…</span>
              <kbd className="hidden rounded border border-dads-gray-300 bg-dads-white px-1.5 py-0.5 font-mono text-xs text-dads-gray-600 sm:inline">
                ⌘K
              </kbd>
            </Button>
            <a
              href={catalog.guide}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1 text-xs font-medium text-dads-gray-700 no-underline hover:text-dads-key-900 hover:underline focus-visible:dads-focus-outline focus-visible:dads-focus-halo sm:inline-flex"
            >
              <span>DADS 公式</span>
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}

function SidebarTree({
  nodes,
  currentUrl,
  onNavigate,
}: {
  nodes: readonly SidebarNode[];
  currentUrl: string;
  onNavigate?: (() => void) | undefined;
}) {
  return (
    <MenuList className="space-y-0.5">
      {nodes.map((node, index) => {
        if (node.kind === 'separator') {
          return (
            <li
              key={`sep-${node.label}-${String(index)}`}
              className="px-3 pt-4 pb-1.5 text-xs font-bold text-dads-gray-600"
            >
              {node.label}
            </li>
          );
        }
        if (node.kind === 'page') {
          const isCurrent = node.url === currentUrl;
          return (
            <li key={node.url}>
              <MenuListLink
                href={node.url}
                size="small"
                aria-current={isCurrent ? 'page' : undefined}
                onClick={onNavigate}
              >
                {node.name}
              </MenuListLink>
            </li>
          );
        }
        return (
          <li key={`folder-${node.name}-${String(index)}`} className="pt-1">
            {node.url ? (
              <MenuListLink
                href={node.url}
                size="small"
                aria-current={node.url === currentUrl ? 'page' : undefined}
                onClick={onNavigate}
                className="font-bold"
              >
                {node.name}
              </MenuListLink>
            ) : (
              <div className="px-3 py-1.5 text-xs font-bold text-dads-gray-700">{node.name}</div>
            )}
            <div className="ms-2 border-s border-dads-gray-200 ps-2">
              <SidebarTree nodes={node.children} currentUrl={currentUrl} onNavigate={onNavigate} />
            </div>
          </li>
        );
      })}
    </MenuList>
  );
}

function ActiveTocList({ items }: { items: readonly TOCItemType[] }) {
  const activeId = useActiveAnchor();
  if (items.length === 0) return null;

  return (
    <nav aria-labelledby="docs-toc-heading" className="text-sm">
      <h2 id="docs-toc-heading" className="mb-3 text-xs font-bold text-dads-gray-700">
        このページの目次
      </h2>
      <ul className="m-0 list-none space-y-1.5 border-s border-dads-gray-200 p-0">
        {items.map((item) => {
          const id = item.url.startsWith('#') ? item.url.slice(1) : item.url;
          const isActive = activeId === id;
          return (
            <li key={item.url} style={{ paddingInlineStart: `${Math.max(0, item.depth - 2) * 12 + 12}px` }}>
              <a
                href={item.url}
                aria-current={isActive ? 'location' : undefined}
                className={`block py-0.5 text-xs leading-relaxed no-underline transition-colors focus-visible:dads-focus-outline focus-visible:dads-focus-halo ${
                  isActive
                    ? 'font-bold text-dads-key-900'
                    : 'text-dads-gray-700 hover:text-dads-key-900 hover:underline'
                }`}
              >
                {item.title}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export interface DocsShellProps {
  page: SerializedDocPage;
  toc: readonly TOCItemType[];
  children: ReactNode;
}

export function DocsShell({ page, toc, children }: DocsShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const ancestors = page.breadcrumbs
    .slice(0, -1)
    .filter((crumb): crumb is { label: string; url: string } => Boolean(crumb.url))
    .map((crumb) => ({ href: crumb.url, label: crumb.label }));

  return (
    <AnchorProvider toc={[...toc]}>
      <div className="min-h-dvh bg-dads-white text-dads-gray-900">
        <a
          href="#docs-main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-dads-white focus:px-4 focus:py-2 focus:font-bold focus:text-dads-key-900 focus:dads-focus-outline focus:dads-focus-halo"
        >
          本文へ移動
        </a>

        <SiteHeader showMenuTrigger onOpenMenu={() => setDrawerOpen(true)} />

        <Drawer
          id="docs-mobile-drawer"
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          title="ドキュメントメニュー"
          placement="left"
        >
          <div className="py-2">
            <SidebarTree
              nodes={page.sidebar}
              currentUrl={page.url}
              onNavigate={() => setDrawerOpen(false)}
            />
          </div>
        </Drawer>

        <div className="mx-auto grid max-w-360 grid-cols-1 lg:grid-cols-[16.5rem_minmax(0,1fr)] xl:grid-cols-[16.5rem_minmax(0,1fr)_14.5rem]">
          <aside
            aria-label="サイドバーナビゲーション"
            className="hidden border-e border-dads-gray-200 lg:block"
          >
            <div className="sticky top-17.5 max-h-[calc(100dvh-4.5rem)] overflow-y-auto px-3 py-6">
              <SidebarTree nodes={page.sidebar} currentUrl={page.url} />
            </div>
          </aside>

          <main id="docs-main" className="min-w-0 px-4 py-8 sm:px-8 lg:px-10">
            <article className="mx-auto max-w-3xl">
              {ancestors.length > 0 && (
                <div className="mb-4">
                  <Breadcrumb ancestors={ancestors} current={page.title} />
                </div>
              )}

              <header className="mb-8 space-y-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="m-0 text-3xl leading-tight font-bold tracking-tight text-dads-gray-900 sm:text-4xl">
                    {page.title}
                  </h1>
                  {page.group && (
                    <ChipLabel variant="outlined" color="blue">
                      {GROUP_LABELS[page.group]}
                    </ChipLabel>
                  )}
                  {page.componentId && (
                    <code className="rounded bg-dads-gray-100 px-2 py-0.5 font-mono text-xs text-dads-gray-700">
                      {page.componentId}
                    </code>
                  )}
                </div>
                {page.description && (
                  <p className="m-0 max-w-[68ch] text-base leading-relaxed text-dads-gray-700">
                    {page.description}
                  </p>
                )}
              </header>

              <Divider color="solid-gray-420" className="my-6" />

              <div className="space-y-6">{children}</div>

              {(page.previous || page.next) && (
                <>
                  <Divider color="solid-gray-420" className="mt-12 mb-6" />
                  <nav
                    aria-label="前後のページ"
                    className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                  >
                    {page.previous ? (
                      <Link
                        to={page.previous.url}
                        className="flex flex-col gap-1 rounded-lg border border-dads-gray-300 p-4 text-dads-gray-900 no-underline transition-colors hover:border-dads-key-900 hover:bg-dads-gray-50 focus-visible:dads-focus-outline focus-visible:dads-focus-halo"
                      >
                        <span className="inline-flex items-center gap-1 text-xs text-dads-gray-600">
                          <ChevronLeft className="size-3.5" aria-hidden="true" />
                          前のページ
                        </span>
                        <span className="font-bold">{page.previous.name}</span>
                      </Link>
                    ) : (
                      <div />
                    )}
                    {page.next && (
                      <Link
                        to={page.next.url}
                        className="flex flex-col items-end gap-1 rounded-lg border border-dads-gray-300 p-4 text-right text-dads-gray-900 no-underline transition-colors hover:border-dads-key-900 hover:bg-dads-gray-50 focus-visible:dads-focus-outline focus-visible:dads-focus-halo"
                      >
                        <span className="inline-flex items-center gap-1 text-xs text-dads-gray-600">
                          次のページ
                          <ChevronRight className="size-3.5" aria-hidden="true" />
                        </span>
                        <span className="font-bold">{page.next.name}</span>
                      </Link>
                    )}
                  </nav>
                </>
              )}
            </article>
          </main>

          <aside aria-label="目次" className="hidden xl:block">
            <div className="sticky top-17.5 max-h-[calc(100dvh-4.5rem)] overflow-y-auto px-4 py-8">
              <ActiveTocList items={toc} />
            </div>
          </aside>
        </div>
      </div>
    </AnchorProvider>
  );
}
