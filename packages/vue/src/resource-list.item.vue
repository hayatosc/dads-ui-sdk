<script lang="ts">
const controlledCheckedInputs = new WeakSet<HTMLInputElement>();
</script>

<script setup lang="ts">
import { cn } from 'cn';
import { computed, nextTick, normalizeClass, useId, useTemplateRef, watchPostEffect } from 'vue';
import type { DirectiveBinding, HTMLAttributes, ObjectDirective } from 'vue';
import { parts, resourceClasses, styles } from '@dads-ui/styles/resource-list';

type Selection = {
  id?: string;
  value?: string;
  defaultChecked?: boolean;
  disabled?: boolean;
  required?: boolean;
} & ({ type: 'checkbox'; name?: string } | { type: 'radio'; name: string });

interface ItemProps extends /* @vue-ignore */ HTMLAttributes {
  title: string;
  headingAs?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  variant?: 'list' | 'frame';
  actionLabel?: string;
  class?: HTMLAttributes['class'];
  checked?: boolean | undefined;
  // Controlled radios with the same name share a model and have distinct values.
  modelValue?: string | null;
}

type Interaction = 'inline' | 'whole';
type ResourceListItemProps = ItemProps &
  (
    | { href: string; selection?: never; interaction?: Interaction }
    | { href?: never; selection: Selection; interaction?: Interaction }
    | { href?: never; selection?: never; interaction?: never }
  );

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<ResourceListItemProps>(), {
  headingAs: 'h2',
  variant: 'list',
  // Keep an omitted checkbox model distinct from false for native uncontrolled selection.
  checked: undefined,
});
const emit = defineEmits<{
  action: [event: MouseEvent];
  'update:checked': [checked: boolean];
  'update:modelValue': [value: string];
}>();
// Whole-row links and selections must have noninteractive contents. The action is a sibling.
defineSlots<{
  default?: () => unknown;
  label?: () => unknown;
  subLabel?: () => unknown;
  icon?: () => unknown;
  action?: () => unknown;
}>();

const id = useId();
const controlId = computed(() => props.selection?.id ?? id);
const supportId = `${id}-support`;
const whole = computed(() => props.interaction === 'whole');
const wholeLink = computed(() => props.href !== undefined && whole.value);
const selectionValue = computed(() => props.selection?.value ?? 'on');
const control = useTemplateRef<HTMLInputElement>('control');
const controlledChecked = computed(() => {
  if (props.selection?.type === 'checkbox') return props.checked;
  if (props.selection?.type === 'radio' && props.modelValue !== undefined)
    return props.modelValue === selectionValue.value;
  return undefined;
});

function setDefaultChecked(input: HTMLInputElement, { value }: DirectiveBinding<boolean>) {
  if (input.defaultChecked !== value) input.defaultChecked = value;
}

// Unlike assigning checked, assigning the native default preserves a user's dirty checkedness.
const vDefaultChecked: ObjectDirective<HTMLInputElement, boolean> = {
  beforeMount: setDefaultChecked,
  updated: setDefaultChecked,
  getSSRProps: ({ value }) => ({ checked: value }),
};

watchPostEffect((onCleanup) => {
  const input = control.value;
  const checked = controlledChecked.value;
  if (!input || checked === undefined) return;
  if (input.checked !== checked) input.checked = checked;
  if (checked) {
    controlledCheckedInputs.add(input);
    onCleanup(() => controlledCheckedInputs.delete(input));
  }
});

function restoreControlledRadioPeer(input: HTMLInputElement) {
  const root = input.getRootNode();
  if (!(root instanceof Document || root instanceof DocumentFragment || root instanceof Element))
    return;
  // Activating a radio can clear a peer without changing that peer's Vue model.
  for (const peer of root.querySelectorAll<HTMLInputElement>('input[type="radio"]')) {
    if (
      peer !== input &&
      peer.name === input.name &&
      peer.form === input.form &&
      controlledCheckedInputs.has(peer)
    ) {
      if (!peer.checked) peer.checked = true;
      return;
    }
  }
}

async function changeSelection(event: Event) {
  const input = event.currentTarget;
  if (!(input instanceof HTMLInputElement)) return;
  if (input.type === 'checkbox') emit('update:checked', input.checked);
  if (input.type === 'radio' && input.checked) emit('update:modelValue', input.value);

  await nextTick();
  const checked = controlledChecked.value;
  if (control.value !== input || checked === undefined) return;
  if (input.checked !== checked) input.checked = checked;
  if (!checked && input.type === 'radio' && input.name !== '') restoreControlledRadioPeer(input);
}
</script>

<template>
  <li
    :class="resourceClasses(variant, whole, normalizeClass(props.class))"
    v-bind="{ ...$attrs, 'data-style': variant, 'data-interaction': interaction ?? 'inline' }"
  >
    <component
      :is="wholeLink ? 'a' : 'div'"
      :href="wholeLink ? href : undefined"
      :class="styles.body"
    >
      <label v-if="selection" :class="cn(`dads-${selection.type}`, parts.label)">
        <input
          ref="control"
          :type="selection.type"
          :class="styles.control"
          :id="controlId"
          :name="selection.name"
          :value="selectionValue"
          :disabled="selection.disabled"
          :required="selection.required"
          :aria-describedby="$slots.default ? supportId : undefined"
          v-default-checked="controlledChecked ?? selection.defaultChecked ?? false"
          @change="changeSelection"
        />
      </label>
      <span v-if="$slots.icon" aria-hidden="true"><slot name="icon" /></span>
      <div :class="styles.details">
        <div :class="styles.contents">
          <p v-if="selection" :class="styles.title">
            <label :for="controlId">{{ title }}</label>
          </p>
          <component v-else :is="headingAs" :class="styles.title">
            <a v-if="href !== undefined && !wholeLink" :href="href">{{ title }}</a>
            <template v-else>{{ title }}</template>
          </component>
          <div v-if="$slots.label" :class="styles.label"><slot name="label" /></div>
          <div v-if="$slots.default" :id="supportId" :class="styles.support"><slot /></div>
        </div>
        <div v-if="$slots.subLabel" :class="styles.sub"><slot name="subLabel" /></div>
      </div>
    </component>
    <div v-if="actionLabel && $slots.action" :class="styles.action">
      <button
        type="button"
        :aria-label="actionLabel"
        :class="styles.actionButton"
        @click="emit('action', $event)"
      >
        <span aria-hidden="true"><slot name="action" /></span>
      </button>
    </div>
  </li>
</template>
