<script setup lang="ts">
import { cn } from '@dads-ui/styles/dads-cn';
import { normalizeClass, shallowRef, useId, useTemplateRef } from 'vue';
import type { FormHTMLAttributes, InputHTMLAttributes } from 'vue';
import { styles } from '@dads-ui/styles/search-box';
import Button from './button.vue';
import FieldParts from './field-parts.vue';
import { useNativeTextEdit } from './field-parts.text-edit';
import { useTextFieldReset } from './field-parts.text-reset';
import SearchBoxIcon from './search-box.icon.vue';
import SearchBoxScope from './search-box.scope.vue';
import type { SearchBoxScopeProps, SearchBoxScopeSlotProps } from './search-box.scope.vue';
import { typedAttrs } from './typed-attrs';

interface SearchBoxProps {
  label: string;
  supportText?: string | undefined;
  errorText?: string | undefined;
  blockSize?: 'sm' | 'md' | 'lg';
  modelValue?: string | undefined;
  modelModifiers?: { trim?: boolean } | undefined;
  'onUpdate:modelValue'?: ((value: string) => void) | undefined;
  defaultValue?: string;
  query?: Omit<InputHTMLAttributes, 'type' | 'size' | 'value'>;
  scope?: SearchBoxScopeProps;
  detailLabel?: string;
  shortcuts?: { keywords: readonly string[]; label?: string };
  submitLabel?: string;
  resetLabel?: string;
  class?: FormHTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const Attrs = typedAttrs<Omit<FormHTMLAttributes, keyof SearchBoxProps | 'role'>>();
const props = withDefaults(defineProps<SearchBoxProps>(), {
  blockSize: 'lg',
  detailLabel: '詳細検索',
  submitLabel: '検索',
  resetLabel: '検索条件をクリア',
});
const emit = defineEmits<{
  'update:modelValue': [value: string];
  'select-shortcut': [keyword: string];
}>();
const shortcutsId = useId();
defineSlots<{
  label?: () => unknown;
  scope?: (selection: SearchBoxScopeSlotProps) => unknown;
  detail?: () => unknown;
}>();

const localQuery = shallowRef<string>();
const input = useTemplateRef<HTMLInputElement>('input');
defineExpose({ input });

function getQueryValue(): string | undefined {
  return (controlled.value ? props.modelValue : localQuery.value) ?? props.defaultValue;
}

const { controlled, vNativeTextEdit } = useNativeTextEdit({
  value: getQueryValue,
  trim: () => props.modelModifiers?.trim,
  trimUncontrolledOnChange: true,
  restoreUncontrolledValue: true,
  shouldSyncUncontrolledValueOnChange: () => localQuery.value === undefined,
  update: (query) => updateModel(query),
  beforeReconcile: () => captureReset(),
});
const { captureReset, updateModel } = useTextFieldReset(input, {
  read: () => getQueryValue() ?? '',
  write(query) {
    if (!controlled.value) localQuery.value = query;
    emit('update:modelValue', query);
  },
  normalize: (value) => (props.modelModifiers?.trim ? value.trim() : value),
});

const hydratingQueries = new WeakSet<HTMLInputElement>();
const vQueryModel: typeof vNativeTextEdit = {
  ...vNativeTextEdit,
  getSSRProps({ value }) {
    return { value: value ?? '' };
  },
  created(...args) {
    const [field] = args;
    // Vue calls created before insertion on CSR and on the existing node in hydration.
    if (field.parentNode) hydratingQueries.add(field);
    vNativeTextEdit.created?.(...args);
  },
  mounted(...args) {
    vNativeTextEdit.mounted?.(...args);
    const [field, { value }] = args;
    if (hydratingQueries.delete(field)) {
      // Native Vue v-model initializes a search input without proposing its pre-mount draft.
      const query = value ?? '';
      if (field.value !== query) field.value = query;
    }
  },
  beforeUpdate(...args) {
    // FieldParts can patch the input without patching SearchBox itself.
    captureReset();
    vNativeTextEdit.beforeUpdate?.(...args);
  },
};
</script>

<template>
  <Attrs v-slot="native" v-bind="$attrs">
    <form
      v-bind="native"
      role="search"
      :class="cn(styles.searchBoxForm, normalizeClass(props.class))"
    >
      <FieldParts
        :id="query?.id"
        :label="label"
        :support-text="supportText"
        :error-text="errorText"
        :required="Boolean(query?.required)"
        :disabled="Boolean(query?.disabled)"
        :readonly="Boolean(query?.readonly)"
        :ariaDescribedby="query?.['aria-describedby']"
        :ariaInvalid="query?.['aria-invalid']"
      >
        <template v-if="$slots.label" #label><slot name="label" /></template>
        <template #default="control">
          <div :class="styles.root" v-bind="{ 'data-size': blockSize }">
            <div :class="styles.fields">
              <SearchBoxScope v-if="scope && $slots.scope" v-bind="scope" v-slot="selection">
                <slot name="scope" v-bind="selection" />
              </SearchBoxScope>
              <div :class="styles.input">
                <SearchBoxIcon />
                <input
                  ref="input"
                  v-bind="{ ...query, ...control }"
                  :name="query?.name ?? 'q'"
                  type="search"
                  :value.attr="defaultValue"
                  v-query-model="getQueryValue()"
                />
              </div>
            </div>
            <details v-if="$slots.detail" :class="styles.detail">
              <summary :class="styles.summary">
                <svg
                  :class="styles.detailIcon"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="11" fill="currentColor" />
                  <circle cx="12" cy="12" r="8" fill="currentColor" />
                  <path d="M17 10H7L12 15L17 10Z" fill="Canvas" />
                </svg>
                {{ detailLabel }}
              </summary>
              <div :class="styles.detailContent"><slot name="detail" /></div>
              <div :class="styles.detailActions">
                <Button type="submit" :size="blockSize">
                  <SearchBoxIcon />
                  {{ submitLabel }}
                </Button>
                <Button type="reset" variant="text" size="sm">{{ resetLabel }}</Button>
              </div>
            </details>
            <Button type="submit" :size="blockSize">{{ submitLabel }}</Button>
          </div>
        </template>
      </FieldParts>
      <div v-if="shortcuts && shortcuts.keywords.length > 0" :class="styles.shortcuts">
        <p :id="shortcutsId">{{ shortcuts.label ?? 'よくある検索' }}</p>
        <ul role="list" :aria-labelledby="shortcutsId" :class="styles.shortcutList">
          <li v-for="keyword in shortcuts.keywords" :key="keyword" :class="styles.shortcutItem">
            <Button
              type="button"
              variant="outline"
              size="sm"
              :class="styles.shortcutButton"
              @click="emit('select-shortcut', keyword)"
            >
              {{ keyword }}
            </Button>
          </li>
        </ul>
      </div>
    </form>
  </Attrs>
</template>
