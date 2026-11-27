'use client';

import { cn } from 'cn';
import { isComposing } from '@ui-sdk/core';
import { createTabsController, Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import { useId, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { Disclosure } from './disclosure';
import './dads-theme.css';

const styles = {
  root: 'dads-carousel @container block data-[layout=responsive]:[container-name:dads-carousel-wide]',
  single: 'dads-carousel__single relative w-fit max-w-full',
  inner: [
    'dads-carousel__inner',
    'relative z-0 box-border max-w-256 text-dads-gray-800 font-normal text-base',
    'leading-[1.7] font-dads tracking-[0.02em]',
    '@min-[64rem]/dads-carousel-wide:pr-12 @min-[64rem]/dads-carousel-wide:pl-12',
  ].join(' '),
  heading: [
    'dads-carousel__heading',
    'mt-0 mb-4 text-xl leading-normal font-bold tracking-[0.02em]',
    'min-[30rem]:text-2xl',
    'lg:text-[2rem] lg:tracking-[0.01em]',
  ].join(' '),
  number: [
    'dads-carousel__number',
    'm-0 flex justify-center items-center box-border size-8 border border-solid',
    'border-dads-gray-800 rounded-[50%] bg-dads-white pt-0 pb-0.5',
    'px-0 text-dads-gray-800 [font-family:inherit] text-base font-bold leading-none',
    '[font-style:inherit] tracking-[0.02em]',
    'aria-current:bg-dads-gray-800 aria-current:text-dads-white',
    'aria-current:[box-shadow:0_0_0_2px_var(--color-neutral-white)]',
    'aria-current:[outline:1px_solid_var(--color-neutral-solid-gray-800)] aria-current:outline-offset-2',
    'aria-selected:bg-dads-gray-800 aria-selected:text-dads-white',
    'aria-selected:[box-shadow:0_0_0_2px_var(--color-neutral-white)]',
    'aria-selected:[outline:1px_solid_var(--color-neutral-solid-gray-800)] aria-selected:outline-offset-2',
  ].join(' '),
  panelSet: [
    'dads-carousel__panel-set',
    `grid [grid-template:'main'_auto_/_auto]`,
    '@min-[64rem]/dads-carousel-wide:-mr-12 @min-[64rem]/dads-carousel-wide:-ml-12',
    `@min-[64rem]/dads-carousel-wide:[grid-template:'number_main_next_.'_auto_/_3rem_3fr_1fr_3rem]`,
    'before:[grid-area:number] before:justify-self-center before:hidden',
    `before:[border-right:1px_solid_var(--color-neutral-black)] before:h-full before:content-['']`,
    String.raw`@min-[64rem]/dads-carousel-wide:[.dads-carousel:has(.dads-carousel\_\_others[open])_&::before]:block`,
  ].join(' '),
  panelNumber: [
    'dads-carousel__panel-number',
    '[grid-area:number] justify-self-center hidden',
    String.raw`@min-[64rem]/dads-carousel-wide:[.dads-carousel:has(.dads-carousel\_\_others[open])_&]:flex`,
  ].join(' '),
  mainBg: [
    'dads-carousel__main-bg',
    'relative -z-1 [grid-area:main] overflow-clip',
    '[&>div]:absolute [&>div]:[inset:-50%_0] [&>div]:flex [&>div]:flex-col [&>div]:items-center',
    '[&>div]:[filter:blur(25px)] [&>div]:[transform:translate3d(0,0,0)]',
    '[&>div_img]:w-auto [&>div_img]:h-[200%]',
    '[&>div::after]:absolute [&>div::after]:inset-0 [&>div::after]:bg-dads-white',
    `[&>div::after]:mix-blend-soft-light [&>div::after]:content-['']`,
  ].join(' '),
  main: 'dads-carousel__main [grid-area:main] relative min-w-0',
  mainLink: [
    'dads-carousel__main-link',
    'block',
    '[@media(hover:hover)]:[&:any-link:hover:not(:focus-visible)]:[outline:0.25rem_solid_var(--color-key-900)]',
    '[@media(hover:hover)]:[&:any-link:hover:not(:focus-visible)]:-outline-offset-2',
    '[@media(hover:hover)]:[&:any-link:hover:not(:focus-visible)::after]:absolute',
    '[@media(hover:hover)]:[&:any-link:hover:not(:focus-visible)::after]:inset-0.5',
    '[@media(hover:hover)]:[&:any-link:hover:not(:focus-visible)::after]:[box-shadow:inset_0_0_0_0.125rem_var(--color-neutral-white)]',
    '[@media(hover:hover)]:[&:any-link:hover:not(:focus-visible)::after]:pointer-events-none',
    `[@media(hover:hover)]:[&:any-link:hover:not(:focus-visible)::after]:content-['']`,
    'focus-visible:overflow-hidden focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)]',
    'focus-visible:-outline-offset-2 focus-visible:rounded-lg',
    'focus-visible:after:absolute focus-visible:after:inset-0.5',
    'focus-visible:after:[box-shadow:inset_0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    'focus-visible:after:rounded-md focus-visible:after:pointer-events-none',
    `focus-visible:after:content-['']`,
  ].join(' '),
  imageContainer: [
    'dads-carousel__image-container',
    'grid place-content-center h-full rounded-[inherit] [outline:2px_solid_var(--color-neutral-black)]',
    '-outline-offset-2',
    '[&_img]:block [&_img]:w-auto [&_img]:max-w-full [&_img]:h-auto',
  ].join(' '),
  nextBg: [
    'dads-carousel__next-bg',
    'relative -z-1 hidden [grid-area:next] overflow-clip',
    '[&>div]:absolute [&>div]:[inset:-50%_0] [&>div]:flex [&>div]:flex-col [&>div]:items-center',
    '[&>div]:[filter:blur(25px)] [&>div]:[transform:translate3d(0,0,0)]',
    '[&>div_img]:w-auto [&>div_img]:h-[200%] [&>div_img]:max-w-none',
    '[&>div::after]:absolute [&>div::after]:inset-0 [&>div::after]:bg-dads-white',
    `[&>div::after]:mix-blend-soft-light [&>div::after]:content-['']`,
    '@min-[64rem]/dads-carousel-wide:block',
    String.raw`@min-[64rem]/dads-carousel-wide:[.dads-carousel:has(.dads-carousel\_\_others[open])_&]:hidden`,
  ].join(' '),
  next: [
    'dads-carousel__next',
    '[grid-area:next] m-0 hidden min-w-0 border border-solid border-dads-gray-420',
    '[border-left-width:0] p-6',
    '@min-[64rem]/dads-carousel-wide:block',
    '[&>button]:relative [&>button]:border [&>button]:border-solid',
    '[&>button]:border-dads-gray-420 [&>button]:bg-dads-white [&>button]:p-0',
    '[&>button]:text-inherit [&>button]:[font-family:inherit] [&>button]:[font-size:inherit]',
    '[&>button]:[font-weight:inherit] [&>button]:leading-[inherit] [&>button]:[font-style:inherit]',
    '[&>button]:text-left [&>button]:underline [&>button]:decoration-1',
    '[&>button]:underline-offset-3 [&>button]:cursor-pointer [&>button]:touch-manipulation',
    '[@media(hover:hover)]:[&>button:hover]:[outline:0.25rem_solid_var(--color-key-900)]',
    '[@media(hover:hover)]:[&>button:hover]:-outline-offset-1',
    '[@media(hover:hover)]:[&>button:hover]:decoration-3',
    '[@media(hover:hover)]:[&>button:hover:not(:focus-visible)::after]:absolute',
    '[@media(hover:hover)]:[&>button:hover:not(:focus-visible)::after]:inset-0',
    '[@media(hover:hover)]:[&>button:hover:not(:focus-visible)::after]:[box-shadow:inset_0_0_0_0.125rem_var(--color-neutral-white)]',
    '[@media(hover:hover)]:[&>button:hover:not(:focus-visible)::after]:pointer-events-none',
    `[@media(hover:hover)]:[&>button:hover:not(:focus-visible)::after]:content-['']`,
    '[&>button:focus-visible]:[outline:0.25rem_solid_var(--color-neutral-black)]',
    '[&>button:focus-visible]:outline-offset-2 [&>button:focus-visible]:rounded-sm',
    '[&>button:focus-visible]:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    String.raw`@min-[64rem]/dads-carousel-wide:[.dads-carousel:has(.dads-carousel\_\_others[open])_&]:hidden`,
  ].join(' '),
  nextImageContainer: 'dads-carousel__next-image-container [&_img]:block [&_img]:w-auto [&_img]:max-w-full [&_img]:h-auto',
  nextImageLabel: [
    'dads-carousel__next-image-label',
    'block [border-top:1px_solid_var(--color-neutral-solid-gray-420)] p-4 font-bold text-base leading-[1.7]',
    'tracking-[0.02em] [text-decoration-thickness:inherit]',
  ].join(' '),
  controls: [
    'dads-carousel__controls',
    'flex items-center gap-x-5 py-3 px-0 flex-wrap gap-y-3',
    '@min-[64rem]/dads-carousel-wide:gap-x-8',
    String.raw`[.dads-carousel:has(.dads-carousel\_\_others[open])_&]:pb-14`,
  ].join(' '),
  others: [
    'dads-carousel__others',
    '[&[open]]:flex-1',
    String.raw`[&_.dads-disclosure\_\_summary]:rounded-lg [&_.dads-disclosure\_\_summary]:border`,
    String.raw`[&_.dads-disclosure\_\_summary]:border-solid`,
    String.raw`[&_.dads-disclosure\_\_summary]:border-dads-gray-600`,
    String.raw`[&_.dads-disclosure\_\_summary]:bg-dads-white [&_.dads-disclosure\_\_summary]:py-2`,
    String.raw`[&_.dads-disclosure\_\_summary]:px-3 [&_.dads-disclosure\_\_summary]:cursor-pointer`,
    String.raw`[&>.dads-disclosure\_\_content]:mt-3 [&>.dads-disclosure\_\_content]:mb-0`,
    String.raw`[&>.dads-disclosure\_\_content]:mx-0 [&>.dads-disclosure\_\_content]:pl-0`,
    String.raw`[&>.dads-disclosure\_\_content>ul]:grid [&>.dads-disclosure\_\_content>ul]:gap-y-6`,
    String.raw`[&>.dads-disclosure\_\_content>ul]:m-0 [&>.dads-disclosure\_\_content>ul]:p-0`,
    String.raw`[&>.dads-disclosure\_\_content>ul]:list-none`,
    'min-w-0',
    String.raw`[&>.dads-disclosure\_\_summary]:min-h-11`,
  ].join(' '),
  steps: [
    'dads-carousel__steps',
    'hidden',
    '@min-[64rem]/dads-carousel-wide:flex',
    String.raw`@min-[64rem]/dads-carousel-wide:[.dads-carousel:has(.dads-carousel\_\_others[open])_&]:hidden`,
  ].join(' '),
  stepNav: [
    'dads-carousel__step-nav',
    'relative m-0 flex justify-end gap-x-4 p-0 list-none',
    '[&>span]:relative [&>span]:shrink-0',
    '[&>span:not(:last-child)::before]:absolute [&>span:not(:last-child)::before]:top-1/2',
    '[&>span:not(:last-child)::before]:left-full [&>span:not(:last-child)::before]:w-4',
    '[&>span:not(:last-child)::before]:[border-bottom:1px_solid_var(--color-neutral-solid-gray-800)]',
    `[&>span:not(:last-child)::before]:content-['']`,
  ].join(' '),
  step: [
    'dads-carousel__step',
    'relative',
    '[&:not([aria-selected=true])]:underline [&:not([aria-selected=true])]:decoration-1',
    '[&:not([aria-selected=true])]:underline-offset-3',
    `after:absolute after:-inset-1.75 after:content-['']`,
    '[@media(hover:hover)]:[&:not([aria-selected=true]):hover]:[outline:0.125rem_solid]',
    '[@media(hover:hover)]:[&:not([aria-selected=true]):hover]:decoration-3',
    '[@media(hover:hover)]:[&:not([aria-selected=true]):hover]:cursor-pointer',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
  ].join(' '),
  pageNav: [
    'dads-carousel__page-nav',
    'shrink-0 relative m-0 flex justify-end items-center gap-x-3 p-0',
    '@min-[64rem]/dads-carousel-wide:hidden',
    '[&>button]:relative [&>button]:flex [&>button]:justify-center [&>button]:items-center [&>button]:w-6',
    '[&>button]:h-6 [&>button]:border [&>button]:border-solid [&>button]:border-dads-key-1000',
    '[&>button]:rounded-[50%] [&>button]:bg-dads-white [&>button]:p-0',
    '[&>button]:text-dads-key-1000 [&>button]:cursor-pointer',
    '[&>button::after]:absolute [&>button::after]:inset-[-100%] [&>button::after]:m-auto',
    `[&>button::after]:w-11 [&>button::after]:h-11 [&>button::after]:content-['']`,
    '[@media(hover:hover)]:[&>button:hover]:[outline:0.125rem_solid]',
    '[@media(hover:hover)]:[&>button:hover]:bg-dads-key-200',
    '[&>button:active]:bg-dads-key-300 [&>button:active]:text-dads-key-1200',
    '[&>button:focus-visible]:[outline:0.25rem_solid_var(--color-neutral-black)]',
    '[&>button:focus-visible]:outline-offset-2',
    '[&>button:focus-visible]:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    '[&>span]:[text-box-trim:trim-both] [&>span]:[text-box-edge:cap_alphabetic]',
    String.raw`[.dads-carousel:has(.dads-carousel\_\_others[open])_&]:hidden`,
  ].join(' '),
  tabPanels: [
    'dads-carousel__tab-panels',
    'hidden',
    String.raw`@min-[64rem]/dads-carousel-wide:[.dads-carousel:not(:has(.dads-carousel\_\_others[open]))_&]:block`,
  ].join(' '),
  plainSlide: [
    'dads-carousel__plain-slide',
    String.raw`@min-[64rem]/dads-carousel-wide:[.dads-carousel:not(:has(.dads-carousel\_\_others[open]))_&]:hidden`,
  ].join(' '),
  tabPanel: [
    'dads-carousel__tab-panel',
    'focus-visible:[outline:4px_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:[box-shadow:0_0_0_2px_var(--color-primitive-yellow-300)]',
  ].join(' '),
};

export type CarouselSlide = {
  id: string;
  src: string;
  srcSet?: string;
  alt: string;
  width: number;
  height: number;
  href?: string;
};

export type CarouselProps = {
  slides: readonly CarouselSlide[];
  className?: string;
  layout?: 'responsive' | 'narrow';
  headingAs?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
} & ({ heading: string; label?: never } | { heading?: never; label: string });

function SlideImage({ slide, decorative = false }: { slide: CarouselSlide; decorative?: boolean }) {
  return <img src={slide.src} srcSet={slide.srcSet} width={slide.width} height={slide.height} alt={decorative ? '' : slide.alt} draggable={false} />;
}

function SlideContent({ slide, index }: { slide: CarouselSlide; index?: number }) {
  const image = (
    <span className={styles.imageContainer}>
      {index !== undefined && <span className="sr-only">スライド{index + 1}</span>}
      <SlideImage slide={slide} />
    </span>
  );
  return slide.href
    ? <a className={styles.mainLink} href={slide.href} draggable={false}>{image}</a>
    : image;
}

function Background({ slide, area }: { slide: CarouselSlide; area: 'main' | 'next' }) {
  return <div className={area === 'main' ? styles.mainBg : styles.nextBg} aria-hidden="true"><div><SlideImage slide={slide} decorative /></div></div>;
}

function SlidePanel({ slide, index, current = false, children }: { slide: CarouselSlide; index: number; current?: boolean; children?: ReactNode }) {
  return (
    <>
      <span className={cn(styles.number, styles.panelNumber)} aria-current={current} aria-hidden="true">{index + 1}</span>
      <div className={styles.main} aria-live={current ? 'polite' : undefined} aria-atomic={current || undefined}>
        {children ?? <SlideContent slide={slide} index={index} />}
      </div>
      <Background area="main" slide={slide} />
    </>
  );
}

function PageButton({ direction, onClick }: { direction: 'previous' | 'next'; onClick: () => void }) {
  const previous = direction === 'previous';
  return (
    <button type="button" aria-label={previous ? '前のスライド' : '次のスライド'} onClick={onClick}>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path d={previous ? 'm5.27 8 5.33-5.33-.93-.94L3.4 8l6.27 6.27.93-.94L5.27 8Z' : 'm6 1.73-.93.94L10.4 8l-5.33 5.33.93.94L12.27 8 6 1.73Z'} fill="currentColor" />
      </svg>
    </button>
  );
}

/** Use 2–6 slides with unique IDs. A single key visual needs a region label instead of a heading. */
export function Carousel({ slides, layout = 'responsive', heading, headingAs: Heading = 'h2', label, className = '' }: CarouselProps) {
  const headingId = useId();
  const [controller] = useState(() => createTabsController<string>());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const index = Math.max(0, slides.findIndex((slide) => slide.id === selectedId));
  const slide = slides[index];
  const next = slides[(index + 1) % slides.length];
  const previous = slides[(index - 1 + slides.length) % slides.length];
  if (!slide || !next || !previous || slides.length > 6 || (slides.length === 1 && heading !== undefined)) {
    throw new RangeError('Provide 2–6 carousel slides, or one key visual with a region label.');
  }
  if (slides.length === 1) {
    return <section className={cn(styles.single, className)} aria-label={label}><SlideContent slide={slide} /></section>;
  }
  const responsive = layout === 'responsive';
  const others = slides.slice(index + 1).concat(slides.slice(0, index));

  // SDK tabs handle the horizontal axis; DADS also accepts Up/Down on its numbered markers.
  function moveVertically(event: KeyboardEvent<HTMLButtonElement>, from: number) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    if (event.target !== event.currentTarget || event.defaultPrevented || isComposing(event.nativeEvent) || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const to = (from + (event.key === 'ArrowDown' ? 1 : -1) + slides.length) % slides.length;
    const destination = slides[to];
    const marker = event.currentTarget.closest('[role="tablist"]')?.querySelectorAll<HTMLButtonElement>('button[role="tab"]')[to];
    if (!destination || !marker) return;
    event.preventDefault();
    marker.focus();
    controller.select(destination.id, { reason: 'list-navigation', event: event.nativeEvent });
  }

  const body = (
    <>
      <div className={styles.panelSet}>
        <SlidePanel slide={slide} index={index} current>
          <div key={slide.id} className={styles.plainSlide}><SlideContent index={index} slide={slide} /></div>
          {responsive && <div className={styles.tabPanels}>
            {slides.map((item, i) => (
              <TabsPanel key={item.id} className={styles.tabPanel} value={item.id} keepMounted>
                <SlideContent slide={item} index={i} />
              </TabsPanel>
            ))}
          </div>}
        </SlidePanel>
        {responsive && (
          <>
            <div className={styles.next}>
              <button type="button" onClick={() => setSelectedId(next.id)}>
                <span className={styles.nextImageContainer}><SlideImage slide={next} decorative /></span>
                <span className={styles.nextImageLabel}>次のスライド</span>
              </button>
            </div>
            <Background area="next" slide={next} />
          </>
        )}
      </div>
      <div className={styles.controls}>
        {responsive && <div className={styles.steps}>
          <TabsList className={styles.stepNav} aria-label="スライド選択">
            {slides.map((item, i) => (
              <span key={item.id} role="presentation">
                <TabsTab className={cn(styles.step, styles.number)} aria-label={`スライド${i + 1}`} value={item.id} onKeyDown={event => moveVertically(event, i)}>{i + 1}</TabsTab>
              </span>
            ))}
          </TabsList>
        </div>}
        <div className={styles.pageNav}>
          <PageButton direction="previous" onClick={() => setSelectedId(previous.id)} />
          <span>{index + 1} / {slides.length}</span>
          <PageButton direction="next" onClick={() => setSelectedId(next.id)} />
        </div>
        <Disclosure className={styles.others} summary="すべてのスライド">
          <ul>
            {others.map((item, offset) => (
              <li key={item.id} className={styles.panelSet}>
                <SlidePanel slide={item} index={(index + offset + 1) % slides.length} />
              </li>
            ))}
          </ul>
        </Disclosure>
      </div>
    </>
  );
  return (
    <section className={cn(styles.root, className)} data-layout={layout} aria-label={label} aria-labelledby={heading !== undefined ? headingId : undefined}>
      <div className={styles.inner}>
        {heading !== undefined && <Heading className={styles.heading} id={headingId}>{heading}</Heading>}
        {responsive ? <Tabs controller={controller} value={slide.id} onValueChange={setSelectedId}>{body}</Tabs> : body}
      </div>
    </section>
  );
}
