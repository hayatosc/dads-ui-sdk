import { createServerFn } from '@tanstack/react-start';
import { getBreadcrumbItems } from 'fumadocs-core/breadcrumb';
import { findNeighbour } from 'fumadocs-core/page-tree';
import type { Node as TreeNode } from 'fumadocs-core/page-tree';
import type { SearchIndexEntry } from './search';
import { source } from './source';

export type SidebarNode =
  | { kind: 'separator'; label: string }
  | { kind: 'page'; name: string; url: string }
  | { kind: 'folder'; name: string; url?: string; children: SidebarNode[] };

export interface ComponentDirectoryEntry {
  id: string;
  label: string;
  group: 'display' | 'forms' | 'interaction';
  description: string;
  url: string;
}

export interface SerializedDocPage {
  slugs: string[];
  url: string;
  path: string;
  title: string;
  description?: string;
  componentId?: string;
  group?: 'display' | 'forms' | 'interaction';
  guideUrl?: string;
  breadcrumbs: { label: string; url?: string }[];
  previous?: { name: string; url: string };
  next?: { name: string; url: string };
  pagePosition?: { current: number; total: number };
  sidebar: SidebarNode[];
  components: ComponentDirectoryEntry[];
}

const GROUP_LABELS: Record<'display' | 'forms' | 'interaction', string> = {
  display: '表示・情報',
  forms: '入力・選択',
  interaction: '操作・移動',
};

function labelOf(node: unknown): string {
  if (typeof node === 'string') return node;
  if (typeof node === 'number') return String(node);
  return '';
}

function serializeNodes(nodes: readonly TreeNode[]): SidebarNode[] {
  const result: SidebarNode[] = [];
  for (const node of nodes) {
    if (node.type === 'separator') {
      const label = labelOf(node.name);
      if (label) result.push({ kind: 'separator', label });
      continue;
    }
    if (node.type === 'page') {
      result.push({ kind: 'page', name: labelOf(node.name), url: node.url });
      continue;
    }
    if (node.type === 'folder') {
      const entry: SidebarNode = {
        kind: 'folder',
        name: labelOf(node.name),
        children: serializeNodes(node.children),
      };
      if (node.index) {
        entry.url = node.index.url;
      }
      result.push(entry);
    }
  }
  return result;
}

function flattenTreeUrls(nodes: readonly TreeNode[]): string[] {
  const urls: string[] = [];
  for (const node of nodes) {
    if (node.type === 'page') {
      urls.push(node.url);
    } else if (node.type === 'folder') {
      if (node.index) urls.push(node.index.url);
      urls.push(...flattenTreeUrls(node.children));
    }
  }
  return urls;
}

function collectComponentEntries(): ComponentDirectoryEntry[] {
  const entries: ComponentDirectoryEntry[] = [];
  for (const page of source.getPages()) {
    const { componentId, group, title, description } = page.data;
    if (componentId && group) {
      entries.push({
        id: componentId,
        label: title,
        group,
        description: description ?? '',
        url: page.url,
      });
    }
  }
  return entries.sort((a, b) => a.id.localeCompare(b.id, 'en'));
}

export const getComponentDirectory = createServerFn({ method: 'GET' }).handler(
  async (): Promise<ComponentDirectoryEntry[]> => collectComponentEntries(),
);

// structuredData keeps MDX components as tags; they are markup, not words to search.
function plainText(content: string): string {
  return content
    .replace(/<\/?[A-Z][^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const getSearchEntries = createServerFn({ method: 'GET' }).handler(
  async (): Promise<SearchIndexEntry[]> => {
    const entries: SearchIndexEntry[] = [];
    for (const page of source.getPages()) {
      const { title, description, componentId, group, structuredData } = page.data;
      const category = group
        ? GROUP_LABELS[group]
        : page.url.startsWith('/docs/components')
          ? 'コンポーネント'
          : 'ガイド';
      const keywords: string[] = [];
      if (componentId) keywords.push(componentId);
      if (group) keywords.push(group);
      const body = structuredData.contents.map((content) => plainText(content.content)).join(' ');
      entries.push({
        title,
        url: page.url,
        category,
        text: [description ?? '', body].join(' '),
        ...(description ? { description } : {}),
        keywords,
      });
      for (const heading of structuredData.headings) {
        const text = structuredData.contents
          .filter((content) => content.heading === heading.id)
          .map((content) => plainText(content.content))
          .join(' ')
          .trim();
        entries.push({
          title: heading.content,
          url: `${page.url}#${heading.id}`,
          page: title,
          category,
          text,
          keywords: [],
        });
      }
    }
    return entries;
  },
);

export const getDocPage = createServerFn({ method: 'GET' })
  .validator((slugs: string[]) => slugs)
  .handler(async ({ data: slugs }): Promise<SerializedDocPage | null> => {
    const page = source.getPage(slugs);
    if (!page) return null;

    const tree = source.getPageTree();
    const rawCrumbs = getBreadcrumbItems(page.url, tree, {
      includeRoot: { url: '/docs' },
      includePage: true,
    });
    const breadcrumbs = rawCrumbs
      .map((item) => {
        const label = labelOf(item.name);
        if (!label) return null;
        return item.url ? { label, url: item.url } : { label };
      })
      .filter((item): item is { label: string; url?: string } => item !== null);

    const neighbour = findNeighbour(tree, page.url);
    const orderedUrls = flattenTreeUrls(tree.children);
    const pageIndex = orderedUrls.indexOf(page.url);
    const data = page.data;
    const response: SerializedDocPage = {
      slugs: page.slugs,
      url: page.url,
      path: page.path,
      title: data.title,
      breadcrumbs,
      sidebar: serializeNodes(tree.children),
      components: page.url === '/docs/components' ? collectComponentEntries() : [],
    };
    if (pageIndex >= 0 && orderedUrls.length > 1) {
      response.pagePosition = { current: pageIndex + 1, total: orderedUrls.length };
    }
    if (data.description !== undefined) response.description = data.description;
    if (data.componentId !== undefined) response.componentId = data.componentId;
    if (data.group !== undefined) response.group = data.group;
    if (data.guideUrl !== undefined) response.guideUrl = data.guideUrl;
    if (neighbour.previous) {
      response.previous = {
        name: labelOf(neighbour.previous.name),
        url: neighbour.previous.url,
      };
    }
    if (neighbour.next) {
      response.next = {
        name: labelOf(neighbour.next.name),
        url: neighbour.next.url,
      };
    }
    return response;
  });
