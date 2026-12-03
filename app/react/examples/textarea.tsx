'use client';

import { useState } from 'react';
import { Textarea } from '@dads-ui/react/textarea';

export default function TextareaExample() {
  const [note, setNote] = useState('');
  return (
    <form
      aria-label="問い合わせ"
      className="grid gap-6"
      onSubmit={(event) => event.preventDefault()}
    >
      <Textarea
        label="問い合わせ内容（100文字以内）"
        name="note"
        supportText="個人を特定できる情報は記入しないでください。"
        rows={4}
        cols={40}
        characterLimit={100}
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      <Textarea
        label="追加の連絡事項"
        supportText="追加受付の期間外です。"
        name="followup"
        defaultValue={'受付済み\n担当者が確認中です。'}
        rows={2}
        disabled
      />
    </form>
  );
}
