import { ButtonLink } from '@dads-ui/react/button';
import { ChipLabel } from '@dads-ui/react/chip-label';
import { Divider } from '@dads-ui/react/divider';
import { Heading } from '@dads-ui/react/heading';
import { createFileRoute } from '@tanstack/react-router';
import catalog from '../../../../packages/core/catalog.json';
import { ComponentDirectory } from '../components/component-directory';
import { ComponentShowcase } from '../components/component-showcase';
import { SiteFooter, SiteHeader } from '../components/docs-shell';
import { InstallCommand } from '../components/install-command';
import { getComponentDirectory } from '../lib/docs-data';

export const Route = createFileRoute('/')({
  loader: async () => {
    const components = await getComponentDirectory();
    return { components };
  },
  component: HomePage,
});

function HomePage() {
  const { components } = Route.useLoaderData();
  return (
    <div className="flex min-h-dvh flex-col bg-dads-white text-dads-gray-900">
      <a
        href="#home-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-dads-white focus:px-4 focus:py-2 focus:font-bold focus:text-dads-key-900 focus:dads-focus-outline focus:dads-focus-halo"
      >
        本文へ移動
      </a>

      <SiteHeader currentUrl="/" />

      <main id="home-main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:py-16">
        <section className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-12">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <ChipLabel variant="outlined" color="blue">
                {`DADS β ${catalog.version}`}
              </ChipLabel>
              <ChipLabel variant="outlined" color="gray">
                React 19 / Vue 3
              </ChipLabel>
              <ChipLabel variant="outlined" color="gray">
                Tailwind CSS 4
              </ChipLabel>
            </div>

            <Heading level="h1" size={36} className="m-0 text-[1.75rem] text-dads-gray-900 sm:text-4xl">
              ソースコードごと取り込む
              <br />
              DADS コンポーネント
            </Heading>

            <p className="m-0 max-w-[54ch] text-base leading-relaxed text-dads-gray-700 sm:text-lg">
              必要なコンポーネントだけを選び、自分のリポジトリへコピーして使えます。React と Vue で共通のトークンと Tailwind レシピを共有し、アクセシビリティまで検証しています。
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
              <p className="mb-2 text-sm font-bold text-dads-gray-900">
                CLI で取り込む（ボタンの例）
              </p>
              <InstallCommand id="button" />
            </div>
          </div>

          <div className="min-w-0">
            <div className="rounded-xl border border-dads-gray-300 bg-dads-white p-4 sm:p-5">
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <Heading level="h2" size={18} className="m-0 text-dads-gray-900">
                  ライブプレビュー：ボタン
                </Heading>
                <span className="font-mono text-xs text-dads-gray-600">button</span>
              </div>
              <ComponentShowcase id="button" label="ボタン" />
            </div>
          </div>
        </section>

        <Divider color="solid-gray-420" className="my-14" />

        <section aria-labelledby="home-directory-heading" className="space-y-4">
          <div className="space-y-2">
            <Heading
              level="h2"
              size={28}
              id="home-directory-heading"
              className="m-0 text-dads-gray-900"
            >
              コンポーネント一覧
            </Heading>
            <p className="m-0 max-w-[65ch] text-sm text-dads-gray-700 sm:text-base">
              全コンポーネントについて、React と Vue のライブプレビュー、ソースコード、CLI コマンド、アクセシビリティ検証項目を確認できます。
            </p>
          </div>
          <ComponentDirectory items={components} headingLevel="h3" />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
