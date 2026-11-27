'use client';

import { useState } from 'react';
import { FileUpload } from '@dads-ui/react/file-upload';
import { Switch } from '@dads-ui/react/switch';

export default function FormValidityFixture() {
  const [fileChanges, setFileChanges] = useState(0);
  const [submissions, setSubmissions] = useState(0);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setSubmissions((n) => n + 1);
      }}
    >
      <fieldset disabled>
        <legend>受付停止中</legend>
        <FileUpload
          label="添付資料"
          name="documents"
          onFilesChange={() => setFileChanges((n) => n + 1)}
        />
      </fieldset>
      <p>添付の変更：{fileChanges}回</p>
      <Switch label="通知" name="notifications" required readOnly />
      <button type="submit">送信</button>
      <p>送信：{submissions}回</p>
    </form>
  );
}
