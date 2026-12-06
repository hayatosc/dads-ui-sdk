<script setup lang="ts">
import { shallowRef } from 'vue';
import { DatePicker, Calendar } from '@dads-ui/vue/date-picker';
import { Select } from '@dads-ui/vue/select';

const unspecified = shallowRef(false);
const confirmation = shallowRef('');
const selected = shallowRef<string | null>(null);
const layout = shallowRef<'consolidated' | 'separated'>('consolidated');
const manual = shallowRef('');

function confirmVisit(event: SubmitEvent) {
  if (!(event.currentTarget instanceof HTMLFormElement)) return;
  const date = new FormData(event.currentTarget).get('visit');
  confirmation.value = typeof date === 'string' ? date : '指定しない';
}

function confirmManual(event: SubmitEvent) {
  if (!(event.currentTarget instanceof HTMLFormElement)) return;
  const date = new FormData(event.currentTarget).get('manual');
  manual.value = typeof date === 'string' ? date : '';
}
</script>

<template>
  <div class="space-y-8">
    <form aria-label="来庁希望日の指定" class="space-y-4" @submit.prevent="confirmVisit">
      <label>
        <input type="checkbox" v-model="unspecified" @change="confirmation = ''" />
        希望日を指定しない
      </label>
      <DatePicker
        with-calendar
        :disabled="unspecified"
        label="来庁希望日（必須）"
        name="visit"
        default-value="2026-10-16"
        required
        description="例：2026年10月16日。直接入力するか、カレンダーから選択してください。"
        @update:model-value="confirmation = ''"
      />
      <button class="underline" type="submit">希望日を確認</button>
      <p aria-live="polite">{{ confirmation && `来庁希望日：${confirmation}` }}</p>
    </form>
    <form aria-labelledby="manual-date-heading" class="space-y-4" @submit.prevent="confirmManual">
      <h2 id="manual-date-heading" class="font-bold">カレンダーなしの日付入力</h2>
      <Select v-model="layout" label="入力欄の形式" block-size="sm">
        <option value="consolidated">統合型</option>
        <option value="separated">分割型</option>
      </Select>
      <DatePicker
        :layout="layout"
        label="対象日"
        name="manual"
        description="年・月・日を直接入力してください。"
        @update:model-value="manual = ''"
      />
      <button class="underline" type="submit">対象日を確認</button>
      <output aria-label="送信した対象日">{{ manual }}</output>
    </form>
    <section>
      <h2 class="mb-2 font-bold">単体のカレンダー</h2>
      <Calendar v-model="selected" label="予約日の選択" />
      <p>選択中の日付：<output aria-label="選択中の日付">{{ selected ?? '未選択' }}</output></p>
    </section>
  </div>
</template>
