import { lazy, Suspense, useState } from 'react';
import type { ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import catalog from '@dads-ui/core/catalog.json';
import { Button, ButtonLink } from '@dads-ui/react/button';
import { cn } from './lib/cn';
import '../shared/styles/catalogue.css';

const catalogueFocus = cn(
  '**:focus-visible:outline-4 **:focus-visible:outline-offset-2 **:focus-visible:outline-catalogue-focus **:focus-visible:outline-solid',
  '**:focus-visible:shadow-catalogue-focus',
);

const styles = {
  mast: cn(
    'leading-[1.6] text-catalogue-ink [border-top:.375rem_solid_var(--color-key-900)]',
    'border-b border-catalogue-mast-divider',
    catalogueFocus,
  ),
  catalogue: cn(
    'mx-auto w-[min(72rem,100%-3rem)] leading-[1.6] text-catalogue-ink',
    'dads-in-footer-a:text-dads-key-900 dads-in-footer-a:underline dads-in-footer-a:underline-offset-[.22em]',
    'dads-in-footer:flex dads-in-footer:flex-wrap dads-in-footer:gap-5 dads-in-footer:py-6',
    'dads-in-footer:border-t dads-in-footer:border-catalogue-divider dads-in-footer:text-[.9rem]',
    catalogueFocus,
  ),
  exampleFoot: cn(
    'flex flex-wrap gap-5',
    'border-t border-catalogue-divider leading-[1.6] text-catalogue-ink',
    'mt-8 p-6 text-[.9rem]',
    'dads-in-a:text-dads-key-900 dads-in-a:underline dads-in-a:underline-offset-[.22em]',
    catalogueFocus,
  ),
  exampleFrame: 'p-6 leading-[normal] text-dads-black',
  mastInner: 'mx-auto flex min-h-16 w-[min(72rem,100%-3rem)] items-center gap-[0.7rem]',
  catalogueMark: 'font-catalogue-mark text-[2rem] leading-none font-bold text-dads-key-900',
  mastVersion: 'ms-auto text-[.8rem]',
  intro: cn(
    'grid grid-cols-[minmax(0,1.35fr)_minmax(15rem,.85fr)] items-center gap-[clamp(2rem,6vw,6rem)]',
    'py-[clamp(3rem,7vw,6rem)] [border-bottom:2px_solid_currentColor]',
    'dads-in-h1:text-[clamp(2.5rem,5vw,4.5rem)] dads-in-h1:leading-[1.2] dads-in-h1:font-catalogue-display dads-in-h1:tracking-[-.045em]',
    'dads-in-h1:mx-0 dads-in-h1:my-[1.1rem]',
    '[@media(max-width:45rem)]:grid-cols-[1fr]',
  ),
  eyebrow: cn(
    'flex items-center gap-4 font-catalogue-mono text-xs/normal font-bold',
    'tracking-[.08em] text-dads-key-900',
    'dads-in-span:ms-auto',
    '[[data-catalogue-intro]>div>&_span]:ms-0',
  ),
  sampleCaption: cn(
    'dads-in-code:font-catalogue-mono dads-in-code:text-xs dads-in-code:font-normal',
    'dads-in-code:leading-normal',
    'flex items-baseline justify-between gap-4',
  ),
  count: cn('mx-0 mt-3 mb-6 font-catalogue-mono text-xs/normal font-normal'),
  shelf: cn(
    'dads-in-code:font-catalogue-mono dads-in-code:text-xs dads-in-code:font-normal',
    'dads-in-code:leading-normal',
    'dads-in-h3:flex dads-in-h3:items-baseline dads-in-h3:justify-start dads-in-h3:gap-4 dads-in-h3:font-bold',
    'grid grid-cols-[12rem_1fr] gap-8 py-[1.2rem_2rem]',
    'border-t border-catalogue-shelf-divider',
    'dads-in-h3-small:font-catalogue-mono dads-in-h3-small:text-xs dads-in-h3-small:font-normal',
    'dads-in-h3-small:leading-[normal] dads-in-h3-small:text-catalogue-meta',
    'dads-in-ul:grid dads-in-ul:grid-cols-[repeat(auto-fit,minmax(min(14rem,100%),1fr))] dads-in-ul:gap-x-6',
    'dads-in-li-a:grid dads-in-li-a:px-0 dads-in-li-a:py-[0.65rem]',
    'dads-in-li-a:border-b dads-in-li-a:border-catalogue-row-divider',
    'dads-in-li-a-hover-span:text-dads-key-900 dads-in-li-a-hover-span:underline',
    'dads-in-li-code:text-catalogue-id',
    '[@media(max-width:45rem)]:grid-cols-[1fr] [@media(max-width:45rem)]:gap-2',
  ),
  lead: 'max-w-[39em] leading-[1.9]',
  jump: 'mt-5 inline-block font-bold text-dads-key-900 underline underline-offset-[.22em]',
  specimen: 'border border-solid border-catalogue-specimen-border p-5',
  sampleGrid: cn(
    'my-4 grid place-items-center min-block-44',
    '[background:radial-gradient(var(--catalogue-grid-dot)_1px,transparent_1px)_0_0/.8rem_.8rem,var(--catalogue-grid-background)]',
    '[@media(max-width:45rem)]:min-block-28',
  ),
  sectionHead: cn(
    'flex items-end justify-between gap-4 pt-8',
    'dads-in-h2:text-[2rem] dads-in-h2:font-bold',
    '[@media(max-width:45rem)]:flex-col [@media(max-width:45rem)]:items-start',
  ),
  filter: cn(
    'grid gap-[0.3rem] font-semibold',
    'dads-in-input:border dads-in-input:border-solid dads-in-input:border-catalogue-input-border',
    'dads-in-input:px-3 dads-in-input:py-2',
    'dads-in-input:rounded-[.35rem]',
  ),
  exampleTitle: 'my-[0_1.5rem] text-xl/[normal] font-bold',
  skip: cn(
    'not-focus:absolute not-focus:size-px not-focus:overflow-hidden not-focus:[clip-path:inset(50%)]',
    'focus-visible:shadow-catalogue-focus focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-catalogue-focus focus-visible:outline-solid',
  ),
};

const routes = import.meta.glob<{ default: ComponentType }>('./examples/*.tsx');
const fixtures =
  import.meta.env.MODE === 'e2e'
    ? import.meta.glob<{ default: ComponentType }>('../../tests/fixtures/browser/*.tsx')
    : {};
const id = new URLSearchParams(location.search).get('component');
const current = catalog.components.find((c) => c.id === id);
const load =
  id && (routes[`./examples/${id}.tsx`] ?? fixtures[`../../tests/fixtures/browser/${id}.tsx`]);
const Example = load ? lazy(load) : null;
const BreadcrumbTrail = lazy(() =>
  import('./examples/breadcrumb').then(({ BreadcrumbTrail }) => ({ default: BreadcrumbTrail })),
);
const groups = [
  ['display', '表示・情報'],
  ['forms', '入力・選択'],
  ['interaction', '操作・移動'],
] as const;

function Index() {
  const [filter, setFilter] = useState('');
  const query = filter.trim().toLowerCase();
  const matches = catalog.components.filter((c) => c.label.includes(query) || c.id.includes(query));
  return (
    <>
      <a className={styles.skip} href="#components">
        部品の一覧へ
      </a>
      <header className={styles.mast}>
        <div className={styles.mastInner}>
          <span className={styles.catalogueMark} aria-hidden="true">
            ▤
          </span>
          <strong>DADS 部品帳</strong>
          <span className={styles.mastVersion}>非公式レジストリ</span>
        </div>
      </header>
      <main className={styles.catalogue}>
        <div className={styles.intro} data-catalogue-intro>
          <div>
            <p className={styles.eyebrow}>
              COMPONENT FIELD GUIDE <span>/ 01</span>
            </p>
            <h1>
              アプリで育てる、
              <br />
              DADS の部品帳。
            </h1>
            <p className={styles.lead}>
              必要な部品を選び、コードごと取り込む。デジタル庁デザインシステムを出発点に、アプリの目的に合わせて変更できます。
            </p>
            <nav aria-label="フレームワーク別の部品見本" className="flex flex-wrap gap-x-6">
              <a className={styles.jump} href="#components">
                React の部品を見る <span aria-hidden="true">↓</span>
              </a>
              <a className={styles.jump} href="/vue/">
                Vue の部品見本を見る
              </a>
            </nav>
          </div>
          <aside className={styles.specimen} data-specimen aria-label="部品見本">
            <p className={styles.eyebrow} data-catalogue-eyebrow>
              SPECIMEN <span>001 / {String(catalog.components.length).padStart(3, '0')}</span>
            </p>
            <div className={styles.sampleGrid}>
              <ButtonLink href="?component=button">ボタンを見る</ButtonLink>
            </div>
            <div className={styles.sampleCaption}>
              <strong>ボタン</strong>
              <code>button · solid-fill / md</code>
            </div>
          </aside>
        </div>
        <section id="components" aria-labelledby="index-title">
          <div className={styles.sectionHead}>
            <div>
              <p className={styles.eyebrow}>INDEX</p>
              <h2 id="index-title">部品の一覧</h2>
            </div>
            <label className={styles.filter}>
              部品を検索
              <input
                type="search"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="例：ボタン、button"
              />
            </label>
          </div>
          <p className={styles.count} role="status">
            {matches.length} 件 / 全 {catalog.components.length} 件
          </p>
          {matches.length === 0 && (
            <Button variant="outline" onClick={() => setFilter('')}>
              検索を解除
            </Button>
          )}
          {groups.map(([group, title]) => {
            const items = matches.filter((c) => c.group === group);
            return (
              items.length > 0 && (
                <section key={group} className={styles.shelf} data-catalogue-shelf>
                  <h3>
                    {title}
                    <small>{String(items.length).padStart(2, '0')}</small>
                  </h3>
                  <ul>
                    {items.map((c) => (
                      <li key={c.id}>
                        <a href={`?component=${c.id}`}>
                          <span>{c.label}</span>
                          <code>{c.id}</code>
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )
            );
          })}
        </section>
        <footer>
          <p>DADS β {catalog.version} 対応 · React 19 / Tailwind CSS 4</p>
          <a href="?component=agent-bridge">アプリ内 AI・WebMCP の連携例</a>
          <a href={catalog.guide}>デジタル庁の公式ガイド</a>
        </footer>
      </main>
    </>
  );
}

function Detail() {
  const label =
    current?.label ?? (id === 'agent-bridge' ? '許可制の AI 連携' : '部品が見つかりません');
  return (
    <>
      {id === 'breadcrumb' && (
        <div className="px-6 pt-6">
          <Suspense>
            <BreadcrumbTrail />
          </Suspense>
        </div>
      )}
      <main className={styles.exampleFrame}>
        <h1 className={styles.exampleTitle}>{label}の使用例</h1>
        {Example ? (
          <Suspense
            fallback={
              <p data-example-loading="" aria-busy="true">
                読み込み中…
              </p>
            }
          >
            <Example />
          </Suspense>
        ) : (
          <p>この部品の使用例はありません。</p>
        )}
      </main>
      <footer className={styles.exampleFoot}>
        <a href="/">部品の一覧に戻る</a>
        {current && <a href={`${catalog.guide}${current.id}/`}>公式ガイド：{current.label}</a>}
      </footer>
    </>
  );
}

const container = document.getElementById('root');
if (!container) throw Error('Missing catalogue root');
if (id) document.title = `${current?.label ?? 'AI 連携'} | DADS 部品帳`;
createRoot(container).render(id ? <Detail /> : <Index />);
