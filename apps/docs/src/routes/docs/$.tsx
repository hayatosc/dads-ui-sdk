import { createFileRoute, notFound } from '@tanstack/react-router';
import browserCollections from 'fumadocs-mdx:collections/browser';
import { ComponentDirectoryContext } from '../../components/component-directory';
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
        <DocsShell page={props.page} toc={loaded.toc}>
          <MDX components={mdxComponents} />
        </DocsShell>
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
    const title = page ? `${page.title} | DADS UI` : 'ドキュメント | DADS UI';
    const url = page ? `${siteUrl}${page.url}` : undefined;
    return {
      meta: [
        { title },
        { property: 'og:title', content: title },
        ...(page?.description
          ? [
              { name: 'description', content: page.description },
              { property: 'og:description', content: page.description },
            ]
          : []),
        ...(url ? [{ property: 'og:url', content: url }] : []),
      ],
      links: url
        ? [
            { rel: 'canonical', href: url },
            {
              rel: 'alternate',
              type: 'text/markdown',
              href: `${siteUrl}${page?.url === '/docs' ? '/docs/index' : page?.url}.md`,
            },
          ]
        : [],
    };
  },
  component: DocPage,
});

function DocPage() {
  const { page } = Route.useLoaderData();
  return clientLoader.useContent(page.path, { page });
}
