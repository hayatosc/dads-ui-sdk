import assert from 'node:assert/strict';
import { test } from 'node:test';
import { carouselView, type CarouselSlide } from '../../packages/core/src/carousel.model';

const slide = (id: string): CarouselSlide => ({
  id,
  src: `${id}.svg`,
  alt: id,
  width: 20,
  height: 10,
});

await test('carouselView accepts one labelled visual or two to six slides', () => {
  const single = slide('cover');
  assert.deepEqual(carouselView([single], null, false), {
    index: 0,
    slide: single,
    next: single,
    previous: single,
    others: [],
  });
  const six = Array.from({ length: 6 }, (_, index) => slide(`slide-${index}`));
  assert.equal(carouselView(six, null, true).others.length, 5);
  for (const [slides, hasHeading] of [
    [[], false],
    [[single], true],
    [[...six, single], false],
  ] as const) {
    assert.throws(() => carouselView(slides, null, hasHeading), {
      name: 'RangeError',
      message: 'Provide 2–6 carousel slides, or one key visual with a region label.',
    });
  }
});
