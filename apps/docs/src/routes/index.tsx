import { ButtonLink } from '@dads-ui/react/button';
import { Divider } from '@dads-ui/react/divider';
import { Heading } from '@dads-ui/react/heading';
import { createFileRoute } from '@tanstack/react-router';
import catalog from '../../../../packages/core/catalog.json';
import { ComponentDirectory } from '../components/component-directory';
import { SiteFooter, SiteHeader, skipLinkClass } from '../components/docs-shell';
import { InstallCommand } from '../components/install-command';
import { getComponentDirectory } from '../lib/docs-data';
import { siteUrl } from '../../../../scripts/site';

const homeTitle = 'DADS UI | 非公式 React / Vue コンポーネントレジストリ';
const homeDescription =
  'デジタル庁デザインシステム（DADS）準拠のコンポーネントを React / Vue プロジェクトへソースコードごと取り込める非公式レジストリ。';

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { property: 'og:title', content: homeTitle },
      { property: 'og:description', content: homeDescription },
      { property: 'og:url', content: `${siteUrl}/` },
    ],
    links: [{ rel: 'canonical', href: `${siteUrl}/` }],
  }),
  loader: async () => {
    const components = await getComponentDirectory();
    return { components };
  },
  component: HomePage,
});

function HomePage() {
  const { components } = Route.useLoaderData();
  return (
    <div className="flex min-h-dvh flex-col bg-white dads-component-defaults text-solid-gray-800">
      <a href="#home-main" className={skipLinkClass}>
        本文へ移動
      </a>

      <SiteHeader currentUrl="/" />

      <main id="home-main" className="mx-auto w-full max-w-5xl flex-1 px-5 py-10 sm:px-6 lg:py-14">
        <section className="max-w-3xl space-y-6">
          <p className="m-0 text-sm text-solid-gray-600">
            デジタル庁デザインシステム β {catalog.version} 非公式レジストリ（React 19 / Vue 3 /
            Tailwind CSS v4）
          </p>

          <Heading level="h1" size={32} className="m-0 text-solid-gray-900">
            ソースコードごと取り込む
            <br />
            DADS コンポーネント
          </Heading>

          <p className="m-0 max-w-[60ch] text-std-16N-170 text-solid-gray-700">
            必要なコンポーネントだけを選び、自分のリポジトリへコピーして使えます。React と Vue
            で共通のデザイントークンと Tailwind レシピを共有し、アクセシビリティまで検証しています。
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <ButtonLink href="/docs/components" variant="solid-fill" size="md">
              コンポーネント一覧（全 {components.length} 件）
            </ButtonLink>
            <ButtonLink href="/docs/installation" variant="outline" size="md">
              導入手順を読む
            </ButtonLink>
          </div>

          <div className="pt-2">
            <p className="mb-2 text-sm font-bold text-solid-gray-900">
              1. プロジェクトを初期化する（Tailwind CSS v4 の Vite アプリで 1 回だけ）
            </p>
            <InstallCommand init />
            <p className="mt-5 mb-2 text-sm font-bold text-solid-gray-900">
              2. コンポーネントを追加する（ボタンの例）
            </p>
            <InstallCommand id="button" />
          </div>
        </section>

        <Divider color="solid-gray-420" className="my-12" />

        <section aria-labelledby="home-directory-heading" className="space-y-4">
          <div className="space-y-2">
            <Heading
              level="h2"
              size={28}
              id="home-directory-heading"
              className="m-0 text-solid-gray-900"
            >
              コンポーネント一覧
            </Heading>
            <p className="m-0 max-w-[65ch] text-dns-14N-130 leading-170 text-solid-gray-700 sm:text-std-16N-170">
              全コンポーネントについて、React と Vue のライブプレビュー、ソースコード、CLI
              コマンド、アクセシビリティ検証項目を確認できます。
            </p>
          </div>
          <ComponentDirectory items={components} headingLevel="h3" />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
