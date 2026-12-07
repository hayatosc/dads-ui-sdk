<script setup lang="ts">
import { normalizeClass, useId, useTemplateRef, type FormHTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { searchIconPath } from '@dads-ui/styles/icons';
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
        <path :d="searchIconPath" fill="currentColor" />
      </svg>
      <span :class="parts.span">{{ label }}</span>
      <input :id="inputId" ref="input" type="search" name="q" placeholder="キーワード" />
    </label>
    <button type="submit" :class="styles.submit">検索</button>
    <span role="status">{{ resultCount }} 件</span>
    <button type="reset" :class="styles.textButton">リセット</button>
  </form>
</template>
