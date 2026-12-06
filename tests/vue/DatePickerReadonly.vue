<script setup lang="ts">
import { DatePicker } from '@dads-ui/vue/date-picker';
</script>

<template>
  <form aria-label="Visit">
    <DatePicker
      label="Date"
      name="visit"
      default-value="2025-02-15"
      readonly
      with-calendar
      required
    />
  </form>
</template>
