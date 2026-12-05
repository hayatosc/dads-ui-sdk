<script setup lang="ts">
import { shallowRef } from 'vue';
import { Textarea as DadsTextarea } from '@dads-ui/vue/textarea';

const note = shallowRef('');
const submitted = shallowRef('');

function submit(event: SubmitEvent) {
  if (event.currentTarget instanceof HTMLFormElement) {
    submitted.value = `送信内容: ${new FormData(event.currentTarget).get('note')}`;
  }
}
</script>

<template>
  <form aria-label="問い合わせ" class="grid gap-6" @submit.prevent="submit">
    <DadsTextarea
      v-model="note"
      label="問い合わせ内容（100文字以内）"
      name="note"
      support-text="個人を特定できる情報は記入しないでください。"
      :rows="4"
      :cols="40"
      :character-limit="100"
    />
    <DadsTextarea
      label="追加の連絡事項"
      name="followup"
      support-text="追加受付の期間外です。"
      :default-value="'受付済み\n担当者が確認中です。'"
      :rows="2"
      disabled
    />
    <button type="submit" class="justify-self-start underline">送信</button>
    <output v-if="submitted" class="whitespace-pre-wrap">{{ submitted }}</output>
  </form>
</template>
