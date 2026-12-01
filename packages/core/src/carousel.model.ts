export type CarouselSlide = {
  id: string;
  src: string;
  srcSet?: string;
  alt: string;
  width: number;
  height: number;
  href?: string;
};

export function wrapCarouselIndex(index: number, length: number) {
  return ((index % length) + length) % length;
}

export function carouselMarkerTarget(index: number, count: number, key: string) {
  if (key !== 'ArrowDown' && key !== 'ArrowUp') return undefined;
  return wrapCarouselIndex(index + (key === 'ArrowDown' ? 1 : -1), count);
}

export function carouselView(
  slides: readonly CarouselSlide[],
  selectedId: string | null,
  hasHeading: boolean,
) {
  const index = Math.max(
    0,
    slides.findIndex((slide) => slide.id === selectedId),
  );
  const slide = slides[index];
  const next = slides[wrapCarouselIndex(index + 1, slides.length)];
  const previous = slides[wrapCarouselIndex(index - 1, slides.length)];
  if (!slide || !next || !previous || slides.length > 6 || (slides.length === 1 && hasHeading)) {
    throw new RangeError('Provide 2–6 carousel slides, or one key visual with a region label.');
  }
  return {
    index,
    slide,
    next,
    previous,
    others: slides.slice(index + 1).concat(slides.slice(0, index)),
  };
}
