<script setup lang="ts">
import { shallowRef } from 'vue';
import { FileUpload } from '@dads-ui/vue/file-upload';

const preview = shallowRef('');

function submit(event: SubmitEvent) {
  if (!(event.currentTarget instanceof HTMLFormElement)) return;
  const names = new FormData(event.currentTarget)
    .getAll('documents')
    .flatMap((file) => (file instanceof File && file.name ? [file.name] : []));
  preview.value = names.length ? names.join('、') : '添付なし';
}
</script>

<template>
  <form class="space-y-4" enctype="multipart/form-data" @submit.prevent="submit">
    <FileUpload
      label="添付資料"
      description="画像（PNG・JPEG・GIF）、Office文書、PDFを添付できます。5件まで、1件5MB以下、合計10MB以下。"
      accept=".png,.jpg,.jpeg,.gif,.xlsx,.xls,.docx,.doc,.pptx,.ppt,.pdf"
      :max-files="5"
      :max-file-bytes="5 * 1024 ** 2"
      :max-total-bytes="10 * 1024 ** 2"
      name="documents"
      multiple
      @files-change="preview = ''"
    />
    <button type="submit" class="underline">添付内容を確認</button>
    <p aria-live="polite">{{ preview && `確認結果：${preview}` }}</p>
  </form>
</template>
