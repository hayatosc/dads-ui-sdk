'use client';

import { useState } from 'react';
import { FileUpload } from '@dads-ui/react/file-upload';

export default function FileUploadExample() {
  const [preview, setPreview] = useState('');
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const names = new FormData(e.currentTarget)
          .getAll('documents')
          .flatMap((file) => (file instanceof File && file.name ? [file.name] : []));
        setPreview(names.length ? names.join('、') : '添付なし');
      }}
    >
      <FileUpload
        label="添付資料"
        description="画像（PNG・JPEG・GIF）、Office文書、PDFを添付できます。5件まで、1件5MB以下、合計10MB以下。"
        accept=".png,.jpg,.jpeg,.gif,.xlsx,.xls,.docx,.doc,.pptx,.ppt,.pdf"
        maxFiles={5}
        maxFileBytes={5 * 1024 ** 2}
        maxTotalBytes={10 * 1024 ** 2}
        name="documents"
        multiple
        onFilesChange={() => setPreview('')}
      />
      <button type="submit" className="underline">
        添付内容を確認
      </button>
      <p aria-live="polite">{preview && `確認結果：${preview}`}</p>
    </form>
  );
}
