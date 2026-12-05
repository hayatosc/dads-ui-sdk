'use client';

import { cn } from '@dads-ui/styles/dads-cn';
import { createContext, useContext, useId } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import {
  fieldAssociation,
  isFieldInvalid,
  mergeFieldGroupAssociation,
  type FieldAssociation,
} from '@dads-ui/core/field-parts.model';
import { styles } from '@dads-ui/styles/field-parts';
import '@dads-ui/styles/theme.css';

export { isFieldInvalid };

export type FieldSize = 'sm' | 'md' | 'lg';

export type FieldText = {
  label: ReactNode;
  supportText?: string | undefined;
  errorText?: string | undefined;
};

const FieldGroupContext = createContext<FieldAssociation>({});

function SupportText({ id, text }: { id: string | undefined; text?: string | undefined }) {
  return text ? (
    <p className={styles.supportText} id={id}>
      {text}
    </p>
  ) : null;
}

function ErrorText({
  id,
  text,
  size,
}: {
  id: string | undefined;
  text?: string | undefined;
  size: FieldSize;
}) {
  return text ? (
    <p className={styles.errorText(size)} id={id}>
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
  const { aria, supportId, errorId } = fieldAssociation(controlId, text);
  return (
    <div className={styles.root} data-size={size}>
      <label className={styles.label(size)} htmlFor={controlId}>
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
      <SupportText id={supportId} text={text.supportText} />
      <div className={styles.field}>
        {children({ id: controlId, ...aria })}
        <ErrorText id={errorId} text={text.errorText} size={size} />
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
  const { aria, supportId, errorId } = fieldAssociation(groupId, {
    supportText,
    errorText,
    'aria-invalid': invalid,
    'aria-describedby': describedBy,
  });
  return (
    <fieldset
      {...props}
      {...aria}
      id={groupId}
      className={cn(styles.root, className)}
      data-size={size}
    >
      <legend className={styles.legend}>
        <span className={styles.label(size)}>{label}</span>
      </legend>
      <SupportText id={supportId} text={supportText} />
      <div className={styles.field}>
        <FieldGroupContext value={aria}>{children}</FieldGroupContext>
        <ErrorText id={errorId} text={errorText} size={size} />
      </div>
    </fieldset>
  );
}

export function useFieldGroupAssociation(own: FieldAssociation = {}): FieldAssociation {
  const group = useContext(FieldGroupContext);
  return mergeFieldGroupAssociation(own, group);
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
