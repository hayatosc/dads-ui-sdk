import { lazy, Suspense, useState } from 'react';
import type { ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import catalog from '@dads-ui/core/catalog.json';
import { Button, ButtonLink } from '@dads-ui/react/button';
import './style.css';

const styles = {
  mast: [
    'mast',
    'text-[#1a1a1a] leading-[1.6] [border-top:.375rem_solid_var(--color-key-900)]',
    '[border-bottom:1px_solid_#d8dadc]',
    '[&_:focus-visible]:[outline:4px_solid_#151515] [&_:focus-visible]:outline-offset-2',
    '[&_:focus-visible]:[box-shadow:0_0_0_2px_#ffd43d]',
  ].join(' '),
  catalogue: [
    'catalogue',
    'text-[#1a1a1a] leading-[1.6] w-[min(72rem,100%_-_3rem)] mx-auto',
    '[&_footer_a]:text-dads-key-900 [&_footer_a]:underline [&_footer_a]:underline-offset-[.22em]',
    '[&_footer]:flex [&_footer]:flex-wrap [&_footer]:gap-5 [&_footer]:[border-top:1px_solid_#bfc4ca]',
    '[&_footer]:py-6 [&_footer]:text-[.9rem]',
    '[&_:focus-visible]:[outline:4px_solid_#151515] [&_:focus-visible]:outline-offset-2',
    '[&_:focus-visible]:[box-shadow:0_0_0_2px_#ffd43d]',
  ].join(' '),
  exampleFoot: [
    'example-foot',
    'text-[#1a1a1a] leading-[1.6] flex flex-wrap gap-5 [border-top:1px_solid_#bfc4ca] py-6',
    'text-[.9rem] p-6 mt-8',
    '[&_a]:text-dads-key-900 [&_a]:underline [&_a]:underline-offset-[.22em]',
    '[&_:focus-visible]:[outline:4px_solid_#151515] [&_:focus-visible]:outline-offset-2',
    '[&_:focus-visible]:[box-shadow:0_0_0_2px_#ffd43d]',
  ].join(' '),
  exampleFrame: 'example-frame text-dads-black leading-[normal] p-6',
  mastInner:
    'mast-inner w-[min(72rem,100%_-_3rem)] mx-auto flex items-center gap-[0.7rem] min-h-16',
  catalogueMark:
    'catalogue-mark [font-family:monospace] text-[2rem] font-bold leading-none text-dads-key-900',
  mastVersion: 'mast-version ms-auto text-[.8rem]',
  intro: [
    'intro',
    'grid grid-cols-[minmax(0,1.35fr)_minmax(15rem,.85fr)] items-center gap-[clamp(2rem,6vw,6rem)]',
    'py-[clamp(3rem,7vw,6rem)] [border-bottom:2px_solid_currentColor]',
    '[&_h1]:text-[clamp(2.5rem,5vw,4.5rem)] [&_h1]:leading-[1.2] [&_h1]:font-[750] [&_h1]:tracking-[-.045em]',
    '[&_h1]:my-[1.1rem] [&_h1]:mx-0',
    '[@media(max-width:45rem)]:grid-cols-[1fr]',
  ].join(' '),
  eyebrow: [
    'eyebrow',
    '[font-family:ui-monospace,monospace] text-xs font-bold leading-normal flex items-center gap-4',
    'text-dads-key-900 tracking-[.08em]',
    '[&_span]:ms-auto',
    '[.intro>div>&_span]:ms-0',
  ].join(' '),
  sampleCaption: [
    'sample-caption',
    '[&_code]:[font-family:ui-monospace,monospace] [&_code]:text-xs [&_code]:font-normal',
    '[&_code]:leading-normal',
    'flex justify-between items-baseline gap-4',
  ].join(' '),
  count: [
    'count',
    '[font-family:ui-monospace,monospace] text-xs font-normal leading-normal mt-3 mb-6 mx-0',
  ].join(' '),
  shelf: [
    'shelf',
    '[&_code]:[font-family:ui-monospace,monospace] [&_code]:text-xs [&_code]:font-normal',
    '[&_code]:leading-normal',
    '[&_h3]:flex [&_h3]:justify-start [&_h3]:items-baseline [&_h3]:gap-4 [&_h3]:font-bold',
    'grid grid-cols-[12rem_1fr] gap-8 [border-top:1px_solid_#bac0c7] [padding-block:1.2rem_2rem]',
    '[&_h3_small]:[font-family:ui-monospace,monospace] [&_h3_small]:text-xs [&_h3_small]:font-normal',
    '[&_h3_small]:leading-[normal] [&_h3_small]:text-[#48515d]',
    '[&_ul]:grid [&_ul]:grid-cols-[repeat(auto-fit,minmax(min(14rem,100%),1fr))] [&_ul]:gap-x-6',
    '[&_li_a]:grid [&_li_a]:py-[0.65rem] [&_li_a]:px-0 [&_li_a]:[border-bottom:1px_solid_#e0e4e8]',
    '[&_li_a:hover_span]:text-dads-key-900 [&_li_a:hover_span]:underline',
    '[&_li_code]:text-[#4a5360]',
    '[@media(max-width:45rem)]:grid-cols-[1fr] [@media(max-width:45rem)]:gap-2',
  ].join(' '),
  lead: 'lead max-w-[39em] leading-[1.9]',
  jump: 'jump text-dads-key-900 underline underline-offset-[.22em] inline-block mt-5 font-bold',
  specimen: 'specimen border border-solid border-[#adb4bc] p-5',
  sampleGrid: [
    'sample-grid',
    'grid place-items-center [min-block-size:11rem] my-4',
    '[background:radial-gradient(#b8c5d5_1px,transparent_1px)_0_0_/_.8rem_.8rem,#f5f8fc]',
    '[@media(max-width:45rem)]:[min-block-size:7rem]',
  ].join(' '),
  sectionHead: [
    'section-head',
    'flex justify-between items-end gap-4 pt-8',
    '[&_h2]:text-[2rem] [&_h2]:font-bold',
    '[@media(max-width:45rem)]:items-start [@media(max-width:45rem)]:flex-col',
  ].join(' '),
  filter: [
    'filter',
    'grid font-semibold gap-[0.3rem]',
    '[&_input]:py-2 [&_input]:px-3 [&_input]:border [&_input]:border-solid [&_input]:border-[#62666c]',
    '[&_input]:rounded-[.35rem]',
  ].join(' '),
  exampleTitle: 'example-title text-xl/[normal] font-bold [margin-block:0_1.5rem]',
  skip: [
    'skip',
    '[&:not(:focus)]:absolute [&:not(:focus)]:[clip-path:inset(50%)] [&:not(:focus)]:w-px [&:not(:focus)]:h-px',
    '[&:not(:focus)]:overflow-hidden',
    'focus-visible:[outline:4px_solid_#151515] focus-visible:outline-offset-2',
    'focus-visible:[box-shadow:0_0_0_2px_#ffd43d]',
  ].join(' '),
};

const routes = import.meta.glob<{ default: ComponentType }>('../examples/*.tsx');
const fixtures =
  import.meta.env.MODE === 'e2e'
    ? import.meta.glob<{ default: ComponentType }>('../tests/fixtures/browser/*.tsx')
    : {};
const id = new URLSearchParams(location.search).get('component');
const current = catalog.components.find((c) => c.id === id);
const load =
  id && (routes[`../examples/${id}.tsx`] ?? fixtures[`../tests/fixtures/browser/${id}.tsx`]);
const Example = load ? lazy(load) : null;
const BreadcrumbTrail = lazy(() =>
  import('../examples/breadcrumb').then(({ BreadcrumbTrail }) => ({ default: BreadcrumbTrail })),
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
        <div className={styles.intro}>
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
          <aside className={styles.specimen} aria-label="部品見本">
            <p className={styles.eyebrow}>
              SPECIMEN <span>001 / 049</span>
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
                <section key={group} className={styles.shelf}>
                  <h3>
                    {title}
                    <small>{String(items.length).padStart(2, '0')}</small>
                  </h3>
                  <ul>
                    {items.map((c) => (
                      <li key={c.id}>
                        <a href={`?component=${c.id}`}>
                          <span>
                            {c.label}
                            {c.deprecated && <small>（非推奨）</small>}
                          </span>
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
              <p className="example-loading" aria-busy="true">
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
