<script setup lang="ts">
import {
  nextTick,
  normalizeClass,
  onBeforeUnmount,
  useTemplateRef,
  watch,
  type DialogHTMLAttributes,
} from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { parts } from '@dads-ui/styles/modal-dialog';
import '@dads-ui/styles/theme.css';
import { typedAttrs } from '../typed-attrs';

interface NativeModalProps {
  initialFocus?: HTMLElement | null;
  class?: DialogHTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const Attrs =
  typedAttrs<
    Omit<DialogHTMLAttributes, keyof NativeModalProps | 'open' | 'onCancel' | 'onClose'>
  >();
const props = defineProps<NativeModalProps>();
const open = defineModel<boolean>('open', { required: true });
defineSlots<{ default?: () => unknown }>();

const dialog = useTemplateRef<HTMLDialogElement>('dialog');

watch(
  [open, dialog],
  async ([isOpen, element], _previous, onCleanup) => {
    if (!element || element.open === isOpen) return;
    if (!isOpen) {
      element.close();
      return;
    }

    let cancelled = false;
    onCleanup(() => {
      cancelled = true;
    });
    element.showModal();
    // A target mounted on open may reach this prop after the template ref updates.
    await nextTick();
    if (!cancelled && open.value && element.open) props.initialFocus?.focus();
  },
  { flush: 'post' },
);

onBeforeUnmount(() => {
  dialog.value?.close();
});

function syncNativeClose() {
  // A queued close event can arrive after the model has reopened the dialog.
  if (open.value && dialog.value && !dialog.value.open) open.value = false;
}
</script>

<template>
  <Attrs v-slot="native" v-bind="$attrs">
    <dialog
      ref="dialog"
      v-bind="native"
      :class="cn(parts.root, normalizeClass(props.class))"
      @cancel.self.prevent="open = false"
      @close.self="syncNativeClose"
    >
      <slot />
    </dialog>
  </Attrs>
</template>
