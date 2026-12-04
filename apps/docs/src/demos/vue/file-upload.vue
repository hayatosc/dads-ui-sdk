<script setup lang="ts">
import FileUpload, { type ExistingUpload } from '@dads-ui/vue/file-upload';

const existingDocuments: readonly ExistingUpload[] = [
  { id: 'doc-1', name: '住民票の写し.pdf', size: 245760 },
  { id: 'doc-2', name: '本人確認書類_表面.jpg', size: 1258291 },
];

const erroredDocuments: readonly ExistingUpload[] = [
  {
    id: 'err-1',
    name: '申請書_旧様式.exe',
    size: 102400,
    errors: ['指定のファイル形式を選択してください。'],
  },
  {
    id: 'err-2',
    name: '高解像度スキャン.pdf',
    size: 8388608,
    errors: ['ファイルサイズは5MB以下にしてください。'],
  },
];

const lockedDocuments: readonly ExistingUpload[] = [
  { id: 'locked-1', name: '提出済み申請書.pdf', size: 512000 },
];
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">基本（ドロップエリア拡大可能）</h2>
      <FileUpload
        label="添付書類"
        description="PDF・JPEG・PNG形式、5件まで（1件5MB以下、合計10MB以下）。"
        accept=".pdf,.jpg,.jpeg,.png"
        :max-files="5"
        :max-file-bytes="5 * 1024 ** 2"
        :max-total-bytes="10 * 1024 ** 2"
        name="documents"
        multiple
        drop-area="expandable"
      />
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">登録済みファイルあり</h2>
      <FileUpload
        label="提出済みの確認書類"
        description="既存のファイルを解除したり、追加でファイルを添付できます。"
        accept=".pdf,.jpg,.jpeg,.png"
        :max-files="5"
        :max-file-bytes="5 * 1024 ** 2"
        name="existing-documents"
        existing-name="kept-documents"
        multiple
        :default-existing-files="existingDocuments"
      />
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">ドロップエリアなし</h2>
      <FileUpload
        label="本人確認書類"
        description="「ファイルを選択」ボタンからファイルを選んでください。"
        accept=".pdf,.jpg,.jpeg,.png"
        name="no-drop-area"
        multiple
        drop-area="none"
      />
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">ドロップエリア拡大なし</h2>
      <FileUpload
        label="補足資料"
        description="枠内へのドラッグ＆ドロップまたはボタンから選択できます。"
        accept=".pdf,.docx,.xlsx"
        name="local-drop-area"
        multiple
        drop-area="local"
      />
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">単一ファイル選択（必須）</h2>
      <FileUpload
        label="顔写真データ"
        description="JPEGまたはPNG形式で1件のみ選択できます（2MB以下）。"
        accept=".jpg,.jpeg,.png"
        :max-file-bytes="2 * 1024 ** 2"
        name="portrait"
        :multiple="false"
        required
        drop-area="local"
      />
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">エラー状態</h2>
      <FileUpload
        label="審査用添付書類"
        description="PDF形式で5MB以下のファイルを添付してください。エラーのあるファイルは「解除」で取り除けます。"
        accept=".pdf"
        :max-files="3"
        :max-file-bytes="5 * 1024 ** 2"
        name="errored-documents"
        multiple
        :default-existing-files="erroredDocuments"
      />
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">無効状態</h2>
      <FileUpload
        label="添付書類（受付終了）"
        description="申請受付期間外のため、ファイルの追加・解除はできません。"
        name="disabled-documents"
        disabled
        :default-existing-files="lockedDocuments"
      />
    </section>
  </div>
</template>
