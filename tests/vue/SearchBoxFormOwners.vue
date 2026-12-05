<script setup lang="ts">
import { computed, shallowRef, useId } from 'vue';
import { SearchBox } from '@dads-ui/vue/search-box';

const props = defineProps<{
  externalQuery?: boolean;
  externalScope?: boolean;
  response?: 'decline-reset' | 'transform-reset';
  parentValue?: string;
  onModelUpdate?: (value: string) => void;
}>();
const id = useId();
const query = computed(() => ({ name: 'term', form: props.externalQuery ? id : undefined }));
const scope = computed(() => ({
  label: 'Scope',
  name: 'category',
  form: props.externalScope ? `${id}-scope` : undefined,
}));
const value = shallowRef('');
const model = computed({
  get: () => props.parentValue ?? value.value,
  set: (query: string) => {
    props.onModelUpdate?.(query);
    if (query === '' && props.response === 'decline-reset') return;
    value.value = query === '' && props.response === 'transform-reset' ? 'Transformed' : query;
  },
});
</script>

<template>
  <form :id="id" aria-label="External query">
    <input name="getRootNode" type="hidden" />
  </form>
  <form :id="`${id}-scope`" aria-label="External scope" />
  <SearchBox v-model="model" label="Search" :query="query" :scope="scope">
    <template #scope>
      <option value="all">All</option>
      <option value="guides">Guides</option>
    </template>
  </SearchBox>
  <output aria-label="Query model">{{ model }}</output>
</template>
