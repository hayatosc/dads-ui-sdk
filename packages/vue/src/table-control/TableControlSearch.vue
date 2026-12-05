<script setup lang="ts">
import { normalizeClass, useId, useTemplateRef, type FormHTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { parts, styles } from '@dads-ui/styles/table-control';

const props = defineProps<{
  label: string;
  resultCount: number;
  class?: FormHTMLAttributes['class'];
}>();
const emit = defineEmits<{ search: [query: string] }>();
const inputId = useId();
const input = useTemplateRef<HTMLInputElement>('input');
</script>

<template>
  <form
    role="search"
    :aria-label="label"
    :class="cn(styles.search, normalizeClass(props.class))"
    @submit.prevent="emit('search', input?.value.trim() ?? '')"
    @reset="emit('search', '')"
  >
    <label :for="inputId" :class="styles.field">
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="m21 20.5-6-6a7.4 7.4 0 0 0 1.9-5A7.4 7.4 0 0 0 9.5 2 7.5 7.5 0 1 0 14 15.5l6 6 1-1ZM3.5 9.5a6 6 0 0 1 6-6 6 6 0 0 1 6 6 6 6 0 0 1-6 6-6 6 0 0 1-6-6Z"
          fill="currentColor"
        />
      </svg>
      <span :class="parts.span">{{ label }}</span>
      <input :id="inputId" ref="input" type="search" name="q" placeholder="キーワード" />
    </label>
    <button type="submit" :class="styles.submit">検索</button>
    <span role="status">{{ resultCount }} 件</span>
    <button type="reset" :class="styles.textButton">リセット</button>
  </form>
</template>
