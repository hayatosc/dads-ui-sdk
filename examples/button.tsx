'use client';

import { useState } from 'react';
import { Button, ButtonLink } from '@dads-ui/react/button';

export default function ButtonExample() {
  const [saved, setSaved] = useState(0);
  return (
    <form className="grid gap-4" onSubmit={(event) => event.preventDefault()}>
      <Button onClick={() => setSaved((n) => n + 1)}>下書きを保存</Button>
      <output aria-live="polite">保存回数：{saved}</output>
      <Button
        type="submit"
        variant="outline"
        aria-disabled="true"
        aria-describedby="submit-requirement"
      >
        申請を送信
      </Button>
      <p id="submit-requirement">必要な項目をすべて入力すると送信できます。</p>
      <ButtonLink href="#button-notes" variant="text" size="sm">
        保存について
      </ButtonLink>
      <ButtonLink href="#preview" aria-disabled="true" onClick={() => setSaved((n) => n + 1)}>
        保存してプレビュー
      </ButtonLink>
      <p id="button-notes">下書きは送信されません。</p>
    </form>
  );
}
