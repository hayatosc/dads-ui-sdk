import { createFileRoute, notFound } from '@tanstack/react-router';
import browserCollections from 'fumadocs-mdx:collections/browser';
import { ComponentApiContext } from '../../components/component-api';
import { ComponentDirectoryContext } from '../../components/component-directory';
import { ComponentExampleContext } from '../../components/component-showcase';
import { DocsShell } from '../../components/docs-shell';
import { getMDXComponents } from '../../components/mdx-components';
import { getDocPage, type SerializedDocPage } from '../../lib/docs-data';
import { siteUrl } from '../../../../../scripts/site';

const mdxComponents = getMDXComponents();

const clientLoader = browserCollections.docs.createClientLoader({
  id: 'dads-docs',
  component(loaded, props: { page: SerializedDocPage }) {
    const MDX = loaded.default;
    return (
      <ComponentDirectoryContext.Provider value={props.page.components}>
        <ComponentApiContext.Provider value={props.page.api}>
          <ComponentExampleContext.Provider value={props.page.examples}>
            <DocsShell page={props.page} toc={loaded.toc}>
              <MDX components={mdxComponents} />
            </DocsShell>
          </ComponentExampleContext.Provider>
        </ComponentApiContext.Provider>
      </ComponentDirectoryContext.Provider>
    );
  },
});

export const Route = createFileRoute('/docs/$')({
  loader: async ({ params }) => {
    const slugs = (params._splat ?? '').split('/').filter(Boolean);
    const page = await getDocPage({ data: slugs });
    if (!page) throw notFound();
    await clientLoader.preload(page.path);
    return { page };
  },
  head: ({ loaderData }) => {
    const page = loaderData?.page;
    // Without a page the root route's not-found title applies.
    if (!page) return {};
    const title = `${page.title} | DADS UI`;
    const url = `${siteUrl}${page.url}`;
    return {
      meta: [
        { title },
        { property: 'og:title', content: title },
        ...(page.description
          ? [
              { name: 'description', content: page.description },
              { property: 'og:description', content: page.description },
            ]
          : []),
        { property: 'og:url', content: url },
      ],
      links: [
        { rel: 'canonical', href: url },
        {
          rel: 'alternate',
          type: 'text/markdown',
          href: `${siteUrl}${page.url === '/docs' ? '/docs/index' : page.url}.md`,
        },
      ],
    };
  },
  component: DocPage,
});

function DocPage() {
  const { page } = Route.useLoaderData();
  return clientLoader.useContent(page.path, { page });
}
