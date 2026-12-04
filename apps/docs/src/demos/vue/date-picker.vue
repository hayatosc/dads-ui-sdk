<script setup lang="ts">
import { shallowRef } from 'vue';
import DadsButton from '@dads-ui/vue/button';
import DatePicker, { Calendar } from '@dads-ui/vue/date-picker';

const calendarDate = shallowRef<string | null>(null);
const validationMessage = shallowRef('');

function onValidate(event: SubmitEvent) {
  if (!(event.currentTarget instanceof HTMLFormElement)) return;
  const value = new FormData(event.currentTarget).get('reservation-date');
  validationMessage.value = typeof value === 'string' && value ? `予約希望日：${value}` : '';
}
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">統合型</h2>
      <DatePicker
        layout="consolidated"
        label="生年月日"
        name="birth-date"
        description="例：1990年05月15日（半角数字で入力してください）"
      />
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">分割型</h2>
      <DatePicker
        layout="separated"
        label="転入予定日"
        name="move-in-date"
        description="年・月・日をそれぞれ半角数字で入力してください。"
      />
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">カレンダー付き・統合型</h2>
      <DatePicker
        layout="consolidated"
        with-calendar
        label="来庁希望日"
        name="visit-date"
        default-value="2026-10-16"
        description="直接入力するか、カレンダーから選択してください。"
      />
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">カレンダー付き・分割型</h2>
      <DatePicker
        layout="separated"
        with-calendar
        label="証明書の発行希望日"
        name="issue-date"
        description="直接入力またはカレンダーから日付を選択できます。"
      />
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">サイズ一覧</h2>
      <div class="space-y-4">
        <DatePicker size="lg" with-calendar label="対象日" name="size-lg" />
        <DatePicker size="md" with-calendar label="対象日" name="size-md" />
        <DatePicker size="sm" with-calendar label="対象日" name="size-sm" />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">読み取り専用</h2>
      <DatePicker
        with-calendar
        readonly
        label="申請受付日"
        name="accepted-date"
        default-value="2026-04-01"
        description="受付完了後は変更できません。"
      />
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">エラー検証（必須・期間指定）</h2>
      <form class="space-y-4" @submit.prevent="onValidate">
        <DatePicker
          with-calendar
          required
          min="2026-04-01"
          max="2027-03-31"
          label="予約希望日（必須）"
          name="reservation-date"
          description="2026年4月1日〜2027年3月31日の日付を入力してください。未入力や範囲外のまま検証するとエラーが表示されます。"
          @update:model-value="validationMessage = ''"
        />
        <DadsButton type="submit" variant="outline" size="sm">入力を検証</DadsButton>
        <p v-if="validationMessage" class="text-sm text-dads-gray-700" role="status">
          {{ validationMessage }}
        </p>
      </form>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">無効状態</h2>
      <div class="space-y-4">
        <DatePicker
          with-calendar
          disabled
          label="交付予定日"
          name="disabled-date"
          default-value="2026-05-01"
        />
        <DatePicker
          with-calendar
          aria-disabled="true"
          label="交付予定日"
          name="aria-disabled-date"
          default-value="2026-05-01"
        />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">単体カレンダー</h2>
      <div class="space-y-3">
        <Calendar v-model="calendarDate" label="窓口予約日の選択" />
        <p class="text-sm text-dads-gray-700" role="status">
          選択中の日付：{{ calendarDate ?? '未選択' }}
        </p>
      </div>
    </section>
  </div>
</template>
