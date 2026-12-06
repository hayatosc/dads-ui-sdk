import { SearchBox } from '@dads-ui/vue/search-box';
import { createSSRApp, h, shallowRef, type ShallowRef } from 'vue';
import { renderToString } from 'vue/server-renderer';
import SearchBoxScopeOptions from './SearchBoxScopeOptions.vue';

export interface SearchBoxSSRScope {
  selection: 'value' | 'defaultValue';
  useInitialValue: boolean;
}

export function createSearchBoxScopeApp(
  scope: SearchBoxSSRScope,
  {
    choices = shallowRef(['all', 'guide', 'form']),
    scopeValue = shallowRef('guide'),
    onScopeChange,
  }: {
    choices?: ShallowRef<string[]>;
    scopeValue?: ShallowRef<string>;
    onScopeChange?: (event: Event) => void;
  } = {},
) {
  return createSSRApp(() =>
    h(SearchBoxScopeOptions, {
      ...scope,
      choices: choices.value,
      scopeValue: scopeValue.value,
      onScopeChange,
    }),
  );
}

export function renderSearchBox(
  modelValue: string | null,
  defaultValue: string | null,
  scope?: SearchBoxSSRScope,
) {
  if (scope) return renderToString(createSearchBoxScopeApp(scope));
  return renderToString(
    createSSRApp(SearchBox, {
      label: 'Search',
      ...(modelValue === null ? {} : { modelValue }),
      ...(defaultValue === null ? {} : { defaultValue }),
    }),
  );
}
