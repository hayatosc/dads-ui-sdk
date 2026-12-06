<script setup lang="ts">
import { isAriaDisabled } from '@dads-ui/core/aria-disabled';
import {
  computed,
  h,
  normalizeClass,
  Text,
  useAttrs,
  useSlots,
  type AnchorHTMLAttributes,
  type VNode,
} from 'vue';
import { buttonClasses, type Appearance } from './button.classes';
import { typedAttrs } from '../typed-attrs';

interface ButtonLinkProps {
  href: string;
  variant?: NonNullable<Appearance['variant']>;
  size?: NonNullable<Appearance['size']>;
  ariaDisabled?: boolean | 'true' | 'false';
  class?: AnchorHTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<ButtonLinkProps>(), { variant: 'solid-fill', size: 'md' });
defineSlots<{ default?: () => unknown }>();

const Attrs = typedAttrs<Omit<AnchorHTMLAttributes, keyof ButtonLinkProps>>();
const inert = computed(() => isAriaDisabled(props.ariaDisabled));
const attrs = useAttrs();
// Without href the link would leave the tab order, which DADS asks to keep.
function tabindex() {
  const authored = attrs.tabindex;
  return typeof authored === 'number' || typeof authored === 'string' ? authored : 0;
}
function preventActivation(event: MouseEvent) {
  event.preventDefault();
  event.stopImmediatePropagation();
}
const slots = useSlots();
// Wrap direct text nodes in <span> because CSS text-box does not inherit into anonymous flex items.
function ButtonContent(): VNode[] {
  return (slots.default?.() ?? []).map((node) =>
    node.type === Text && typeof node.children === 'string' && node.children.trim().length > 0
      ? h('span', null, [node])
      : node,
  );
}
</script>

<template>
  <Attrs v-slot="native" v-bind="$attrs">
    <a
      v-bind="{
        ...native,
        ...(inert && { role: 'link', tabindex: tabindex() }),
        'data-type': variant,
        'data-size': size,
        ...(inert && { onClickCapture: preventActivation }),
      }"
      :href="inert ? undefined : href"
      :aria-disabled="ariaDisabled"
      :class="buttonClasses(variant, size, normalizeClass(props.class))"
    >
      <ButtonContent />
    </a>
  </Attrs>
</template>
