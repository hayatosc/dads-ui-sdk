import { Breadcrumb } from '@dads-ui/react/breadcrumb';
import { Divider } from '@dads-ui/react/divider';
import { Drawer } from '@dads-ui/react/drawer';
import { HamburgerMenuButton } from '@dads-ui/react/hamburger-menu-button';
import { HeaderContainer } from '@dads-ui/react/header-container';
import { Heading } from '@dads-ui/react/heading';
import { HorizontalMenu, type HorizontalMenuLink } from '@dads-ui/react/horizontal-menu';
import { MenuList, MenuListDisclosure, MenuListLink } from '@dads-ui/react/menu-list';
import { Toc, type TocItem } from '@dads-ui/react/toc';
import { UtilityLink } from '@dads-ui/react/utility-link';
import { Link } from '@tanstack/react-router';
import type { TOCItemType } from 'fumadocs-core/toc';
import { Search } from 'lucide-react';
import {
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import catalog from '../../../../packages/core/catalog.json';
import { repoUrl } from '../../../../scripts/site';
import type { SerializedDocPage, SidebarNode } from '../lib/docs-data';
import { SearchDialog } from './search-dialog';

const GROUP_LABELS: Record<'display' | 'forms' | 'interaction', string> = {
  display: '表示・情報',
  forms: '入力・選択',
  interaction: '操作・移動',
};

export const skipLinkClass =
  'sr-only focus:not-sr-only focus:fixed focus:inset-s-2 focus:top-2 focus:z-50 focus:rounded-4 focus:bg-yellow-300 focus:px-4 focus:py-2 focus:font-bold focus:text-blue-1000 focus:dads-focus-halo focus:dads-focus-outline focus:outline-offset-2';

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
            <p className="m-0 px-3 py-1 text-sm font-bold text-solid-gray-600">{group.label}</p>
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
                    <div className="px-3 py-1.5 text-sm font-bold text-solid-gray-700">
                      {node.name}
                    </div>
                  )}
                  {hasGroupedChildren ? (
                    <MenuList indent={0} className="space-y-0.5">
                      {subGroups.map((sub, subIndex) => {
                        const expanded = defaultExpandAll || containsUrl(sub.nodes, currentUrl);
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
                    <div className="ms-2 border-s border-solid-gray-420 ps-1">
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

function DocsToc({
  items,
  border,
}: {
  items: readonly TOCItemType[];
  border?: 'solid' | 'dotted';
}) {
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
    <div ref={containerRef}>
      <Toc
        items={tocItems}
        heading="このページの目次"
        level="h2"
        {...(border ? { border } : {})}
        className="w-full"
      />
    </div>
  );
}

const pagerLinkClass =
  'block rounded-8 border border-solid-gray-420 px-4 py-3 text-solid-gray-900 no-underline hover:bg-solid-gray-50 hover:underline focus-visible:bg-yellow-300 focus-visible:dads-focus-halo focus-visible:dads-focus-outline focus-visible:outline-offset-2';

/** A scrolling navigation that brings the current page's link into view when it mounts. */
function CurrentScroller({
  className,
  children,
  ...props
}: {
  'aria-label': string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    // The mobile menu mounts hidden, so wait until the container first has a size.
    const observer = new ResizeObserver(() => {
      if (container.clientHeight === 0) return;
      observer.disconnect();
      const current = container.querySelector<HTMLElement>('[aria-current="page"]');
      if (!current) return;
      const offset = current.getBoundingClientRect().top - container.getBoundingClientRect().top;
      if (offset < 0 || offset > container.clientHeight - current.offsetHeight) {
        container.scrollTop += offset - container.clientHeight / 3;
      }
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);
  return (
    <nav ref={ref} className={className} {...props}>
      {children}
    </nav>
  );
}

function subscribeNever() {
  return () => {};
}

export function SiteHeader({
  currentUrl,
  sidebarNodes,
}: {
  currentUrl?: string;
  sidebarNodes?: readonly SidebarNode[];
}) {
  const currentNavHref = resolveNavHref(currentUrl);
  const [searchOpen, setSearchOpen] = useState(false);
  const shortcutLabel = useSyncExternalStore(
    subscribeNever,
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K'),
    // The server cannot know the platform; Apple devices switch to ⌘ after hydration.
    () => 'Ctrl K',
  );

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
                aria-current={
                  item.href === currentUrl
                    ? 'page'
                    : item.href === currentNavHref
                      ? 'true'
                      : undefined
                }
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
          <CurrentScroller aria-label="ドキュメント" className="max-h-[55dvh] overflow-y-auto pe-1">
            <SidebarTree
              nodes={sidebarNodes}
              currentUrl={currentUrl ?? '/docs'}
              defaultExpandAll={false}
            />
          </CurrentScroller>
        </>
      )}
    </div>
  );

  return (
    <>
      <div className="sticky top-0 z-30 border-b border-solid-gray-420 bg-white">
        <HeaderContainer
          layout="slim"
          className="mx-auto min-h-14 max-w-360 border-b-0 bg-transparent px-4 sm:px-6 md:min-h-16"
          brand={
            <Link
              to="/"
              className="flex items-baseline gap-2 text-solid-gray-900 no-underline focus-visible:rounded-4 focus-visible:bg-yellow-300 focus-visible:dads-focus-halo focus-visible:dads-focus-outline focus-visible:outline-offset-2"
            >
              <span className="text-base font-bold tracking-tight whitespace-nowrap">DADS UI</span>
              <span className="hidden text-sm font-normal text-solid-gray-600 lg:inline">
                β {catalog.version}
              </span>
            </Link>
          }
          persistentItems={
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-6 border-0 bg-transparent px-2.5 text-sm font-normal text-solid-gray-800 hover:bg-solid-gray-50 focus-visible:bg-yellow-300 focus-visible:dads-focus-halo focus-visible:dads-focus-outline focus-visible:outline-offset-2 md:hidden"
            >
              <Search className="size-4" aria-hidden="true" />
              <span className="dads-text-box-trim">検索</span>
            </button>
          }
          utilities={
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-keyshortcuts="Control+K Meta+K"
                className="hidden min-h-10 items-center gap-2 rounded-6 border border-solid-gray-420 bg-white px-3 text-sm font-normal text-solid-gray-700 hover:bg-solid-gray-50 focus-visible:dads-focus-halo focus-visible:dads-focus-outline focus-visible:outline-offset-2 md:inline-flex"
              >
                <Search className="size-4 text-solid-gray-600" aria-hidden="true" />
                <span className="dads-text-box-trim">検索</span>
                <kbd
                  aria-hidden="true"
                  className="rounded-4 border border-solid-gray-420 bg-solid-gray-50 px-1.5 py-0.5 font-mono text-oln-14N-100 text-solid-gray-700 dads-text-box-trim"
                >
                  {shortcutLabel}
                </kbd>
              </button>
              <UtilityLink
                href={catalog.guide}
                target="_blank"
                rel="noreferrer"
                className="text-sm whitespace-nowrap"
              >
                DADS 公式
              </UtilityLink>
              <UtilityLink
                href={repoUrl}
                target="_blank"
                rel="noreferrer"
                className="text-sm whitespace-nowrap"
              >
                GitHub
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
    <footer className="mt-16 border-t border-solid-gray-420 bg-white">
      <div className="mx-auto flex max-w-360 flex-col gap-4 px-5 py-8 text-sm text-solid-gray-700 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-6">
        <p className="m-0">
          デジタル庁が提供するものではない非公式プロジェクトです。DADS UI 非公式レジストリ（DADS β{' '}
          {catalog.version} / React 19・Vue 3・Tailwind CSS v4）
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <UtilityLink href="/r/react/registry.json" className="text-sm">
            React レジストリ JSON
          </UtilityLink>
          <UtilityLink href="/r/vue/registry.json" className="text-sm">
            Vue レジストリ JSON
          </UtilityLink>
          <UtilityLink href="/llms.txt" className="text-sm">
            llms.txt
          </UtilityLink>
          <UtilityLink href={repoUrl} target="_blank" rel="noreferrer" className="text-sm">
            GitHub
          </UtilityLink>
          <UtilityLink href={catalog.guide} target="_blank" rel="noreferrer" className="text-sm">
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

  return (
    <div className="flex min-h-dvh flex-col bg-white dads-component-defaults text-solid-gray-800">
      <a href="#docs-main" className={skipLinkClass}>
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
        <nav aria-label="ドキュメント" className="py-2">
          <SidebarTree
            nodes={page.sidebar}
            currentUrl={page.url}
            defaultExpandAll={false}
            onNavigate={() => setDrawerOpen(false)}
          />
        </nav>
      </Drawer>

      <div className="mx-auto grid w-full max-w-360 flex-1 grid-cols-1 lg:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[17rem_minmax(0,1fr)_14rem]">
        <div className="hidden border-e border-solid-gray-420 lg:block">
          <CurrentScroller
            aria-label="ドキュメント"
            className="sticky top-17 max-h-[calc(100dvh-4.25rem)] overflow-y-auto px-3 py-6"
          >
            <SidebarTree nodes={page.sidebar} currentUrl={page.url} defaultExpandAll />
          </CurrentScroller>
        </div>

        <main id="docs-main" className="min-w-0 px-5 py-6 sm:p-8 lg:px-10">
          <article className="mx-auto max-w-2xl">
            <div className="mb-4 hidden md:flex lg:hidden">
              <HamburgerMenuButton
                expanded={drawerOpen}
                label="ドキュメント一覧"
                aria-controls="docs-tablet-drawer"
                onClick={() => setDrawerOpen(true)}
              />
            </div>

            {ancestors.length > 0 && (
              <div className="mb-4">
                <Breadcrumb ancestors={ancestors} current={page.title} />
              </div>
            )}

            <header className="mb-6 space-y-2.5 sm:mb-8">
              {(page.group || page.componentId) && (
                <p className="m-0 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-solid-gray-600">
                  {page.group && <span>{GROUP_LABELS[page.group]}</span>}
                  {page.group && page.componentId && <span aria-hidden="true">/</span>}
                  {page.componentId && <code className="font-mono">{page.componentId}</code>}
                </p>
              )}
              <Heading level="h1" size={32}>
                {page.title}
              </Heading>
              {page.description && (
                <p className="m-0 max-w-[68ch] text-std-16N-170 text-solid-gray-700">
                  {page.description}
                </p>
              )}
            </header>

            {toc.length > 0 && (
              <div className="mb-6 xl:hidden">
                <DocsToc items={toc} border="dotted" />
              </div>
            )}

            <div className="space-y-6">{children}</div>

            {(page.previous || page.next) && (
              <nav
                aria-label="前後のページ"
                className="mt-12 grid gap-3 border-t border-solid-gray-420 pt-6 sm:grid-cols-2"
              >
                {page.previous && (
                  <a href={page.previous.url} className={pagerLinkClass}>
                    <span className="block text-sm text-solid-gray-600">前へ</span>
                    <span className="block font-bold">{page.previous.name}</span>
                  </a>
                )}
                {page.next && (
                  <a
                    href={page.next.url}
                    className={`${pagerLinkClass} sm:col-start-2 sm:text-end`}
                  >
                    <span className="block text-sm text-solid-gray-600">次へ</span>
                    <span className="block font-bold">{page.next.name}</span>
                  </a>
                )}
              </nav>
            )}
          </article>
        </main>

        {toc.length > 0 && (
          <div className="hidden xl:block">
            <div className="sticky top-17 max-h-[calc(100dvh-4.25rem)] overflow-y-auto px-4 py-8">
              <DocsToc items={toc} />
            </div>
          </div>
        )}
      </div>

      <SiteFooter />
    </div>
  );
}
