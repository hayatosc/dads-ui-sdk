<script setup lang="ts">
import { shallowRef } from 'vue';
import { Combobox as DadsCombobox } from '@dads-ui/vue/combobox';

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

const departments = ['市民課', '税務課', '福祉課', '子育て支援課', '環境課'];

const prefecture = shallowRef<string | null>(null);
const procedure = shallowRef<string | null>(null);
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">選択補助</h2>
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
      <h2 class="text-base font-bold text-solid-gray-800">入力補助</h2>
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
      <h2 class="text-base font-bold text-solid-gray-800">エラー・無効状態</h2>
      <div class="max-w-sm space-y-4">
        <DadsCombobox
          name="department"
          mode="selection"
          label="提出先の部署"
          required
          error="提出先の部署を選択してください。"
          :options="departments"
        />
        <DadsCombobox
          name="disabled-prefecture"
          mode="selection"
          label="管轄都道府県"
          description="住所変更前は変更できません。"
          default-value="東京都"
          disabled
          :options="prefectures"
        />
      </div>
    </section>
  </div>
</template>
