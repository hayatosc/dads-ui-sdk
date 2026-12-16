import { ButtonLink } from '@dads-ui/react/button';
import { Heading } from '@dads-ui/react/heading';
import {
  createRootRoute,
  HeadContent,
  isNotFound,
  Outlet,
  rootRouteId,
  Scripts,
} from '@tanstack/react-router';
import { SiteFooter, SiteHeader, skipLinkClass } from '../components/docs-shell';
import type { ReactNode } from 'react';
import appCss from '../styles/app.css?url';
import { siteUrl } from '../../../../scripts/site';

// A URL no route matches leaves the root as the only match; a loader's notFound() marks its match.
function isNotFoundPage(matches: readonly { routeId: string; status: string; error: unknown }[]) {
  return (
    matches.at(-1)?.routeId === rootRouteId ||
    matches.some((match) => match.status === 'notFound' || isNotFound(match.error))
  );
}

export const Route = createRootRoute({
  head: ({ matches }) => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'theme-color', content: '#ffffff' },
      ...(isNotFoundPage(matches)
        ? [{ title: 'ページが見つかりません | DADS UI' }, { name: 'robots', content: 'noindex' }]
        : [{ title: 'DADS UI | 非公式 React / Vue コンポーネントレジストリ' }]),
      {
        name: 'description',
        content:
          'デジタル庁デザインシステム（DADS）準拠のコンポーネントを React / Vue プロジェクトへソースコードごと取り込める非公式レジストリ。',
      },
      { property: 'og:site_name', content: 'DADS UI' },
      { property: 'og:type', content: 'website' },
      { property: 'og:locale', content: 'ja_JP' },
      { property: 'og:image', content: `${siteUrl}/og.png` },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      {
        property: 'og:image:alt',
        content: 'DADS UI：ソースコードごと取り込む DADS コンポーネント',
      },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700&family=Noto+Sans+Mono:wght@400;700&display=swap',
      },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  component: RootComponent,
  notFoundComponent: NotFound,
});

function RootComponent() {
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-white dads-component-defaults text-solid-gray-800">
      <a href="#not-found-main" className={skipLinkClass}>
        本文へ移動
      </a>
      <SiteHeader />
      <main
        id="not-found-main"
        className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-5 py-14 sm:px-6"
      >
        <Heading level="h1" size={32} className="m-0 text-solid-gray-900">
          ページが見つかりません
        </Heading>
        <p className="m-0 text-std-16N-170">
          URL
          が変わったか、ページが削除された可能性があります。コンポーネントはサイト上部の検索からも探せます。
        </p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/" variant="solid-fill" size="md">
            トップへ戻る
          </ButtonLink>
          <ButtonLink href="/docs/components" variant="outline" size="md">
            コンポーネント一覧
          </ButtonLink>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
