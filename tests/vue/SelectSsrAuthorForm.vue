<script setup lang="ts">
import { shallowRef, type ObjectDirective } from 'vue';
import { Select } from '@dads-ui/vue/select';

const model = shallowRef('desk');
const mailCopies = [
  { key: 'first', value: 'mail' },
  { key: 'last', value: 'mail' },
];
const proposals = shallowRef(0);
const revision = shallowRef(0);
const vAuthor: ObjectDirective<HTMLOptionElement> = {
  beforeMount(option) {
    const field = option.closest('select');
    if (!field) return;
    switch (new URLSearchParams(location.search).get('author')) {
      case 'desk':
        option.defaultSelected = false;
        option.selected = true;
        break;
      case 'third':
        field.value = 'appointment';
        break;
      case 'none':
        field.selectedIndex = -1;
        break;
    }
  },
};
</script>

<template>
  <form>
    <Select
      v-for="controlled in [false, true]"
      :key="String(controlled)"
      :label="controlled ? 'Controlled' : 'Default'"
      :name="controlled ? 'controlled-author' : 'default-author'"
      v-bind="controlled ? { modelValue: model } : { defaultValue: 'desk' }"
      @update:model-value="proposals++"
    >
      <option value="">Select an option</option>
      <option v-author value="desk">Desk</option>
      <optgroup label="Other methods">
        <option value="appointment">Appointment</option>
        <option
          v-for="copy in mailCopies"
          :key="copy.key"
          :value="copy.value"
          :title="`Revision ${revision}`"
        >
          Mail ({{ copy.key }})
        </option>
      </optgroup>
    </Select>
    <output id="author-proposals">{{ proposals }}</output>
    <button
      type="button"
      @click="
        model = 'appointment';
        revision++;
      "
    >
      Update model and options
    </button>
  </form>
</template>
