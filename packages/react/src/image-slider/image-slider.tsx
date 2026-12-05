'use client';

import { Carousel } from '../carousel';
import type { CarouselProps, CarouselSlide } from '../carousel';

import '@dads-ui/styles/theme.css';

export type ImageSliderProps = Pick<CarouselProps, 'className' | 'headingAs'> & {
  heading: string;
  images: readonly CarouselSlide[];
};

/** A titled gallery of 2–6 images, using the narrow carousel layout at every width. */
export function ImageSlider({ images, ...props }: ImageSliderProps) {
  return <Carousel {...props} layout="narrow" slides={images} />;
}
