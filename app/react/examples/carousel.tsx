import { Carousel } from '@dads-ui/react/carousel';
import type { CarouselSlide } from '@dads-ui/react/carousel';

const views = [
  {
    id: 'harbor',
    alt: '港に浮かぶヨット',
    sky: '#cceeff',
    shape:
      '<path fill="#fff" d="m348 40-78 112h78z"/><path fill="#345268" d="M253 159h154l-25 24H275z"/>',
  },
  {
    id: 'bridge',
    alt: '川に架かる赤い橋',
    sky: '#e6f6e8',
    shape:
      '<path fill="none" stroke="#963b36" stroke-width="16" d="M95 158q253-223 506 0M86 158h524"/>',
  },
  {
    id: 'island',
    alt: '水平線に並ぶ緑の島',
    sky: '#ffe8c8',
    shape: '<path fill="#29705b" d="M115 170q94-100 190 0zm230 0q126-164 244 0z"/>',
  },
];
const slides: CarouselSlide[] = views.map(({ id, alt, sky, shape }) => ({
  id,
  alt,
  width: 696,
  height: 232,
  src: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="696" height="232"><rect width="696" height="232" fill="${sky}"/><path fill="#43849b" d="M0 170h696v62H0z"/>${shape}</svg>`)}`,
}));

const guideCover: CarouselSlide = {
  id: 'guide',
  alt: '波と灯台のイラスト：海辺の風景を見る',
  width: 696,
  height: 144,
  href: '#seaside-views',
  src: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="696" height="144"><rect width="696" height="144" fill="#dbeef6"/><path fill="#328198" d="M0 99q76-18 155 0t155 0t155 0t155 0t155 0v60H0z"/><path fill="#fff" d="M320 115l9-75h26l9 75z"/><path fill="#953b38" d="M325 74h34l2 13h-38zm-2-34 19-17 19 17z"/></svg>')}`,
};

export default function Example() {
  return (
    <>
      <Carousel label="海辺の案内" slides={[guideCover]} />
      <div id="seaside-views">
        <Carousel heading="海辺の風景" slides={slides} />
      </div>
    </>
  );
}
