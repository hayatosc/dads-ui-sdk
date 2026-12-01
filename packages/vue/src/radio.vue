<script lang="ts">
export { default as RadioGroup } from './field-parts.group.vue';
</script>

<script setup lang="ts">
import {
  computed,
  getCurrentInstance,
  nextTick,
  normalizeClass,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  useAttrs,
  useId,
  useTemplateRef,
  type InputHTMLAttributes,
  type ObjectDirective,
} from 'vue';
import { isAriaDisabled } from '@dads-ui/core/aria-disabled';
import { radioClasses } from '@dads-ui/styles/radio';
import FieldChoice from './field-parts.choice.vue';
import { useFieldGroupAssociation } from './field-parts.context';
import { typedAttrs } from './typed-attrs';

interface RadioProps {
  label: string;
  name: string;
  value: string;
  id?: string | undefined;
  size?: Parameters<typeof radioClasses>[0];
  defaultChecked?: boolean;
  checked?: boolean | undefined;
  modelValue?: string | undefined;
  class?: InputHTMLAttributes['class'];
  ariaDescribedby?: InputHTMLAttributes['aria-describedby'];
  ariaInvalid?: InputHTMLAttributes['aria-invalid'];
}

defineOptions({ inheritAttrs: false });
const Attrs = typedAttrs<Omit<InputHTMLAttributes, keyof RadioProps | 'type'>>();
const props = withDefaults(defineProps<RadioProps>(), {
  size: 'sm',
  checked: undefined,
  defaultChecked: false,
});
const emit = defineEmits<{ 'update:modelValue': [value: string] }>();
defineSlots<{ label?: () => unknown }>();

const association = useFieldGroupAssociation(() => ({
  'aria-describedby': props.ariaDescribedby,
  'aria-invalid': props.ariaInvalid,
}));
const classes = computed(() =>
  radioClasses(
    props.size,
    String(association.value['aria-invalid']) === 'true',
    normalizeClass(props.class),
  ),
);
const generatedId = useId();
const inputId = computed(() => props.id ?? generatedId);
const input = useTemplateRef<HTMLInputElement>('input');
defineExpose({ input });

const instance = getCurrentInstance();
function controlledChecked() {
  // Only a supplied prop binds the model, including an explicit undefined.
  const rawProps = instance?.vnode.props;
  if (rawProps && ('modelValue' in rawProps || 'model-value' in rawProps)) {
    return props.modelValue === props.value;
  }
  return props.checked;
}

function syncChecked(node: HTMLInputElement, checked = controlledChecked()) {
  if (checked !== undefined && node.checked !== checked) node.checked = checked;
}

function syncInput(node: HTMLInputElement) {
  const checked = controlledChecked();
  if (node.defaultChecked !== props.defaultChecked) {
    // Dirty checkedness before changing the reset default, even if checked already matches.
    if (checked !== undefined) node.checked = checked;
    node.defaultChecked = props.defaultChecked;
  } else {
    syncChecked(node, checked);
  }
}

const vRadioChecked = {
  beforeMount: syncInput,
  updated: syncInput,
  getSSRProps: () => ({ checked: controlledChecked() ?? props.defaultChecked }),
} satisfies ObjectDirective<HTMLInputElement>;

function keepControlled(node: HTMLInputElement) {
  const root = node.getRootNode();
  const controller = new AbortController();
  const { signal } = controller;
  let resetTimer: ReturnType<typeof setTimeout> | undefined;
  function restoreChecked() {
    if (!signal.aborted) syncChecked(node);
  }
  function onPeerChange() {
    void nextTick(restoreChecked);
  }
  function onGroupChange(event: Event) {
    const peer = event.target;
    // Selecting a radio silently unchecks its native peer, even if its model did not change.
    if (
      peer === node ||
      (peer instanceof HTMLInputElement &&
        peer.type === 'radio' &&
        node.name !== '' &&
        peer.name === node.name &&
        peer.form === node.form)
    ) {
      // Wait for target handlers to emit before restoring, even if bubbling is stopped.
      peer.addEventListener('change', onPeerChange, { once: true, signal });
    }
  }
  function onFormReset(event: Event) {
    if (event.target !== node.form) return;
    clearTimeout(resetTimer);
    // Native reset applies the defaults after dispatching the reset event.
    resetTimer = setTimeout(restoreChecked);
  }
  root.addEventListener('change', onGroupChange, { capture: true, signal });
  root.addEventListener('reset', onFormReset, { capture: true, signal });
  return () => {
    controller.abort();
    clearTimeout(resetTimer);
  };
}

let stopSync: (() => void) | undefined;
function reconcileChecked() {
  const node = input.value;
  if (node && controlledChecked() !== undefined) {
    stopSync ??= keepControlled(node);
  } else {
    stopSync?.();
    stopSync = undefined;
  }
}
onMounted(reconcileChecked);
onUpdated(reconcileChecked);
onBeforeUnmount(() => stopSync?.());

const attrs = useAttrs();
const isInert = () => isAriaDisabled(attrs['aria-disabled']);
// DADS keeps an aria-disabled choice focusable, so cancel the selection instead.
function preventChoice(event: MouseEvent) {
  event.preventDefault();
  event.stopImmediatePropagation();
}

function changeSelection(event: Event) {
  const node = event.currentTarget;
  if (node instanceof HTMLInputElement && node.checked) emit('update:modelValue', node.value);
}
</script>

<template>
  <FieldChoice :label="label" :size="size" :classes="classes" :for="inputId">
    <template v-if="$slots.label" #label><slot name="label" /></template>
    <Attrs v-slot="native" v-bind="$attrs">
      <input
        ref="input"
        v-radio-checked
        v-bind="{ ...native, ...association, ...(isInert() && { onClickCapture: preventChoice }) }"
        type="radio"
        :id="inputId"
        :name="name"
        :value="value"
        :class="classes.input"
        @change="changeSelection"
      />
    </Attrs>
  </FieldChoice>
</template>
