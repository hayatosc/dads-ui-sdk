<script setup lang="ts">
import { shallowRef } from 'vue';
import { Checkbox } from '@dads-ui/vue/checkbox';

const enabled = shallowRef<boolean>();
const delivery = shallowRef<'mail' | 'off'>('off');
const topics = shallowRef(new Set<'news' | 'updates'>(['news']));
const uninitializedTopics = shallowRef<string[]>();
const tuple = shallowRef<[string]>(['news']);
const narrowTopics = shallowRef<'news'[]>([]);
const optionalDelivery = shallowRef<{ trueValue?: 'mail' }>({});
const optionalTopic = shallowRef<{ value?: 'news' }>({});
</script>

<template>
  <Checkbox v-model="enabled" label="Invalid boolean model" true-value="yes" />
  <Checkbox v-model="delivery" label="Invalid string model" true-value="mail" />
  <Checkbox v-model="uninitializedTopics" label="Unset collection" value="news" />
  <Checkbox v-model="tuple" label="Tuple" value="news" />
  <Checkbox v-model="narrowTopics" label="Missing value" />
  <Checkbox
    v-model="delivery"
    label="Optional delivery"
    :true-value="optionalDelivery.trueValue"
    false-value="off"
  />
  <Checkbox v-model="narrowTopics" label="Optional topic" :value="optionalTopic.value" />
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
  <Checkbox v-model="topics" label="Valid Set value" value="updates" />
</template>
