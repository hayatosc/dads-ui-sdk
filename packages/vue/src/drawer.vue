<script lang="ts">
export { default as DrawerClose } from './drawer.close.vue';
</script>

<script setup lang="ts">
import { normalizeClass, useId, type DialogHTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import { parts, styles } from '@dads-ui/styles/drawer';
import DrawerClose from './drawer.close.vue';
import NativeModal from './modal-dialog.native.vue';
import { typedAttrs } from './typed-attrs';

interface DrawerProps {
  id?: string;
  placement?: 'left' | 'right' | 'full';
  closeLabel?: string;
  class?: DialogHTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const Attrs =
  typedAttrs<
    Omit<
      DialogHTMLAttributes,
      keyof DrawerProps | 'open' | 'onCancel' | 'onClose' | 'aria-label' | 'aria-labelledby'
    >
  >();
const props = withDefaults(defineProps<DrawerProps>(), { placement: 'right' });
const open = defineModel<boolean>('open', { required: true });
defineSlots<{
  title: () => unknown;
  default?: () => unknown;
}>();

const drawerId = useId();
const titleId = useId();
</script>

<template>
  <Attrs v-slot="native" v-bind="$attrs">
    <NativeModal
      v-bind="{ ...native, 'data-placement': placement }"
      :id="id ?? drawerId"
      v-model:open="open"
      :aria-labelledby="titleId"
      :class="cn(styles.root, normalizeClass(props.class))"
    >
      <h2 :id="titleId" :class="parts.h2"><slot name="title" /></h2>
      <div :class="styles.header">
        <DrawerClose
          :controls="id ?? drawerId"
          :close-label="closeLabel"
          autofocus
          @close="open = false"
        />
      </div>
      <div :class="styles.body"><slot /></div>
    </NativeModal>
  </Attrs>
</template>
