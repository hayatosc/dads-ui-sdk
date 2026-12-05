<script setup lang="ts">
defineProps<{
  label: string;
  for?: string;
  size: 'sm' | 'md' | 'lg';
  classes: { root: string; control: string; label: string };
}>();
defineSlots<{
  label?: () => unknown;
  default: () => unknown;
}>();
</script>

<template>
  <label :for="$props.for" :class="classes.root" v-bind="{ 'data-size': size }">
    <span :class="classes.control"><slot /></span>
    <span :class="classes.label"><slot name="label">{{ label }}</slot></span>
  </label>
</template>
