<script setup lang="ts">
import { ref } from 'vue';
import { Switch, SwitchMode } from '@dads-ui/vue/switch';

const furigana = ref(false);
const mode = ref('short');
</script>

<template>
  <form aria-label="表示設定" class="grid gap-6" @submit.prevent>
    <Switch
      v-model="furigana"
      label="ふりがな表示"
      support-text="見出しのふりがなの表示を切り替えます。"
      name="furigana"
      value="visible"
    />
    <SwitchMode
      v-model="mode"
      label="説明の長さ"
      name="description"
      :options="[
        { label: '短い', value: 'short' },
        { label: '詳しい', value: 'full' },
      ]"
    />
    <section>
      <h2>
        <ruby v-if="furigana">申請<rt>しんせい</rt></ruby
        ><template v-else>申請</template>
      </h2>
      <p>
        {{
          mode === 'short'
            ? '書類を提出します。'
            : '必要な書類をそろえて、窓口または郵送で提出します。'
        }}
      </p>
    </section>
  </form>
</template>
