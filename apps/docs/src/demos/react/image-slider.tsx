'use client';

import { ImageSlider } from '@dads-ui/react/image-slider';
import type { CarouselSlide } from '@dads-ui/react/carousel';

function buildGallerySvg(background: string, accent: string, title: string, caption: string) {
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="576" height="240" viewBox="0 0 576 240">` +
      `<rect width="576" height="240" fill="${background}"/>` +
      `<rect x="36" y="32" width="504" height="176" rx="12" fill="#ffffff" stroke="${accent}" stroke-width="2"/>` +
      `<rect x="64" y="60" width="96" height="10" rx="5" fill="${accent}"/>` +
      `<text x="64" y="116" fill="#1a1a1c" font-family="sans-serif" font-size="24" font-weight="700">${title}</text>` +
      `<text x="64" y="152" fill="#4d4d4d" font-family="sans-serif" font-size="15">${caption}</text>` +
      `</svg>`,
  )}`;
}

const facilityImages: readonly CarouselSlide[] = [
  {
    id: 'entrance',
    alt: '新庁舎 南側エントランスとバリアフリースロープ',
    width: 576,
    height: 240,
    src: buildGallerySvg(
      '#e8f1fe',
      '#0017c1',
      '南側エントランス',
      '車いすやベビーカーでも利用しやすい緩やかなスロープ',
    ),
  },
  {
    id: 'atrium',
    alt: '吹き抜けの市民交流アトリウムと待合スペース',
    width: 576,
    height: 240,
    src: buildGallerySvg(
      '#e6f5ec',
      '#197a4b',
      '市民交流アトリウム',
      '自然光を取り入れた開放的な待合・展示スペース',
    ),
  },
  {
    id: 'library',
    alt: '庁舎併設の行政資料コーナーと閲覧席',
    width: 576,
    height: 240,
    src: buildGallerySvg(
      '#f2f2f2',
      '#4d4d4d',
      '行政資料コーナー',
      '統計資料や計画書を自由に閲覧できるコーナー',
    ),
  },
];

export default function ImageSliderDemo() {
  return <ImageSlider heading="新庁舎の施設写真" headingAs="h2" images={facilityImages} />;
}
