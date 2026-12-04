import { Breadcrumb } from '@dads-ui/react/breadcrumb';
import { Button } from '@dads-ui/react/button';
import { ChipLabel } from '@dads-ui/react/chip-label';
import { Divider } from '@dads-ui/react/divider';
import { Drawer } from '@dads-ui/react/drawer';
import { HamburgerMenuButton } from '@dads-ui/react/hamburger-menu-button';
import { HeaderContainer } from '@dads-ui/react/header-container';
import { Heading } from '@dads-ui/react/heading';
import { HorizontalMenu, type HorizontalMenuLink } from '@dads-ui/react/horizontal-menu';
import { MenuList, MenuListDisclosure, MenuListLink } from '@dads-ui/react/menu-list';
import { PageNavigation } from '@dads-ui/react/page-navigation';
import { Toc, type TocItem } from '@dads-ui/react/toc';
import { UtilityLink } from '@dads-ui/react/utility-link';
import { Link } from '@tanstack/react-router';
import type { TOCItemType } from 'fumadocs-core/toc';
import { Search } from 'lucide-react';
import { isValidElement, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import catalog from '../../../../packages/core/catalog.json';
import type { SerializedDocPage, SidebarNode } from '../lib/docs-data';
import { SearchDialog } from './search-dialog';

const GROUP_LABELS: Record<'display' | 'forms' | 'interaction', string> = {
  display: '表示・情報',
  forms: '入力・選択',
  interaction: '操作・移動',
};

const NAV_ITEMS: readonly HorizontalMenuLink[] = [
  { href: '/docs', label: 'ドキュメント' },
  { href: '/docs/components', label: 'コンポーネント' },
  { href: '/docs/tokens', label: 'トークン' },
];

function resolveNavHref(currentUrl?: string): string | undefined {
  if (!currentUrl || currentUrl === '/') return undefined;
  if (currentUrl.startsWith('/docs/components')) return '/docs/components';
  if (currentUrl.startsWith('/docs/tokens')) return '/docs/tokens';
  if (currentUrl.startsWith('/docs')) return '/docs';
  return undefined;
}

function extractText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return extractText(node.props.children);
  return '';
}

function buildDadsTocItems(items: readonly TOCItemType[]): TocItem[] {
  type MutableItem = { targetId: string; label: string; items?: MutableItem[] };
  const roots: MutableItem[] = [];
  const stack: { depth: number; item: MutableItem }[] = [];

  for (const raw of items) {
    const targetId = raw.url.startsWith('#') ? raw.url.slice(1) : raw.url;
    const label = extractText(raw.title).trim();
    if (!targetId || !label) continue;

    const next: MutableItem = { targetId, label };
    while (stack.length > 0 && (stack[stack.length - 1]?.depth ?? 0) >= raw.depth) {
      stack.pop();
    }
    const parent = stack[stack.length - 1]?.item;
    if (parent) {
      parent.items ??= [];
      parent.items.push(next);
    } else {
      roots.push(next);
    }
    stack.push({ depth: raw.depth, item: next });
  }
  return roots;
}

interface SidebarGroup {
  label?: string;
  nodes: SidebarNode[];
}

function groupBySeparator(nodes: readonly SidebarNode[]): SidebarGroup[] {
  const groups: SidebarGroup[] = [];
  let current: SidebarGroup = { nodes: [] };
  for (const node of nodes) {
    if (node.kind === 'separator') {
      if (current.label || current.nodes.length > 0) groups.push(current);
      current = { label: node.label, nodes: [] };
    } else {
      current.nodes.push(node);
    }
  }
  if (current.label || current.nodes.length > 0) groups.push(current);
  return groups;
}

function containsUrl(nodes: readonly SidebarNode[], currentUrl: string): boolean {
  for (const node of nodes) {
    if (node.kind === 'page' && node.url === currentUrl) return true;
    if (node.kind === 'folder') {
      if (node.url === currentUrl) return true;
      if (containsUrl(node.children, currentUrl)) return true;
    }
  }
  return false;
}

function SidebarTree({
  nodes,
  currentUrl,
  defaultExpandAll = true,
  onNavigate,
}: {
  nodes: readonly SidebarNode[];
  currentUrl: string;
  defaultExpandAll?: boolean;
  onNavigate?: (() => void) | undefined;
}) {
  const groups = groupBySeparator(nodes);

  return (
    <div className="space-y-4">
      {groups.map((group, groupIndex) => (
        <div key={`group-${group.label ?? 'root'}-${String(groupIndex)}`} className="space-y-1">
          {group.label && (
            <p className="m-0 px-3 pt-1 pb-1 text-xs font-bold tracking-wider text-dads-gray-600">
              {group.label}
            </p>
          )}
          <MenuList className="space-y-0.5">
            {group.nodes.map((node, index) => {
              if (node.kind === 'separator') return null;
              if (node.kind === 'page') {
                return (
                  <li key={node.url}>
                    <MenuListLink
                      href={node.url}
                      size="small"
                      aria-current={node.url === currentUrl ? 'page' : undefined}
                      onClick={onNavigate}
                    >
                      {node.name}
                    </MenuListLink>
                  </li>
                );
              }
              const subGroups = groupBySeparator(node.children);
              const hasGroupedChildren = subGroups.some((sg) => Boolean(sg.label));
              return (
                <li key={`folder-${node.name}-${String(index)}`} className="space-y-1 pt-1">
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
                    <div className="px-3 py-1.5 text-xs font-bold text-dads-gray-700">
                      {node.name}
                    </div>
                  )}
                  {hasGroupedChildren ? (
                    <MenuList indent={0} className="space-y-0.5">
                      {subGroups.map((sub, subIndex) => {
                        const expanded =
                          defaultExpandAll || containsUrl(sub.nodes, currentUrl);
                        if (!sub.label) {
                          return sub.nodes.map((child) =>
                            child.kind === 'page' ? (
                              <li key={child.url}>
                                <MenuListLink
                                  href={child.url}
                                  size="small"
                                  aria-current={child.url === currentUrl ? 'page' : undefined}
                                  onClick={onNavigate}
                                >
                                  {child.name}
                                </MenuListLink>
                              </li>
                            ) : null,
                          );
                        }
                        return (
                          <MenuListDisclosure
                            key={`sub-${sub.label}-${String(subIndex)}`}
                            label={sub.label}
                            size="small"
                            defaultExpanded={expanded}
                            className="font-bold text-dads-gray-800"
                          >
                            {sub.nodes.map((child) =>
                              child.kind === 'page' ? (
                                <li key={child.url}>
                                  <MenuListLink
                                    href={child.url}
                                    size="small"
                                    aria-current={child.url === currentUrl ? 'page' : undefined}
                                    onClick={onNavigate}
                                  >
                                    {child.name}
                                  </MenuListLink>
                                </li>
                              ) : null,
                            )}
                          </MenuListDisclosure>
                        );
                      })}
                    </MenuList>
                  ) : (
                    <div className="ms-2 border-s border-dads-gray-200 ps-1">
                      <SidebarTree
                        nodes={node.children}
                        currentUrl={currentUrl}
                        defaultExpandAll={defaultExpandAll}
                        onNavigate={onNavigate}
                      />
                    </div>
                  )}
                </li>
              );
            })}
          </MenuList>
        </div>
      ))}
    </div>
  );
}

function DocsToc({ items }: { items: readonly TOCItemType[] }) {
  const tocItems = useMemo(() => buildDadsTocItems(items), [items]);
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<string>('');

  const headingIds = useMemo(
    () =>
      items
        .map((item) => (item.url.startsWith('#') ? item.url.slice(1) : item.url))
        .filter(Boolean),
    [items],
  );

  useEffect(() => {
    if (headingIds.length === 0) return;
    const elements = headingIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const topEntry = visible[0];
        if (topEntry?.target.id) {
          setActiveId(topEntry.target.id);
        }
      },
      { rootMargin: '-88px 0px -65% 0px', threshold: 0 },
    );

    for (const element of elements) observer.observe(element);
    return () => observer.disconnect();
  }, [headingIds]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const links = root.querySelectorAll<HTMLAnchorElement>('a[href^="#"]');
    for (const link of links) {
      const target = decodeURIComponent(link.getAttribute('href')?.slice(1) ?? '');
      if (activeId && target === activeId) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    }
  }, [activeId, tocItems]);

  if (tocItems.length === 0) return null;

  return (
    <div ref={containerRef} className="dads-docs-toc">
      <Toc items={tocItems} heading="このページの目次" level="h2" className="w-full text-sm" />
    </div>
  );
}

export function SiteHeader({
  currentUrl,
  sidebarNodes,
}: {
  currentUrl?: string;
  sidebarNodes?: readonly SidebarNode[];
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const currentNavHref = resolveNavHref(currentUrl);

  const mobileNavigation = (
    <div className="space-y-4">
      <nav aria-label="モバイル主要ナビゲーション">
        <MenuList>
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <MenuListLink
                href={item.href}
                variant="box"
                size="small"
                aria-current={item.href === currentNavHref ? 'page' : undefined}
              >
                {item.label}
              </MenuListLink>
            </li>
          ))}
        </MenuList>
      </nav>
      {sidebarNodes && sidebarNodes.length > 0 && (
        <>
          <Divider color="solid-gray-420" />
          <div className="max-h-[60dvh] overflow-y-auto pe-1">
            <SidebarTree
              nodes={sidebarNodes}
              currentUrl={currentUrl ?? '/docs'}
              defaultExpandAll={false}
            />
          </div>
        </>
      )}
    </div>
  );

  return (
    <>
      <div className="sticky top-0 z-30 border-t-3 border-b border-t-dads-key-900 border-b-dads-gray-300 bg-dads-white/95 backdrop-blur-xs">
        <HeaderContainer
          layout="slim"
          className="mx-auto min-h-16 max-w-360 border-b-0 bg-transparent px-4 sm:px-6"
          brand={
            <Link
              to="/"
              className="flex items-center gap-2.5 text-dads-gray-900 no-underline focus-visible:dads-focus-outline focus-visible:dads-focus-halo"
            >
              <span
                aria-hidden="true"
                className="inline-flex size-7 shrink-0 items-center justify-center rounded bg-dads-key-900 font-mono text-xs font-bold text-dads-white"
              >
                DA
              </span>
              <span className="text-base font-bold tracking-tight whitespace-nowrap">DADS UI</span>
              <span className="hidden text-xs text-dads-gray-600 xl:inline">非公式レジストリ</span>
            </Link>
          }
          persistentItems={
            <Button
              variant="outline"
              size="sm"
              className="gap-2 border-dads-gray-400 bg-dads-gray-50 px-2.5 font-normal text-dads-gray-700 md:hidden"
              onClick={() => setSearchOpen(true)}
            >
              <Search className="size-4" aria-hidden="true" />
              <span className="sr-only">検索を開く</span>
            </Button>
          }
          utilities={
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                className="hidden gap-2 border-dads-gray-400 bg-dads-gray-50 px-3 font-normal text-dads-gray-700 md:inline-flex"
                onClick={() => setSearchOpen(true)}
              >
                <Search className="size-4" aria-hidden="true" />
                <span>検索…</span>
                <kbd className="rounded border border-dads-gray-300 bg-dads-white px-1.5 py-0.5 font-mono text-xs text-dads-gray-600">
                  ⌘K
                </kbd>
              </Button>
              <UtilityLink
                href={catalog.guide}
                target="_blank"
                rel="noreferrer"
                className="text-sm whitespace-nowrap"
              >
                DADS 公式
              </UtilityLink>
            </div>
          }
          mobileNavigation={mobileNavigation}
        >
          <HorizontalMenu
            label="主要ナビゲーション"
            items={NAV_ITEMS}
            {...(currentNavHref ? { currentHref: currentNavHref } : {})}
            className="[&>ul]:flex-nowrap [&>ul]:border-b-0"
          />
        </HeaderContainer>
      </div>
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-dads-gray-300 bg-dads-gray-50">
      <div className="mx-auto flex max-w-360 flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-dads-gray-700 sm:px-6">
        <p className="m-0">
          DADS UI 非公式レジストリ（DADS β {catalog.version} 準拠 / React 19・Vue 3・Tailwind CSS 4）
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <UtilityLink href="/r/registry.json" className="text-sm">
            React レジストリ JSON
          </UtilityLink>
          <UtilityLink href="/r/vue/registry.json" className="text-sm">
            Vue レジストリ JSON
          </UtilityLink>
          <UtilityLink
            href={catalog.guide}
            target="_blank"
            rel="noreferrer"
            className="text-sm"
          >
            デジタル庁デザインシステム公式
          </UtilityLink>
        </div>
      </div>
    </footer>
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

  const pagePosition = page.pagePosition;

  return (
    <div className="flex min-h-dvh flex-col bg-dads-white text-dads-gray-900">
      <a
        href="#docs-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-dads-white focus:px-4 focus:py-2 focus:font-bold focus:text-dads-key-900 focus:dads-focus-outline focus:dads-focus-halo"
      >
        本文へ移動
      </a>

      <SiteHeader currentUrl={page.url} sidebarNodes={page.sidebar} />

      <Drawer
        id="docs-tablet-drawer"
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title="ドキュメント一覧"
        placement="left"
      >
        <div className="py-2">
          <SidebarTree
            nodes={page.sidebar}
            currentUrl={page.url}
            defaultExpandAll={false}
            onNavigate={() => setDrawerOpen(false)}
          />
        </div>
      </Drawer>

      <div className="mx-auto grid w-full max-w-360 flex-1 grid-cols-1 lg:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[17rem_minmax(0,1fr)_15rem]">
        <aside
          aria-label="サイドバーナビゲーション"
          className="hidden border-e border-dads-gray-200 lg:block"
        >
          <div className="sticky top-17.5 max-h-[calc(100dvh-4.5rem)] overflow-y-auto px-3 py-6">
            <SidebarTree nodes={page.sidebar} currentUrl={page.url} defaultExpandAll />
          </div>
        </aside>

        <main id="docs-main" className="min-w-0 px-4 py-8 sm:px-8 lg:px-12">
          <article className="mx-auto max-w-3xl">
            <div className="mb-4 hidden md:flex lg:hidden">
              <HamburgerMenuButton
                expanded={drawerOpen}
                label="ページ一覧"
                aria-controls="docs-tablet-drawer"
                onClick={() => setDrawerOpen(true)}
              />
            </div>

            {ancestors.length > 0 && (
              <div className="mb-4">
                <Breadcrumb ancestors={ancestors} current={page.title} />
              </div>
            )}

            <header className="mb-8 space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <Heading level="h1" size={32} className="m-0 text-dads-gray-900">
                  {page.title}
                </Heading>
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

            {pagePosition && (page.previous || page.next) && (
              <>
                <Divider color="solid-gray-420" className="mt-12 mb-6" />
                <PageNavigation
                  label="前後のページ"
                  variant="outline"
                  page={pagePosition.current}
                  pageCount={pagePosition.total}
                  previousLabel={page.previous ? `前へ：${page.previous.name}` : '前のページ'}
                  nextLabel={page.next ? `次へ：${page.next.name}` : '次のページ'}
                  getHref={(targetPage) =>
                    targetPage < pagePosition.current
                      ? (page.previous?.url ?? '/docs')
                      : (page.next?.url ?? '/docs')
                  }
                  className="justify-between"
                />
              </>
            )}
          </article>
        </main>

        <aside aria-label="目次" className="hidden xl:block">
          <div className="sticky top-17.5 max-h-[calc(100dvh-4.5rem)] overflow-y-auto px-4 py-8">
            <DocsToc items={toc} />
          </div>
        </aside>
      </div>

      <SiteFooter />
    </div>
  );
}
