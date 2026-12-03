'use client';

import { useId, useState } from 'react';
import { ModalDialog } from '@dads-ui/react/modal-dialog';
import { cn } from 'cn';

const secondaryClass = cn(
  'min-h-11 px-4',
  'rounded-(--dads-radius-md) border border-current',
  'font-bold text-(--color-key-800)',
);

export default function ModalDialogExample() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('窓口の受付時間を確認する');
  const id = useId();
  return (
    <div className="space-y-4">
      <h2 className="font-bold">手続きメモ</h2>
      <label className="block">
        下書き
        <input
          className="block rounded-sm border p-2"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
      </label>
      <button
        type="button"
        className={secondaryClass}
        aria-controls={id}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        下書きを消去
      </button>
      <ModalDialog
        id={id}
        title="下書きを消去しますか？"
        open={open}
        onOpenChange={setOpen}
        actions={
          draft.length > 0 && (
            <div className="flex flex-wrap justify-end gap-3">
              <button type="button" className={secondaryClass} onClick={() => setOpen(false)}>
                キャンセル
              </button>
              <button
                type="button"
                className="min-h-11 rounded-(--dads-radius-md) bg-(--color-key-800) px-4 font-bold text-dads-white"
                onClick={() => {
                  setDraft('');
                  setOpen(false);
                }}
              >
                消去する
              </button>
            </div>
          )
        }
      >
        <p>
          {draft ? 'このページに入力した次のメモを消去します。' : '消去する下書きはありません。'}
        </p>
        <p className="mt-2 font-bold">{draft || '（空のメモ）'}</p>
      </ModalDialog>
    </div>
  );
}
