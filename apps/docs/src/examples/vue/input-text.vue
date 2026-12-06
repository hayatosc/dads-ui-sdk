<script setup lang="ts">
import { shallowRef } from 'vue';
import { InputText as DadsInputText } from '@dads-ui/vue/input-text';

const initialEmail = 'person@example.jp';
const email = shallowRef(initialEmail);
const error = shallowRef<string>();
const submitted = shallowRef('');

function validateEmail(event: Event) {
  const input = event.currentTarget;
  if (!(input instanceof HTMLInputElement)) return;
  if (input.validity.valueMissing) error.value = 'メールアドレスを入力してください。';
  else if (input.validity.typeMismatch)
    error.value = 'メールアドレスを正しい形式で入力してください。';
  else error.value = undefined;
}

function clearError(event: Event) {
  if (event.currentTarget instanceof HTMLInputElement && event.currentTarget.validity.valid) {
    error.value = undefined;
  }
}

function submit(event: SubmitEvent) {
  if (event.currentTarget instanceof HTMLFormElement) {
    const data = new FormData(event.currentTarget);
    submitted.value = `送信内容: ${data.get('email')}（${data.get('receipt')}）`;
  }
}

function reset() {
  email.value = initialEmail;
  error.value = undefined;
  submitted.value = '';
}
</script>

<template>
  <form aria-label="連絡先" class="grid gap-6" @submit.prevent="submit" @reset.prevent="reset">
    <DadsInputText
      v-model="email"
      label="メールアドレス"
      type="email"
      name="email"
      autocomplete="email"
      required
      support-text="申請内容の控えを受け取るアドレスです。"
      :error-text="error"
      @blur="validateEmail"
      @invalid="validateEmail"
      @input="clearError"
    />
    <DadsInputText
      label="受付番号"
      name="receipt"
      block-size="md"
      default-value="A-102"
      readonly
      support-text="受付時に発行されるため変更できません。"
    />
    <DadsInputText
      label="代理人の連絡先"
      type="email"
      name="representative"
      block-size="md"
      default-value="office@example.jp"
      disabled
      support-text="本人による申請では使用しません。"
    />
    <div class="flex gap-4">
      <button type="submit" class="underline">送信</button>
      <button type="reset" class="underline">初期値に戻す</button>
    </div>
    <output v-if="submitted">{{ submitted }}</output>
  </form>
</template>
