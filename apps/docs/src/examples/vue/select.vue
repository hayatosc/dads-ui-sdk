<script setup lang="ts">
import { shallowRef } from 'vue';
import { Select as DadsSelect } from '@dads-ui/vue/select';

const groups = [
  { label: '関東', options: [{ label: '東京都' }, { label: '神奈川県' }] },
  { label: '近畿', options: [{ label: '京都府' }, { label: '大阪府', disabled: true }] },
];
const prefecture = shallowRef('');
const error = shallowRef<string>();
const submitted = shallowRef('');

function validatePrefecture(event: Event) {
  if (event.currentTarget instanceof HTMLSelectElement) {
    error.value = event.currentTarget.validity.valueMissing
      ? '都道府県を選択してください。'
      : undefined;
  }
}

function submit(event: SubmitEvent) {
  if (event.currentTarget instanceof HTMLFormElement) {
    const data = new FormData(event.currentTarget);
    submitted.value = `送信内容：${data.get('prefecture')}（${data.get('reception')}）`;
  }
}

function reset() {
  prefecture.value = '';
  error.value = undefined;
  submitted.value = '';
}
</script>

<template>
  <form aria-label="受付情報" class="grid gap-6" @submit.prevent="submit" @reset="reset">
    <DadsSelect
      v-model="prefecture"
      label="都道府県"
      name="prefecture"
      required
      support-text="お住まいの地域を選んでください。"
      :error-text="error"
      @blur="validatePrefecture"
      @change="validatePrefecture"
      @invalid="validatePrefecture"
    >
      <option value="" selected>選択してください</option>
      <optgroup v-for="group in groups" :key="group.label" :label="group.label">
        <option v-for="option in group.options" :key="option.label" :disabled="option.disabled">
          {{ option.label }}
        </option>
      </optgroup>
    </DadsSelect>
    <DadsSelect label="受付方法" name="reception" default-value="窓口" block-size="md">
      <option>オンライン</option>
      <option>窓口</option>
    </DadsSelect>
    <DadsSelect
      label="相談方法"
      name="consultation"
      default-value="窓口"
      block-size="sm"
      disabled
      support-text="現在、相談の受付を休止しています。"
    >
      <option>オンライン</option>
      <option>窓口</option>
    </DadsSelect>
    <div class="flex gap-4">
      <button type="submit" class="underline">送信</button>
      <button type="reset" class="underline">初期値に戻す</button>
    </div>
    <output v-if="submitted">{{ submitted }}</output>
  </form>
</template>
