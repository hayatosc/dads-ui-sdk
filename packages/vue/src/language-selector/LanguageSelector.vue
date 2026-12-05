<script setup lang="ts">
import { cn } from '@dads-ui/styles/dads-cn';
import { Popover, PopoverContent, PopoverTrigger } from '@ui-sdk/vue/popover';
import { normalizeClass, ref, useTemplateRef, type HTMLAttributes } from 'vue';
import { languageLinkFocusIndex } from '@dads-ui/core/language-selector.model';
import { styles } from '@dads-ui/styles/language-selector';

interface LanguageSelectorProps {
  currentLocale: string;
  languages: readonly { locale: string; name: string; href: string }[];
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = defineProps<LanguageSelectorProps>();
const open = ref(false);
const list = useTemplateRef<HTMLUListElement>('list');

function navigate(event: KeyboardEvent, fromOpener: boolean) {
  if (!open.value || !list.value) return;
  const links = Array.from(list.value.querySelectorAll<HTMLAnchorElement>('a[href]'));
  const currentIndex = fromOpener ? null : links.findIndex((link) => link === event.target);
  const next = languageLinkFocusIndex(event, currentIndex, links.length);
  if (next === null) return;
  event.preventDefault();
  links[next]?.focus();
}
</script>

<template>
  <div v-bind="$attrs" :class="cn(styles.root, normalizeClass(props.class))">
    <Popover v-model:open="open">
      <PopoverTrigger :class="styles.trigger" lang="en" @keydown="navigate($event, true)">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24">
          <path
            d="M12 21.5A9.5 9.5 0 0 1 2.5 12c0-5.2 4.3-9.5 9.5-9.5s9.6 4.3 9.5 9.5c0 5.2-4.3 9.5-9.5 9.5Zm0-1.5c1-1.3 1.7-2.8 2.1-4.3H10c.4 1.5 1 3 2.1 4.3Zm-2-.3c-.8-1.2-1.4-2.6-1.7-4H5c1 2 3 3.5 5.2 4Zm4 0c2.2-.5 4-2 5-4h-3.3c-.4 1.4-1 2.8-1.8 4Zm-9.7-5.5H8a13 13 0 0 1 0-4.4H4.3a8 8 0 0 0 0 4.4Zm5.2 0h5c.2-1.5.2-3 0-4.4h-5c-.2 1.5-.2 3 0 4.4Zm6.5 0h3.7a8 8 0 0 0 0-4.4H16c.2 1.5.2 3 0 4.4Zm-.3-5.9H19c-1-2-3-3.5-5.2-4 .8 1.2 1.4 2.6 1.8 4Zm-5.8 0H14A12 12 0 0 0 12 4a12 12 0 0 0-2.1 4.3Zm-5 0h3.4c.4-1.4 1-2.8 1.8-4-2.3.5-4.1 2-5.2 4Z"
            fill="currentColor"
          />
        </svg>
        <span :class="styles.label">Language</span>
        <svg :class="styles.chevron" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24">
          <path d="m20.5 6.6-8 8-8-8L3.1 8l9.4 9.4L21.9 8l-1.4-1.4Z" fill="currentColor" />
        </svg>
      </PopoverTrigger>
      <PopoverContent
        initial-focus="none"
        aria-label="Language"
        lang="en"
        align="start"
        :side-offset="0"
        :class="styles.menu"
        @keydown="navigate($event, false)"
      >
        <ul ref="list" :class="styles.list">
          <li v-for="{ locale, name, href } in languages" :key="locale">
            <a
              :class="styles.item"
              :href="href"
              :hreflang="locale"
              :lang="locale"
              :aria-current="locale === currentLocale || undefined"
              @click="open = false"
            >
              <svg
                aria-hidden="true"
                :class="styles.check"
                width="24"
                height="24"
                viewBox="0 0 24 24"
              >
                <path
                  d="m9.5 18-5.7-5.7 1.5-1.4 4.2 4.3L18.7 6l1.4 1.4L9.5 18Z"
                  fill="currentColor"
                />
              </svg>
              <span :class="styles.label">{{ name }}</span>
            </a>
          </li>
        </ul>
      </PopoverContent>
    </Popover>
  </div>
</template>
