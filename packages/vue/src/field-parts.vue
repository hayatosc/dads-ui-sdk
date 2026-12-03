<script setup lang="ts">
import { computed, useId } from 'vue';
import { fieldAssociation, type FieldAssociation } from '@dads-ui/core/field-parts.model';
import { styles } from '@dads-ui/styles/field-parts';

interface FieldProps {
  id?: string | undefined;
  label: string;
  supportText?: string | undefined;
  errorText?: string | undefined;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
  readonly?: boolean | undefined;
  ariaDescribedby?: FieldAssociation['aria-describedby'];
  ariaInvalid?: FieldAssociation['aria-invalid'];
}

const props = defineProps<FieldProps>();
defineSlots<{
  label?: () => unknown;
  default: (control: FieldAssociation & { id: string }) => unknown;
}>();

const size = 'md';
const generatedId = useId();
const controlId = computed(() => props.id ?? generatedId);
const association = computed(() =>
  fieldAssociation(controlId.value, {
    supportText: props.supportText,
    errorText: props.errorText,
    'aria-describedby': props.ariaDescribedby,
    'aria-invalid': props.ariaInvalid,
  }),
);
</script>

<template>
  <div :class="styles.root" v-bind="{ 'data-size': size }">
    <label :for="controlId" :class="styles.label(size)">
      <slot name="label">{{ label }}</slot>
      <span v-if="required" :class="styles.requirement" v-bind="{ 'data-required': 'true' }">
        ※必須
      </span>
      <span v-if="disabled || readonly" :class="styles.status">{{
        disabled ? '無効' : '編集不可'
      }}</span>
    </label>
    <p v-if="association.supportId" :id="association.supportId" :class="styles.supportText">
      {{ supportText }}
    </p>
    <div :class="styles.field">
      <slot v-bind="{ id: controlId, ...association.aria }" />
      <p v-if="association.errorId" :id="association.errorId" :class="styles.errorText(size)">
        {{ errorText }}
      </p>
    </div>
  </div>
</template>
