'use client';

import { cn } from 'cn';
import { createContext, useContext, useId } from 'react';
import type { AriaAttributes, ComponentProps, ReactNode } from 'react';
import { styles } from '@dads-ui/styles/field-parts';
import '@dads-ui/styles/theme.css';

export type FieldSize = 'sm' | 'md' | 'lg';

export type FieldText = {
  label: ReactNode;
  supportText?: string | undefined;
  errorText?: string | undefined;
};

type FieldAssociation = Pick<AriaAttributes, 'aria-describedby' | 'aria-invalid'>;
const FieldGroupContext = createContext<FieldAssociation>({});

function descriptionIds(...ids: (string | undefined)[]) {
  return ids.filter(Boolean).join(' ') || undefined;
}

function fieldAssociation(
  id: string,
  { supportText, errorText, ...aria }: Omit<FieldText, 'label'> & FieldAssociation,
) {
  return {
    'aria-invalid': errorText ? true : aria['aria-invalid'],
    'aria-describedby': descriptionIds(
      errorText ? `${id}-error` : undefined,
      supportText ? `${id}-support` : undefined,
      aria['aria-describedby'],
    ),
  };
}

function SupportText({ id, text }: { id: string; text?: string | undefined }) {
  return text ? (
    <p className={styles.supportText} id={`${id}-support`}>
      {text}
    </p>
  ) : null;
}

function ErrorText({ id, text }: { id: string; text?: string | undefined }) {
  return text ? (
    <p className={styles.errorText} id={`${id}-error`}>
      {text}
    </p>
  ) : null;
}

export function Field({
  label,
  required,
  disabled,
  readOnly,
  size = 'md',
  id,
  children,
  ...text
}: FieldText &
  FieldAssociation & {
    id?: string | undefined;
    size?: FieldSize | undefined;
    required?: boolean | undefined;
    disabled?: boolean | undefined;
    readOnly?: boolean | undefined;
    children: (control: FieldAssociation & { id: string }) => ReactNode;
  }) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  return (
    <div className={styles.root} data-size={size}>
      <label className={styles.label} htmlFor={controlId}>
        {label}
        {required && (
          <span className={styles.requirement} data-required="true">
            ※必須
          </span>
        )}
        {(disabled || readOnly) && (
          <span className={styles.status}>{disabled ? '無効' : '編集不可'}</span>
        )}
      </label>
      <SupportText id={controlId} text={text.supportText} />
      <div className={styles.field}>
        {children({ id: controlId, ...fieldAssociation(controlId, text) })}
        <ErrorText id={controlId} text={text.errorText} />
      </div>
    </div>
  );
}

export type FieldGroupProps = FieldText &
  Omit<ComponentProps<'fieldset'>, 'title'> & { size?: FieldSize };

export function FieldGroup({
  label,
  id,
  size = 'md',
  children,
  supportText,
  errorText,
  className,
  'aria-invalid': invalid,
  'aria-describedby': describedBy,
  ...props
}: FieldGroupProps) {
  const generatedId = useId();
  const groupId = id ?? generatedId;
  const association = fieldAssociation(groupId, {
    supportText,
    errorText,
    'aria-invalid': invalid,
    'aria-describedby': describedBy,
  });
  return (
    <fieldset
      {...props}
      {...association}
      id={groupId}
      className={cn(styles.root, className)}
      data-size={size}
    >
      <legend className={styles.legend}>
        <span className={styles.label}>{label}</span>
      </legend>
      <SupportText id={groupId} text={supportText} />
      <div className={styles.field}>
        <FieldGroupContext value={association}>{children}</FieldGroupContext>
        <ErrorText id={groupId} text={errorText} />
      </div>
    </fieldset>
  );
}

export function useFieldGroupAssociation(own: FieldAssociation = {}): FieldAssociation {
  const group = useContext(FieldGroupContext);
  return {
    'aria-describedby': descriptionIds(own['aria-describedby'], group['aria-describedby']),
    'aria-invalid': own['aria-invalid'] ?? group['aria-invalid'],
  };
}

export function FieldChoice({
  classes,
  size,
  label,
  children,
}: {
  classes: { root: string; control: string; label: string };
  size: FieldSize;
  label: ReactNode;
  children: ReactNode;
}) {
  return (
    <label className={classes.root} data-size={size}>
      <span className={classes.control}>{children}</span>
      <span className={classes.label}>{label}</span>
    </label>
  );
}

export function FieldChevron({ className }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 17L3 8L4 7L12 15L20 7L21 8L12 17Z" fill="currentColor" />
    </svg>
  );
}
