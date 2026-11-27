'use client';

import { cn } from 'cn';
import { isComposing } from '@ui-sdk/core';
import { createTabsController, Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import { useId, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { Disclosure } from './disclosure';
import { styles, parts } from '@dads-ui/styles/carousel';
import '@dads-ui/styles/theme.css';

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
  return (
    <img
      src={slide.src}
      srcSet={slide.srcSet}
      width={slide.width}
      height={slide.height}
      alt={decorative ? '' : slide.alt}
      draggable={false}
    />
  );
}

function SlideContent({ slide, index }: { slide: CarouselSlide; index?: number }) {
  const image = (
    <span className={styles.imageContainer}>
      {index !== undefined && <span className={parts.span}>スライド{index + 1}</span>}
      <SlideImage slide={slide} />
    </span>
  );
  return slide.href ? (
    <a className={styles.mainLink} href={slide.href} draggable={false}>
      {image}
    </a>
  ) : (
    image
  );
}

function Background({ slide, area }: { slide: CarouselSlide; area: 'main' | 'next' }) {
  return (
    <div className={area === 'main' ? styles.mainBg : styles.nextBg} aria-hidden="true">
      <div>
        <SlideImage slide={slide} decorative />
      </div>
    </div>
  );
}

function SlidePanel({
  slide,
  index,
  current = false,
  children,
}: {
  slide: CarouselSlide;
  index: number;
  current?: boolean;
  children?: ReactNode;
}) {
  return (
    <>
      <span
        className={cn(styles.number, styles.panelNumber)}
        aria-current={current}
        aria-hidden="true"
      >
        {index + 1}
      </span>
      <div
        className={styles.main}
        aria-live={current ? 'polite' : undefined}
        aria-atomic={current || undefined}
      >
        {children ?? <SlideContent slide={slide} index={index} />}
      </div>
      <Background area="main" slide={slide} />
    </>
  );
}

function PageButton({
  direction,
  onClick,
}: {
  direction: 'previous' | 'next';
  onClick: () => void;
}) {
  const previous = direction === 'previous';
  return (
    <button type="button" aria-label={previous ? '前のスライド' : '次のスライド'} onClick={onClick}>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path
          d={
            previous
              ? 'm5.27 8 5.33-5.33-.93-.94L3.4 8l6.27 6.27.93-.94L5.27 8Z'
              : 'm6 1.73-.93.94L10.4 8l-5.33 5.33.93.94L12.27 8 6 1.73Z'
          }
          fill="currentColor"
        />
      </svg>
    </button>
  );
}

/** Use 2–6 slides with unique IDs. A single key visual needs a region label instead of a heading. */
export function Carousel({
  slides,
  layout = 'responsive',
  heading,
  headingAs: Heading = 'h2',
  label,
  className = '',
}: CarouselProps) {
  const headingId = useId();
  const [controller] = useState(() => createTabsController<string>());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const index = Math.max(
    0,
    slides.findIndex((slide) => slide.id === selectedId),
  );
  const slide = slides[index];
  const next = slides[(index + 1) % slides.length];
  const previous = slides[(index - 1 + slides.length) % slides.length];
  if (
    !slide ||
    !next ||
    !previous ||
    slides.length > 6 ||
    (slides.length === 1 && heading !== undefined)
  ) {
    throw new RangeError('Provide 2–6 carousel slides, or one key visual with a region label.');
  }
  if (slides.length === 1) {
    return (
      <section className={cn(styles.single, className)} aria-label={label}>
        <SlideContent slide={slide} />
      </section>
    );
  }
  const responsive = layout === 'responsive';
  const others = slides.slice(index + 1).concat(slides.slice(0, index));

  // SDK tabs handle the horizontal axis; DADS also accepts Up/Down on its numbered markers.
  function moveVertically(event: KeyboardEvent<HTMLButtonElement>, from: number) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    if (
      event.target !== event.currentTarget ||
      event.defaultPrevented ||
      isComposing(event.nativeEvent) ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return;
    const to = (from + (event.key === 'ArrowDown' ? 1 : -1) + slides.length) % slides.length;
    const destination = slides[to];
    const marker = event.currentTarget
      .closest('[role="tablist"]')
      ?.querySelectorAll<HTMLButtonElement>('button[role="tab"]')[to];
    if (!destination || !marker) return;
    event.preventDefault();
    marker.focus();
    controller.select(destination.id, { reason: 'list-navigation', event: event.nativeEvent });
  }

  const body = (
    <>
      <div className={styles.panelSet}>
        <SlidePanel slide={slide} index={index} current>
          <div key={slide.id} className={styles.plainSlide}>
            <SlideContent index={index} slide={slide} />
          </div>
          {responsive && (
            <div className={styles.tabPanels}>
              {slides.map((item, i) => (
                <TabsPanel key={item.id} className={styles.tabPanel} value={item.id} keepMounted>
                  <SlideContent slide={item} index={i} />
                </TabsPanel>
              ))}
            </div>
          )}
        </SlidePanel>
        {responsive && (
          <>
            <div className={styles.next}>
              <button type="button" onClick={() => setSelectedId(next.id)}>
                <span className={styles.nextImageContainer}>
                  <SlideImage slide={next} decorative />
                </span>
                <span className={styles.nextImageLabel}>次のスライド</span>
              </button>
            </div>
            <Background area="next" slide={next} />
          </>
        )}
      </div>
      <div className={styles.controls}>
        {responsive && (
          <div className={styles.steps}>
            <TabsList className={styles.stepNav} aria-label="スライド選択">
              {slides.map((item, i) => (
                <span key={item.id} role="presentation">
                  <TabsTab
                    className={cn(styles.step, styles.number)}
                    aria-label={`スライド${i + 1}`}
                    value={item.id}
                    onKeyDown={(event) => moveVertically(event, i)}
                  >
                    {i + 1}
                  </TabsTab>
                </span>
              ))}
            </TabsList>
          </div>
        )}
        <div className={styles.pageNav}>
          <PageButton direction="previous" onClick={() => setSelectedId(previous.id)} />
          <span>
            {index + 1} / {slides.length}
          </span>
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
    <section
      className={cn(styles.root, className)}
      data-layout={layout}
      aria-label={label}
      aria-labelledby={heading !== undefined ? headingId : undefined}
    >
      <div className={styles.inner}>
        {heading !== undefined && (
          <Heading className={styles.heading} id={headingId}>
            {heading}
          </Heading>
        )}
        {responsive ? (
          <Tabs controller={controller} value={slide.id} onValueChange={setSelectedId}>
            {body}
          </Tabs>
        ) : (
          body
        )}
      </div>
    </section>
  );
}
