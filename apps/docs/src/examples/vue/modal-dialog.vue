<script setup lang="ts">
import { ref, useId } from 'vue';
import { ModalDialog } from '@dads-ui/vue/modal-dialog';
import { cn } from 'cn';

const secondaryClass = cn(
  'min-h-11 px-4',
  'rounded-(--dads-radius-md) border border-current',
  'font-bold text-(--color-key-800)',
);
const open = ref(false);
const draft = ref('窓口の受付時間を確認する');
const id = useId();

function deleteDraft() {
  draft.value = '';
  open.value = false;
}
</script>

<template>
  <div class="space-y-4">
    <h2 class="font-bold">手続きメモ</h2>
    <label class="block">
      下書き
      <input v-model="draft" class="block rounded-sm border p-2" />
    </label>
    <button
      type="button"
      :class="secondaryClass"
      :aria-controls="id"
      aria-haspopup="dialog"
      @click="open = true"
    >
      下書きを消去
    </button>
    <ModalDialog :id="id" v-model:open="open">
      <template #title>下書きを消去しますか？</template>
      <p>
        {{ draft ? 'このページに入力した次のメモを消去します。' : '消去する下書きはありません。' }}
      </p>
      <p class="mt-2 font-bold">{{ draft || '（空のメモ）' }}</p>
      <template v-if="draft" #actions>
        <div class="flex flex-wrap justify-end gap-3">
          <button type="button" :class="secondaryClass" @click="open = false">キャンセル</button>
          <button
            type="button"
            class="min-h-11 rounded-(--dads-radius-md) bg-(--color-key-800) px-4 font-bold text-dads-white"
            @click="deleteDraft"
          >
            消去する
          </button>
        </div>
      </template>
    </ModalDialog>
  </div>
</template>
