import { ImageSlider } from '@dads-ui/react/image-slider';

const images = (
  [
    ['赤', 'red'],
    ['青', 'blue'],
    ['黄', 'yellow'],
    ['緑', 'green'],
    ['紫', 'purple'],
    ['橙', 'orange'],
  ] as const
).map(([label, color]) => ({
  id: color,
  alt: `色見本：${label}`,
  width: 64,
  height: 32,
  src: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="32"><rect width="64" height="32" fill="${color}"/></svg>`)}`,
}));

export default function ImageSliderFixture() {
  return (
    <>
      <ImageSlider heading="2色の見本" images={images.slice(0, 2)} />
      <ImageSlider heading="6色の見本" images={images} />
    </>
  );
}
