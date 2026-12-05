<script lang="ts">
export { default as NativeModal } from './modal-dialog.native.vue';
</script>

<script setup lang="ts">
import { normalizeClass, useId, useTemplateRef, type DialogHTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { styles } from '@dads-ui/styles/modal-dialog';
import NativeModal from './modal-dialog.native.vue';
import { typedAttrs } from './typed-attrs';

interface ModalDialogProps {
  scroll?: 'inner' | 'outer';
  closeLabel?: string;
  class?: DialogHTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const Attrs =
  typedAttrs<
    Omit<DialogHTMLAttributes, keyof ModalDialogProps | 'open' | 'onCancel' | 'onClose'>
  >();
const props = withDefaults(defineProps<ModalDialogProps>(), {
  scroll: 'outer',
  closeLabel: '閉じる',
});
const open = defineModel<boolean>('open', { required: true });
defineSlots<{
  title: () => unknown;
  default?: () => unknown;
  actions?: () => unknown;
}>();

const titleId = useId();
const heading = useTemplateRef<HTMLHeadingElement>('heading');
</script>

<template>
  <Attrs v-slot="native" v-bind="$attrs">
    <NativeModal
      v-bind="{ ...native, 'data-scroll': scroll }"
      v-model:open="open"
      :initial-focus="heading"
      :aria-labelledby="titleId"
      :class="cn(styles.root, normalizeClass(props.class))"
    >
      <div :class="styles.dialog">
        <div :class="styles.header">
          <h2 :id="titleId" ref="heading" :class="styles.heading" tabindex="-1">
            <slot name="title" />
          </h2>
          <button :class="styles.close" type="button" @click="open = false">
            <svg
              :class="styles.closeIcon"
              viewBox="0 0 120 120"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                d="M32 95L25 88L53 60L25 32L32 25L60 53L88 25L95 32L67 60L95 88L88 95L60 67L32 95Z"
              />
            </svg>
            <span :class="styles.closeLabel">{{ closeLabel }}</span>
          </button>
        </div>
        <div v-if="scroll === 'inner'" :class="styles.scrollArea">
          <div :class="styles.body"><slot /></div>
        </div>
        <div v-else :class="styles.body"><slot /></div>
        <div v-if="$slots.actions" :class="styles.actions"><slot name="actions" /></div>
      </div>
    </NativeModal>
  </Attrs>
</template>
