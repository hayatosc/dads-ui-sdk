<script setup lang="ts">
import { computed, nextTick, shallowRef, useId, useTemplateRef, watch } from 'vue';
import {
  findMobileMenuSection,
  type MobileMenuItem,
  type MobileMenuMode,
} from '@dads-ui/core/mobile-menu.model';
import { parts, styles } from '@dads-ui/styles/mobile-menu';
import MenuList, { MenuListButton, MenuListDisclosure } from './menu-list.vue';
import MobileMenuLinkRow from './mobile-menu.link.vue';

const props = defineProps<{
  items: readonly MobileMenuItem[];
  mode: MobileMenuMode;
  label: string;
  backLabel: string;
}>();
const emit = defineEmits<{ navigate: [] }>();

const headingId = useId();
const navigation = useTemplateRef<HTMLElement>('navigation');
const back = useTemplateRef('back');
const sectionId = shallowRef<string | null>(null);
const section = computed(() =>
  props.mode === 'drill-down' ? findMobileMenuSection(props.items, sectionId.value) : undefined,
);
let origin: HTMLButtonElement | undefined;

function openSection(id: string, event: MouseEvent) {
  if (!(event.currentTarget instanceof HTMLButtonElement)) return;
  origin = event.currentTarget;
  sectionId.value = id;
}

// Stable IDs keep focus where it is when the active section's data is refreshed.
watch(
  () => section.value?.id,
  async (id) => {
    if (id !== undefined) {
      await nextTick();
      back.value?.focus();
      return;
    }

    const backOrigin = sectionId.value === null ? origin : undefined;
    // Capture focus before Vue removes the section; Close is outside this navigation.
    const focused = navigation.value?.querySelector(':focus');
    sectionId.value = null;
    origin = undefined;
    await nextTick();
    if (backOrigin?.isConnected) backOrigin.focus();
    else if (focused && !focused.isConnected) navigation.value?.focus();
  },
);
</script>

<template>
  <nav ref="navigation" :class="parts.root" :aria-label="label" tabindex="-1">
    <MenuList :hidden="section !== undefined">
      <template v-for="item in items" :key="item.id">
        <MobileMenuLinkRow v-if="'href' in item" :item="item" @navigate="emit('navigate')" />
        <MenuListDisclosure v-else-if="mode === 'inline'" variant="box" :label="item.label">
          <MobileMenuLinkRow
            v-for="link in item.links"
            :key="link.id"
            :item="link"
            @navigate="emit('navigate')"
          />
        </MenuListDisclosure>
        <li v-else>
          <MenuListButton variant="box" @click="openSection(item.id, $event)">
            {{ item.label }}
            <svg
              aria-hidden="true"
              :class="parts.endIcon"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="m8 3 9 9-9 9-1-1 8-8-8-8Z" />
            </svg>
          </MenuListButton>
        </li>
      </template>
    </MenuList>
    <template v-if="section">
      <MenuListButton ref="back" variant="box" @click="sectionId = null">
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="m16 3-9 9 9 9 1-1-8-8 8-8Z" />
        </svg>
        {{ backLabel }}
      </MenuListButton>
      <h3 :id="headingId" :class="styles.section">{{ section.label }}</h3>
      <MenuList :aria-labelledby="headingId">
        <MobileMenuLinkRow
          v-for="link in section.links"
          :key="link.id"
          :item="link"
          @navigate="emit('navigate')"
        />
      </MenuList>
    </template>
  </nav>
</template>
