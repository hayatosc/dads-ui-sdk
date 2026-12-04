import { ButtonLink } from '@dads-ui/react/button';
import { ChipLabel } from '@dads-ui/react/chip-label';
import { Divider } from '@dads-ui/react/divider';
import { createFileRoute } from '@tanstack/react-router';
import catalog from '../../../../packages/core/catalog.json';
import { ComponentDirectory } from '../components/component-directory';
import { ComponentShowcase } from '../components/component-showcase';
import { SiteHeader } from '../components/docs-shell';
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
    <div className="min-h-dvh bg-dads-white text-dads-gray-900">
      <a
        href="#home-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-dads-white focus:px-4 focus:py-2 focus:font-bold focus:text-dads-key-900 focus:dads-focus-outline focus:dads-focus-halo"
      >
        本文へ移動
      </a>

      <SiteHeader />

      <main id="home-main" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <section className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12">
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

            <h1 className="m-0 text-3xl leading-[1.25] font-bold tracking-tight text-dads-gray-900 sm:text-4xl">
              コードごと取り込む、
              <br />
              DADS コンポーネント。
            </h1>

            <p className="m-0 max-w-[54ch] text-base leading-relaxed text-dads-gray-700 sm:text-lg">
              必要なコンポーネントだけを選び、ソースコードとして自分のリポジトリに所有できます。React と Vue の両方で同じトークン・Tailwind レシピ・アクセシビリティ検証を共有しています。
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <ButtonLink href="/docs/components" variant="solid-fill" size="md">
                コンポーネントを見る（全 {components.length} 件）
              </ButtonLink>
              <ButtonLink href="/docs/installation" variant="outline" size="md">
                導入手順を読む
              </ButtonLink>
            </div>

            <div className="pt-2">
              <p className="mb-2 text-sm font-bold text-dads-gray-900">
                CLI でそのまま取り込む（ボタンの例）
              </p>
              <InstallCommand id="button" />
            </div>
          </div>

          <div className="min-w-0">
            <div className="rounded-xl border border-dads-gray-300 bg-dads-white p-4 sm:p-5">
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <h2 className="m-0 text-base font-bold text-dads-gray-900">
                  ライブプレビュー：ボタン
                </h2>
                <span className="font-mono text-xs text-dads-gray-600">button</span>
              </div>
              <ComponentShowcase id="button" label="ボタン" />
            </div>
          </div>
        </section>

        <Divider color="solid-gray-420" className="my-14" />

        <section aria-labelledby="home-directory-heading" className="space-y-4">
          <div className="space-y-2">
            <h2
              id="home-directory-heading"
              className="m-0 text-2xl font-bold text-dads-gray-900 sm:text-3xl"
            >
              コンポーネント一覧
            </h2>
            <p className="m-0 max-w-[65ch] text-sm text-dads-gray-700 sm:text-base">
              すべてのコンポーネントで React / Vue のライブプレビュー、ソースコード、CLI インストールコマンド、アクセシビリティ検証項目を確認できます。
            </p>
          </div>
          <ComponentDirectory items={components} />
        </section>
      </main>

      <footer className="mt-16 border-t border-dads-gray-300 bg-dads-gray-50">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-dads-gray-700 sm:px-6">
          <p className="m-0">
            DADS UI 非公式レジストリ（DADS β {catalog.version} 対応 / React 19・Vue 3・Tailwind CSS 4）
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href="/r/registry.json"
              className="text-dads-key-900 underline underline-offset-4 hover:text-dads-blue-1000"
            >
              React レジストリ JSON
            </a>
            <a
              href="/r/vue/registry.json"
              className="text-dads-key-900 underline underline-offset-4 hover:text-dads-blue-1000"
            >
              Vue レジストリ JSON
            </a>
            <a
              href={catalog.guide}
              target="_blank"
              rel="noreferrer"
              className="text-dads-key-900 underline underline-offset-4 hover:text-dads-blue-1000"
            >
              デジタル庁デザインシステム公式
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
