import { createFileRoute, notFound } from '@tanstack/react-router';
import browserCollections from 'fumadocs-mdx:collections/browser';
import { ComponentDirectoryContext } from '../../components/component-directory';
import { DocsShell } from '../../components/docs-shell';
import { getMDXComponents } from '../../components/mdx-components';
import { getDocPage, type SerializedDocPage } from '../../lib/docs-data';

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
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData
          ? `${loaderData.page.title} | DADS UI`
          : 'ドキュメント | DADS UI',
      },
      ...(loaderData?.page.description
        ? [{ name: 'description', content: loaderData.page.description }]
        : []),
    ],
  }),
  component: DocPage,
});

function DocPage() {
  const { page } = Route.useLoaderData();
  const Content = clientLoader.getComponent(page.path);
  return <Content page={page} />;
}
