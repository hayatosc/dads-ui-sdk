<script setup lang="ts">
import { Image as DadsImage, ImageAreaLink, ImageCaption } from '@dads-ui/vue/image';

const map = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="420" height="180" viewBox="0 0 420 180"><path fill="#dcf0ff" d="M0 0h420v180H0z"/><path fill="#a8f0cd" d="M45 25h330v118H45z"/><path fill="#fff" d="M195 72h30v108h-30z"/><rect x="175" y="48" width="70" height="45" fill="#197a4b"/></svg>')}`;
</script>

<template>
  <div class="mt-10">
    <DadsImage>
      <ImageAreaLink href="#park-directions" aria-label="公園南口からの道順を読む">
        <img
          :src="map"
          alt="公園南口から北に延びる道の突き当たりに案内所があります。"
          width="420"
          height="180"
        />
      </ImageAreaLink>
      <ImageCaption>図1　公園南口と案内所の位置</ImageCaption>
    </DadsImage>
    <section id="park-directions" tabindex="-1">
      <h2>公園南口からの道順</h2>
      <p>入口の遊歩道をまっすぐ北へ進むと案内所に着きます。</p>
    </section>
  </div>
</template>
