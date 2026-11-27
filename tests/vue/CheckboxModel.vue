<script setup lang="ts">
import { computed, shallowRef } from 'vue';
import Checkbox from '@dads-ui/vue/checkbox';

const enabled = shallowRef<boolean>();
const delivery = shallowRef<'mail' | 'off'>('off');
const customValues = shallowRef(true);
const preference = shallowRef<boolean | 'yes' | null>(false);
const preferenceTrue = computed<'yes' | undefined>(() => (customValues.value ? 'yes' : undefined));
const preferenceFalse = computed(() => (customValues.value ? null : undefined));
const topics = shallowRef(new Set<'news' | 'updates'>(['news']));
const uninitializedTopics = shallowRef<string[]>();
const tuple = shallowRef<[string]>(['news']);
const narrowTopics = shallowRef<'news'[]>([]);
const optionalDelivery = shallowRef<{ trueValue?: 'mail' }>({});
const optionalTopic = shallowRef<{ value?: 'news' }>({});
</script>

<template>
  <form>
    <Checkbox v-model="enabled" label="Enable alerts" name="alerts" />
    <template v-if="false">
      <!-- @vue-expect-error the scalar override must not write a string into a boolean model -->
      <Checkbox v-model="enabled" label="Invalid boolean model" true-value="yes" />
      <!-- @vue-expect-error an omitted false-value emits false, not a string -->
      <Checkbox v-model="delivery" label="Invalid string model" true-value="mail" />
      <!-- @vue-expect-error an unset collection takes Vue's scalar branch -->
      <Checkbox v-model="uninitializedTopics" label="Unset collection" value="news" />
      <!-- @vue-expect-error Vue can change the length of a collection -->
      <Checkbox v-model="tuple" label="Tuple" value="news" />
      <!-- @vue-expect-error an undeclared value contributes the string 'on' -->
      <Checkbox v-model="narrowTopics" label="Missing value" />
      <!-- @vue-expect-error binding the optional property explicitly accounts for the true fallback -->
      <Checkbox
        v-model="delivery"
        label="Optional delivery"
        :true-value="optionalDelivery.trueValue"
        false-value="off"
      />
      <!-- @vue-expect-error binding the optional property explicitly accounts for the 'on' fallback -->
      <Checkbox v-model="narrowTopics" label="Optional topic" :value="optionalTopic.value" />
      <!-- @vue-expect-error the option does not belong to the Set's element type -->
      <Checkbox v-model="topics" label="Invalid Set value" value="events" />
      <Checkbox
        v-model="delivery"
        label="Delivery with explicit default"
        :true-value="optionalDelivery.trueValue ?? 'mail'"
        false-value="off"
      />
      <Checkbox
        v-model="narrowTopics"
        label="Topic with explicit default"
        :value="optionalTopic.value ?? 'news'"
      />
    </template>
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
