<script setup lang="ts">
import { computed, shallowRef } from 'vue';
import { Checkbox } from '@dads-ui/vue/checkbox';

const enabled = shallowRef<boolean>();
const delivery = shallowRef<'mail' | 'off'>('off');
const customValues = shallowRef(true);
const preference = shallowRef<boolean | 'yes' | null>(false);
const preferenceTrue = computed<'yes' | undefined>(() => (customValues.value ? 'yes' : undefined));
const preferenceFalse = computed(() => (customValues.value ? null : undefined));
const topics = shallowRef(new Set<'news' | 'updates'>(['news']));
</script>

<template>
  <form>
    <Checkbox v-model="enabled" label="Enable alerts" name="alerts" />
    <Checkbox
      v-model="delivery"
      label="Deliver by mail"
      name="delivery"
      value="postal"
      true-value="mail"
      false-value="off"
    />
    <output aria-label="Delivery settings">{{ enabled }}:{{ delivery }}</output>
    <button type="button" @click="delivery = 'mail'">Enable mail from parent</button>
  </form>
  <form>
    <Checkbox
      v-model="preference"
      label="Preference"
      :true-value="preferenceTrue"
      :false-value="preferenceFalse"
    />
    <output aria-label="Preference value">{{ JSON.stringify(preference) }}</output>
    <button type="button" @click="customValues = false">Remove custom values</button>
    <Checkbox v-model="topics" label="News" name="topic" value="news" />
    <Checkbox v-model="topics" label="Updates" name="topic" value="updates" />
    <output aria-label="Topics">{{ JSON.stringify([...topics]) }}</output>
  </form>
</template>
