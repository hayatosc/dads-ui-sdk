'use client';

import { FileUpload, type ExistingUpload } from '@dads-ui/react/file-upload';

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

export default function FileUploadDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">ドロップエリア付き</h2>
        <FileUpload
          label="添付書類"
          description="PDF・JPEG・PNG形式、5件まで（1件5MB以下、合計10MB以下）。"
          accept=".pdf,.jpg,.jpeg,.png"
          maxFiles={5}
          maxFileBytes={5 * 1024 ** 2}
          maxTotalBytes={10 * 1024 ** 2}
          name="documents"
          multiple
          dropArea="expandable"
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">登録済みファイルあり</h2>
        <FileUpload
          label="提出済みの確認書類"
          description="既存のファイルを解除したり、追加でファイルを添付できます。"
          accept=".pdf,.jpg,.jpeg,.png"
          maxFiles={5}
          maxFileBytes={5 * 1024 ** 2}
          name="existing-documents"
          existingName="kept-documents"
          multiple
          defaultExistingFiles={existingDocuments}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">エラー状態</h2>
        <FileUpload
          label="審査用添付書類"
          description="PDF形式で5MB以下のファイルを添付してください。エラーのあるファイルは「解除」で取り除けます。"
          accept=".pdf"
          maxFiles={3}
          maxFileBytes={5 * 1024 ** 2}
          name="errored-documents"
          multiple
          defaultExistingFiles={erroredDocuments}
        />
      </section>
    </div>
  );
}
