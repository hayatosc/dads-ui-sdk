<script setup lang="ts">
import ImageSlider, { type CarouselSlide } from '@dads-ui/vue/image-slider';

const flowers = [
  { id: 'pink', alt: '公園の花壇に咲く桃色の花', color: '#d67c94' },
  { id: 'yellow', alt: '公園の花壇に咲く黄色の花', color: '#efbd42' },
  { id: 'blue', alt: '公園の花壇に咲く青色の花', color: '#7193c6' },
];
const images: CarouselSlide[] = flowers.map(({ id, alt, color }) => ({
  id,
  alt,
  width: 576,
  height: 240,
  src: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="576" height="240" viewBox="0 0 576 240"><rect width="576" height="240" fill="#e4f1ed"/><g transform="translate(288 95)"><path stroke="#447355" stroke-width="7" d="M0 35v110"/><path fill="#527e62" d="M0 110Q-51 116-60 72q50-3 60 38z"/><g fill="${color}"><circle cy="-26" r="30"/><circle cx="26" r="30"/><circle cy="26" r="30"/><circle cx="-26" r="30"/></g><circle r="12" fill="#553e34"/></g></svg>`)}`,
}));
</script>

<template>
  <article>
    <p>公園の花壇では、季節ごとに色の異なる花を楽しめます。</p>
    <div class="max-w-xl">
      <ImageSlider heading="花壇の記録" :images="images" />
    </div>
  </article>
</template>
