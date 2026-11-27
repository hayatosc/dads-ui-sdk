<script lang="ts">
import type { HTMLAttributes } from 'vue';
import type { CarouselSlide } from '@dads-ui/core/carousel.model';

export type { CarouselSlide } from '@dads-ui/core/carousel.model';
export { default as CarouselSlideContent } from './carousel.slide-content.vue';
export { default as CarouselSlidePanel } from './carousel.slide-panel.vue';

interface CarouselBaseProps extends /* @vue-ignore */ HTMLAttributes {
  slides: readonly CarouselSlide[];
  layout?: 'responsive' | 'narrow';
  headingAs?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  class?: HTMLAttributes['class'];
}

/** Use 2–6 slides with unique IDs. A single key visual needs a region label instead of a heading. */
export type CarouselProps = CarouselBaseProps &
  ({ heading: string; label?: never } | { heading?: never; label: string });
</script>

<script setup lang="ts">
import { computed, nextTick, normalizeClass, ref, useId } from 'vue';
import { cn } from 'cn';
import { isComposing } from '@ui-sdk/core';
import { createTabsController, Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/vue/tabs';
import { carouselView, wrapCarouselIndex } from '@dads-ui/core/carousel.model';
import { parts, styles } from '@dads-ui/styles/carousel';
import CarouselPageButton from './carousel.page-button.vue';
import CarouselSlideContent from './carousel.slide-content.vue';
import CarouselSlideImage from './carousel.slide-image.vue';
import CarouselSlidePanel from './carousel.slide-panel.vue';
import Disclosure from './disclosure.vue';

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<CarouselProps>(), { layout: 'responsive', headingAs: 'h2' });
const headingId = useId();
const controller = createTabsController<string>();
const selectedId = ref<string | null>(null);
const view = computed(() =>
  carouselView(props.slides, selectedId.value, props.heading !== undefined),
);
const selected = computed<string | null>({
  get: () => view.value.slide.id,
  set: (id) => (selectedId.value = id),
});
const responsive = computed(() => props.layout === 'responsive');
const single = computed(() => props.slides.length === 1);

// The horizontal SDK list owns roving focus. Add only the DADS Up/Down shortcut.
async function moveVertically(event: KeyboardEvent, from: number) {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  if (
    event.target !== event.currentTarget ||
    event.defaultPrevented ||
    isComposing(event) ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey
  )
    return;
  const next =
    props.slides[
      wrapCarouselIndex(from + (event.key === 'ArrowDown' ? 1 : -1), props.slides.length)
    ];
  if (!next) return;
  event.preventDefault();
  controller.select(next.id, { reason: 'list-navigation', event });
  await nextTick();
  controller.focus();
}
</script>

<template>
  <section
    v-bind="{ ...$attrs, 'data-layout': single ? undefined : layout }"
    :class="cn(single ? styles.single : styles.root, normalizeClass(props.class))"
    :aria-label="label"
    :aria-labelledby="heading !== undefined ? headingId : undefined"
    :aria-roledescription="single ? undefined : 'カルーセル'"
  >
    <CarouselSlideContent v-if="single" :slide="view.slide" />
    <div v-else :class="styles.inner">
      <component
        :is="headingAs"
        v-if="heading !== undefined"
        :id="headingId"
        :class="styles.heading"
      >
        {{ heading }}
      </component>
      <p :class="parts.span" role="status" aria-live="polite" aria-atomic="true">
        スライド{{ view.index + 1 }} / {{ slides.length }}：{{ view.slide.alt }}
      </p>
      <Tabs v-model:value="selected" :controller="controller">
        <div :class="styles.panelSet">
          <CarouselSlidePanel :slide="view.slide" :index="view.index" current>
            <div :key="view.slide.id" :class="styles.plainSlide">
              <CarouselSlideContent :slide="view.slide" :index="view.index" />
            </div>
            <div v-if="responsive" :class="styles.tabPanels">
              <TabsPanel
                v-for="(slide, index) in slides"
                :key="slide.id"
                :class="styles.tabPanel"
                :value="slide.id"
                keep-mounted
              >
                <CarouselSlideContent :slide="slide" :index="index" />
              </TabsPanel>
            </div>
          </CarouselSlidePanel>
          <template v-if="responsive">
            <div :class="styles.next">
              <button type="button" @click="selected = view.next.id">
                <span :class="styles.nextImageContainer">
                  <CarouselSlideImage :slide="view.next" decorative />
                </span>
                <span :class="styles.nextImageLabel">次のスライド</span>
              </button>
            </div>
            <div :class="styles.nextBg" aria-hidden="true">
              <div><CarouselSlideImage :slide="view.next" decorative /></div>
            </div>
          </template>
        </div>
        <div :class="styles.controls">
          <div v-if="responsive" :class="styles.steps">
            <TabsList :class="styles.stepNav" aria-label="スライド選択">
              <span v-for="(slide, index) in slides" :key="slide.id" role="presentation">
                <TabsTab
                  :class="cn(styles.step, styles.number)"
                  :aria-label="`スライド${index + 1}`"
                  :value="slide.id"
                  @keydown="moveVertically($event, index)"
                >
                  {{ index + 1 }}
                </TabsTab>
              </span>
            </TabsList>
          </div>
          <div :class="styles.pageNav">
            <CarouselPageButton direction="previous" @click="selected = view.previous.id" />
            <span>{{ view.index + 1 }} / {{ slides.length }}</span>
            <CarouselPageButton direction="next" @click="selected = view.next.id" />
          </div>
          <Disclosure :class="styles.others">
            <template #summary>すべてのスライド</template>
            <ul>
              <li v-for="(slide, offset) in view.others" :key="slide.id" :class="styles.panelSet">
                <CarouselSlidePanel
                  :slide="slide"
                  :index="wrapCarouselIndex(view.index + offset + 1, slides.length)"
                />
              </li>
            </ul>
          </Disclosure>
        </div>
      </Tabs>
    </div>
  </section>
</template>
