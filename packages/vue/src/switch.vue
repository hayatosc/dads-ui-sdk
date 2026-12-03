<script lang="ts">
export { default as SwitchMode } from './switch.mode.vue';
</script>

<script setup lang="ts">
import { computed, getCurrentInstance, normalizeClass, type ButtonHTMLAttributes } from 'vue';
import { cn } from '@dads-ui/styles/dads-cn';
import {
  Switch as SdkSwitch,
  SwitchThumb,
  type SwitchCheckedChangeReason,
} from '@ui-sdk/vue/switch';
import type { ChangeDetails } from '@ui-sdk/core';
import { styles } from '@dads-ui/styles/switch';
import Field from './field-parts.vue';
import { typedAttrs } from './typed-attrs';

interface SwitchProps {
  label: string;
  id?: string | undefined;
  supportText?: string | undefined;
  errorText?: string | undefined;
  class?: ButtonHTMLAttributes['class'];
  name?: string | undefined;
  value?: string | undefined;
  form?: string | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  readonly?: boolean | undefined;
  defaultChecked?: boolean | undefined;
  checked?: boolean | undefined;
  modelValue?: boolean | undefined;
  ariaDescribedby?: ButtonHTMLAttributes['aria-describedby'];
  ariaInvalid?: ButtonHTMLAttributes['aria-invalid'];
}

defineOptions({ inheritAttrs: false });
// Keep an unbound model undefined so the SDK owns default checkedness and reset.
const props = withDefaults(defineProps<SwitchProps>(), {
  defaultChecked: undefined,
  checked: undefined,
  modelValue: undefined,
});
const emit = defineEmits<{
  checkedChange: [checked: boolean, details: ChangeDetails<SwitchCheckedChangeReason>];
  'update:modelValue': [checked: boolean];
  'update:checked': [checked: boolean];
}>();
defineSlots<{ label?: () => unknown }>();
const editableRequired = computed(() => props.required && !props.readonly);
const instance = getCurrentInstance();

const Attrs =
  typedAttrs<
    Omit<
      ButtonHTMLAttributes,
      | keyof SwitchProps
      | 'type'
      | 'role'
      | 'aria-checked'
      | 'aria-required'
      | 'aria-readonly'
      | 'aria-disabled'
    >
  >();

function sdkProps() {
  // Resolved props cannot distinguish an omitted binding from an explicitly bound undefined.
  const rawProps = instance?.vnode.props;
  return {
    ...(props.name !== undefined && { name: props.name }),
    ...(props.value !== undefined && { value: props.value }),
    ...(props.form !== undefined && { form: props.form }),
    ...(props.defaultChecked !== undefined && { defaultChecked: props.defaultChecked }),
    ...(rawProps != null && 'checked' in rawProps && { checked: props.checked ?? false }),
    ...(rawProps != null &&
      ('modelValue' in rawProps || 'model-value' in rawProps) && {
        modelValue: props.modelValue ?? false,
      }),
  };
}

function activateOnEnter(event: KeyboardEvent) {
  if (event.defaultPrevented || !(event.currentTarget instanceof HTMLButtonElement)) return;
  // DADS activates the switch on Enter instead of the SDK's implicit form submission.
  event.preventDefault();
  event.stopPropagation();
  if (!event.repeat) event.currentTarget.click();
}
</script>

<template>
  <Field
    :id="id"
    :label="label"
    :support-text="supportText"
    :error-text="errorText"
    :disabled="disabled"
    :readonly="readonly"
    :required="editableRequired"
    :ariaDescribedby="ariaDescribedby"
    :ariaInvalid="ariaInvalid"
  >
    <template v-if="$slots.label" #label><slot name="label" /></template>
    <template #default="control">
      <span :class="styles.switchOnOff">
        <Attrs v-slot="native" v-bind="$attrs">
          <SdkSwitch
            v-bind="{ ...native, ...control, ...sdkProps(), 'aria-disabled': undefined }"
            :class="cn(styles.switchOnOffButton, normalizeClass(props.class))"
            :disabled="disabled"
            :read-only="readonly"
            :required="editableRequired"
            @keydown.enter.capture="activateOnEnter"
            @checked-change="(checked, details) => emit('checkedChange', checked, details)"
            @update:model-value="emit('update:modelValue', $event)"
            @update:checked="emit('update:checked', $event)"
          >
            <span :class="styles.switchOnOffTrack" aria-hidden="true">
              <SwitchThumb :class="styles.switchOnOffThumb">
                <svg :class="styles.switchOnOffIcon" width="24" height="24" viewBox="0 0 24 24">
                  <path d="m10.4 16.3-4.1-4.1 1.2-1.3 2.9 2.9 6-6.1 1.3 1.2z" fill="currentColor" />
                </svg>
              </SwitchThumb>
            </span>
          </SdkSwitch>
        </Attrs>
      </span>
    </template>
  </Field>
</template>
