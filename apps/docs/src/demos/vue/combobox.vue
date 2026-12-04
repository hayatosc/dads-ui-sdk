<script setup lang="ts">
import { shallowRef } from 'vue';
import DadsCombobox from '@dads-ui/vue/combobox';

const prefectures = [
  '北海道',
  '青森県',
  '岩手県',
  '宮城県',
  '東京都',
  '神奈川県',
  '愛知県',
  '大阪府',
  '福岡県',
  '沖縄県',
];

const procedures = [
  '転入届',
  '転出届',
  '住民票の写し交付申請',
  'マイナンバーカード更新',
  '印鑑登録申請',
  '児童手当認定請求',
  '国民健康保険加入手続き',
];

const municipalities = [
  '東京都千代田区',
  '東京都中央区',
  '東京都港区',
  '東京都新宿区',
  '東京都渋谷区',
];

const departments = ['市民課', '税務課', '福祉課', '子育て支援課', '環境課'];

const prefecture = shallowRef<string | null>(null);
const procedure = shallowRef<string | null>(null);
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">選択支援（候補からのみ選択）</h2>
      <div class="max-w-sm">
        <DadsCombobox
          v-model="prefecture"
          name="prefecture"
          mode="selection"
          label="都道府県"
          description="候補を検索してリストから選択してください。"
          :options="prefectures"
        />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">入力支援（自由入力＋候補提示）</h2>
      <div class="max-w-sm">
        <DadsCombobox
          v-model="procedure"
          name="procedure"
          mode="suggestion"
          label="手続き名"
          description="候補から選択するか、任意の手続き名を直接入力できます。"
          :options="procedures"
        />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">初期値あり・必須</h2>
      <div class="max-w-sm">
        <DadsCombobox
          name="municipality"
          mode="selection"
          label="申請窓口の自治体"
          required
          default-value="東京都千代田区"
          :options="municipalities"
        />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">エラー状態</h2>
      <div class="max-w-sm">
        <DadsCombobox
          name="department"
          mode="selection"
          label="提出先の部署"
          required
          error="提出先の部署を選択してください。"
          :options="departments"
        />
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">無効状態</h2>
      <div class="max-w-sm space-y-4">
        <DadsCombobox
          name="disabled-prefecture"
          mode="selection"
          label="管轄都道府県"
          description="住所変更前は変更できません。"
          default-value="東京都"
          disabled
          :options="prefectures"
        />
        <DadsCombobox
          name="disabled-procedure"
          mode="suggestion"
          label="申請区分"
          default-value="住民票の写し交付申請"
          disabled
          :options="procedures"
        />
      </div>
    </section>
  </div>
</template>
