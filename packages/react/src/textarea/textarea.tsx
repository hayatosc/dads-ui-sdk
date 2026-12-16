'use client';

import { isAriaDisabled } from '@dads-ui/core/aria-disabled';
import { cn } from '@dads-ui/styles/dads-cn';
import { useEffect, useRef, useState } from 'react';
import type { ComponentProps } from 'react';
import {
  textareaCounterAnnouncement,
  textareaLength,
  textareaLengthError,
} from '@dads-ui/core/textarea.model';
import { Field } from '../field-parts';
import type { FieldText } from '../field-parts';
import { styles, parts } from '@dads-ui/styles/textarea';
import '@dads-ui/styles/theme.css';

type NativeTextareaProps = Omit<
  ComponentProps<'textarea'>,
  'children' | 'placeholder' | 'maxLength'
>;
export type TextareaProps = NativeTextareaProps &
  FieldText &
  ({ characterLimit?: never } | { characterLimit: number; value: string; defaultValue?: never });

function CharacterCounter({
  count,
  limit,
  composing,
}: {
  count: number;
  limit: number;
  composing: boolean;
}) {
  const announced = useRef({ count, limit });
  const [announcement, setAnnouncement] = useState({ exceeded: false, text: '' });
  const remaining = limit - count;
  useEffect(() => {
    if (composing || (count === announced.current.count && limit === announced.current.limit))
      return;
    const { exceeded, text, delay } = textareaCounterAnnouncement(remaining);
    const timer = window.setTimeout(() => {
      announced.current = { count, limit };
      setAnnouncement({ exceeded, text });
    }, delay);
    return () => window.clearTimeout(timer);
  }, [count, limit, remaining, composing]);
  return (
    <span className={styles.counter} data-exceeded={remaining < 0 || undefined}>
      {count} / {limit}
      <span className={parts.span} aria-live="polite">
        {!announcement.exceeded && announcement.text}
      </span>
      <span className={parts.span} aria-live="assertive">
        {announcement.exceeded && announcement.text}
      </span>
    </span>
  );
}

export function Textarea({
  label,
  supportText,
  errorText,
  characterLimit,
  className,
  ref,
  ...textarea
}: TextareaProps) {
  const counterError = useRef<string | undefined>(undefined);
  // DADS keeps an aria-disabled field focusable and read-only rather than natively disabled.
  const inert = isAriaDisabled(textarea['aria-disabled']);
  const [compositionStartCount, setCompositionStartCount] = useState<number | null>(null);
  const count =
    compositionStartCount ??
    (typeof textarea.value === 'string' ? textareaLength(textarea.value) : 0);
  const lengthError =
    characterLimit === undefined ? undefined : textareaLengthError(characterLimit - count);
  return (
    <Field
      label={label}
      supportText={supportText}
      errorText={errorText || lengthError}
      id={textarea.id}
      required={textarea.required}
      disabled={textarea.disabled || inert}
      readOnly={textarea.readOnly}
      aria-describedby={textarea['aria-describedby']}
      aria-invalid={textarea['aria-invalid']}
    >
      {(control) => (
        <span className={styles.root}>
          <textarea
            {...textarea}
            {...control}
            className={cn(styles.textarea, className)}
            readOnly={inert || textarea.readOnly}
            ref={(node) => {
              if (node) {
                // Native custom validity is shared with the consumer. Only replace our own error.
                const ownsError =
                  counterError.current !== undefined &&
                  node.validationMessage === counterError.current;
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
            onCompositionStart={(event) => {
              setCompositionStartCount(count);
              textarea.onCompositionStart?.(event);
            }}
            onCompositionEnd={(event) => {
              setCompositionStartCount(null);
              textarea.onCompositionEnd?.(event);
            }}
          />
          {characterLimit !== undefined && (
            <CharacterCounter
              count={count}
              limit={characterLimit}
              composing={compositionStartCount !== null}
            />
          )}
        </span>
      )}
    </Field>
  );
}
