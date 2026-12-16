import { AlertCircle, Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState, type MouseEvent } from 'react';

let lastAnnouncedMessage = '';

function legacyCopy(text: string): boolean {
  const previousFocus =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

/** Selects the code next to the button so the reader can copy it by hand. */
function selectNearbyCode(button: HTMLElement): boolean {
  let container = button.parentElement;
  while (container && !container.querySelector('pre')) container = container.parentElement;
  const code = container?.querySelector('pre');
  const selection = window.getSelection();
  if (!code || !selection) return false;
  selection.selectAllChildren(code);
  return true;
}

export interface CopyButtonProps {
  text: string | (() => string);
  subject?: string;
  className?: string;
}

export function CopyButton({ text, subject = 'コード', className }: CopyButtonProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'selected' | 'failed'>('idle');
  const [announcement, setAnnouncement] = useState('');
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (timerRef.current !== undefined) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy(event: MouseEvent<HTMLButtonElement>) {
    const button = event.currentTarget;
    const resolved = (typeof text === 'function' ? text() : text).trim();
    if (!resolved) return;
    let ok = false;
    try {
      await navigator.clipboard.writeText(resolved);
      ok = true;
    } catch {
      ok = legacyCopy(resolved);
    }

    if (timerRef.current !== undefined) window.clearTimeout(timerRef.current);
    setStatus('idle');
    setAnnouncement('');

    const selected = !ok && selectNearbyCode(button);
    let nextMessage = 'コピーしました';
    if (selected)
      nextMessage =
        'コピーできませんでした。コードを選択したので、Ctrl+C（Mac は ⌘C）でコピーしてください';
    else if (!ok) nextMessage = 'コピーできませんでした';
    if (nextMessage === lastAnnouncedMessage) {
      nextMessage += '\u00A0';
    }
    lastAnnouncedMessage = nextMessage;

    setStatus(ok ? 'copied' : selected ? 'selected' : 'failed');
    window.requestAnimationFrame(() => setAnnouncement(nextMessage));
    timerRef.current = window.setTimeout(
      () => {
        setStatus('idle');
        setAnnouncement('');
      },
      ok ? 2000 : 6000,
    );
  }

  return (
    <span className="relative inline-flex items-center gap-2">
      <button
        type="button"
        data-copied={status === 'copied' ? '' : undefined}
        data-failed={status === 'failed' || status === 'selected' ? '' : undefined}
        className={`inline-flex min-h-9 min-w-9 items-center justify-center gap-1.5 rounded-6 border border-solid-gray-420 bg-white px-2.5 text-sm font-normal text-solid-gray-800 transition-colors hover:bg-solid-gray-50 focus-visible:dads-focus-halo focus-visible:dads-focus-outline focus-visible:outline-offset-2 ${className ?? ''}`}
        onClick={handleCopy}
      >
        {status === 'copied' ? (
          <Check className="size-3.5" aria-hidden="true" />
        ) : status === 'failed' || status === 'selected' ? (
          <AlertCircle className="size-3.5" aria-hidden="true" />
        ) : (
          <Copy className="size-3.5" aria-hidden="true" />
        )}
        <span className="dads-text-box-trim">
          {status === 'copied'
            ? '完了'
            : status === 'selected'
              ? '選択済み：Ctrl+C でコピー'
              : status === 'failed'
                ? '失敗'
                : 'コピー'}
          <span className="sr-only">（{subject}）</span>
        </span>
      </button>
      <span
        role="status"
        data-docs-copy-status=""
        data-visible={status !== 'idle' ? 'true' : 'false'}
        className="sr-only"
      >
        {announcement}
      </span>
    </span>
  );
}
