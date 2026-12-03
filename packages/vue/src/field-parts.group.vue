<script setup lang="ts">
import { cn } from '@dads-ui/styles/dads-cn';
import { computed, normalizeClass, provide, useId, type FieldsetHTMLAttributes } from 'vue';
import { fieldAssociation, type FieldAssociation } from '@dads-ui/core/field-parts.model';
import { styles } from '@dads-ui/styles/field-parts';
import { fieldGroupAssociationKey } from './field-parts.context';

interface FieldGroupProps {
  label: string;
  id?: string | undefined;
  size?: 'sm' | 'md' | 'lg';
  supportText?: string | undefined;
  errorText?: string | undefined;
  class?: FieldsetHTMLAttributes['class'];
  ariaDescribedby?: FieldAssociation['aria-describedby'];
  ariaInvalid?: FieldAssociation['aria-invalid'];
}

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<FieldGroupProps>(), { size: 'md' });
defineSlots<{
  label?: () => unknown;
  default?: () => unknown;
}>();

const generatedId = useId();
const groupId = computed(() => props.id ?? generatedId);
const association = computed(() =>
  fieldAssociation(groupId.value, {
    supportText: props.supportText,
    errorText: props.errorText,
    'aria-describedby': props.ariaDescribedby,
    'aria-invalid': props.ariaInvalid,
  }),
);
provide(fieldGroupAssociationKey, () => association.value.aria);
</script>

<template>
  <fieldset
    v-bind="$attrs"
    :aria-describedby="association.aria['aria-describedby']"
    :aria-invalid="association.aria['aria-invalid']"
    :data-size="size"
    :id="groupId"
    :class="cn(styles.root, normalizeClass(props.class))"
  >
    <legend :class="styles.legend">
      <span :class="styles.label(size)"><slot name="label">{{ label }}</slot></span>
    </legend>
    <p v-if="association.supportId" :id="association.supportId" :class="styles.supportText">
      {{ supportText }}
    </p>
    <div :class="styles.field">
      <slot />
      <p v-if="association.errorId" :id="association.errorId" :class="styles.errorText(size)">
        {{ errorText }}
      </p>
    </div>
  </fieldset>
</template>
