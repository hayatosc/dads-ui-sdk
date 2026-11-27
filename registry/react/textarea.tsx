'use client';

import { cn } from 'cn';
import { useEffect, useRef, useState } from 'react';
import type { ComponentProps } from 'react';
import { Field } from './field-parts';
import type { FieldText } from './field-parts';
import './dads-theme.css';

const styles = {
  root: [
    'dads-textarea',
    'block text-dads-gray-800 font-normal text-base leading-[1.7]',
    'font-dads tracking-[0.02em]',
    String.raw`before:-mb-4 before:block before:h-0 before:pt-4 before:content-['\200B']`,
  ].join(' '),
  textarea: [
    'dads-textarea__textarea',
    'block box-border max-w-full border border-solid border-dads-gray-600',
    'bg-dads-white p-4 rounded-lg text-dads-gray-900',
    '[font-family:inherit] [font-size:inherit] [font-weight:inherit] leading-[inherit] [font-style:inherit]',
    'tracking-[normal] resize-y',
    '[&:read-only:not(:disabled)]:border-dashed',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    '[@media(hover:hover)]:[&:not(:read-only):hover]:border-dads-black',
    '[&:is(:user-invalid,[aria-invalid=true])]:border-dads-error-1',
    '[@media(hover:hover)]:[&:is(:user-invalid,[aria-invalid=true]):hover]:border-dads-red-1000',
    '[&:is(:disabled,[aria-disabled=true])]:border-dads-gray-300',
    '[&:is(:disabled,[aria-disabled=true])]:bg-dads-gray-50',
    '[&:is(:disabled,[aria-disabled=true])]:text-dads-gray-420',
    '[&:is(:disabled,[aria-disabled=true])]:resize-none',
    '[&:is(:disabled,[aria-disabled=true]):hover]:border-dads-gray-300',
    '[&:is(:disabled,[aria-disabled=true]):hover]:bg-dads-gray-50',
    '[&:is(:disabled,[aria-disabled=true]):hover]:text-dads-gray-420',
    '[&:is(:disabled,[aria-disabled=true]):hover]:resize-none',
    'forced-colors:aria-disabled:border-[GrayText] forced-colors:aria-disabled:text-[GrayText]',
    'forced-colors:aria-disabled:hover:border-[GrayText] forced-colors:aria-disabled:hover:text-[GrayText]',
  ].join(' '),
  counter: [
    'dads-textarea__counter',
    'block mt-2 text-dads-gray-600 text-base leading-none tracking-[0.02em]',
    'data-exceeded:text-dads-error-1',
  ].join(' '),
};

type NativeTextareaProps = Omit<ComponentProps<'textarea'>, 'children' | 'placeholder' | 'maxLength' | 'aria-disabled'>;
export type TextareaProps = NativeTextareaProps & FieldText & (
  | { characterLimit?: never }
  | { characterLimit: number; value: string; defaultValue?: never }
);

function CharacterCounter({ count, limit, composing }: { count: number; limit: number; composing: boolean }) {
  const previous = useRef(count);
  const [announcement, setAnnouncement] = useState({ exceeded: false, text: '' });
  const remaining = limit - count;
  useEffect(() => {
    if (composing || count === previous.current) return;
    const delay = remaining < 0 ? 0 : Math.max(1, Math.log10(Math.max(1, remaining))) * 1000;
    const timer = window.setTimeout(() => {
      previous.current = count;
      setAnnouncement({ exceeded: remaining < 0, text: remaining < 0 ? `${-remaining}文字超過` : `残り${remaining}文字` });
    }, delay);
    return () => window.clearTimeout(timer);
  }, [count, remaining, composing]);
  return <span className={styles.counter} data-exceeded={remaining < 0 || undefined}>
    {count} / {limit}
    <span className="sr-only" aria-live="polite">{!announcement.exceeded && announcement.text}</span>
    <span className="sr-only" aria-live="assertive">{announcement.exceeded && announcement.text}</span>
  </span>;
}

export function Textarea({ label, supportText, errorText, characterLimit, className, ref, ...textarea }: TextareaProps) {
  const counterError = useRef<string | undefined>(undefined);
  const [compositionStartCount, setCompositionStartCount] = useState<number | null>(null);
  const count = compositionStartCount ?? (typeof textarea.value === 'string' ? textarea.value.length : 0);
  const exceeded = characterLimit !== undefined && count > characterLimit;
  const lengthError = exceeded ? `${count - characterLimit}文字超過しています。` : undefined;
  return (
    <Field label={label} supportText={supportText} errorText={errorText || lengthError} id={textarea.id} required={textarea.required} disabled={textarea.disabled} readOnly={textarea.readOnly}
      aria-describedby={textarea['aria-describedby']} aria-invalid={textarea['aria-invalid']}>
      {(control) => <span className={styles.root}>
        <textarea {...textarea} {...control} className={cn(styles.textarea, className)}
          ref={(node) => {
            if (node) {
              // Native custom validity is shared with the consumer. Only replace our own error.
              const ownsError = counterError.current !== undefined && node.validationMessage === counterError.current;
              if (ownsError || (lengthError && !node.validity.customError)) {
                node.setCustomValidity(lengthError ?? '');
                counterError.current = lengthError;
              } else if (node.willValidate) {
                counterError.current = undefined;
              }
            }
            if (typeof ref === 'function') return ref(node);
            if (ref) ref.current = node;
          }}
          onCompositionStart={(event) => { setCompositionStartCount(count); textarea.onCompositionStart?.(event); }}
          onCompositionEnd={(event) => { setCompositionStartCount(null); textarea.onCompositionEnd?.(event); }} />
        {characterLimit !== undefined && <CharacterCounter count={count} limit={characterLimit} composing={compositionStartCount !== null} />}
      </span>}
    </Field>
  );
}
