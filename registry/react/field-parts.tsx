'use client';

import { cn } from 'cn';
import { createContext, useContext, useId } from 'react';
import type { AriaAttributes, ComponentProps, ReactNode } from 'react';
import './dads-theme.css';

const styles = {
  root: [
    'dads-field-parts',
    `[min-inline-size:0] grid [grid-template:'label'_auto_'support-text'_auto_'field'_auto_/_auto] gap-x-6`,
    'border-0 p-0 text-dads-gray-800 wrap-anywhere font-normal text-base',
    'leading-[1.7] font-dads tracking-[0.02em]',
    'data-[size=sm]:gap-y-1',
    'data-[size=md]:gap-y-2',
    'data-[size=lg]:gap-y-2',
    `md:data-[direction=horizontal]:[grid-template:'label_field_field'_auto_'support-text_field_field'_1fr_/_1fr_1fr_1fr]`,
    'md:data-[direction=horizontal]:justify-start md:data-[direction=horizontal]:items-baseline',
  ].join(' '),
  legend: 'dads-field-parts__legend contents',
  label: [
    'dads-field-parts__label',
    '[grid-area:label] justify-self-start p-0 font-bold',
    '[.dads-field-parts[data-size=sm]_&]:text-base',
    '[.dads-field-parts[data-size=md]_&]:text-[1.0625rem]',
    '[.dads-field-parts[data-size=lg]_&]:text-lg',
  ].join(' '),
  requirement: [
    'dads-field-parts__requirement',
    'ml-1 font-normal text-base/[1.7]',
    'data-[required=true]:text-dads-error-1',
    `before:content-['_']`,
  ].join(' '),
  status: [
    'dads-field-parts__status',
    'ml-1 inline-block [outline:1px_solid_transparent] rounded-lg',
    'bg-dads-gray-536 p-2 text-dads-white font-normal text-base',
    'leading-none tracking-[0.02em]',
  ].join(' '),
  supportText: [
    'dads-field-parts__support-text',
    '[grid-area:support-text] mt-0 mb-0 text-dads-gray-600',
    String.raw`[.dads-field-parts\_\_field_&]:mb-2`,
  ].join(' '),
  field: 'dads-field-parts__field [grid-area:field] min-w-0',
  errorText: [
    'dads-field-parts__error-text',
    'mb-0 text-dads-error-1 leading-[1.3] tracking-normal',
    '[.dads-field-parts[data-size=sm]_&]:mt-1',
    '[.dads-field-parts[data-size=md]_&]:mt-2',
    '[.dads-field-parts[data-size=lg]_&]:mt-2',
  ].join(' '),
};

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

function fieldAssociation(id: string, { supportText, errorText, ...aria }: Omit<FieldText, 'label'> & FieldAssociation) {
  return {
    'aria-invalid': errorText ? true : aria['aria-invalid'],
    'aria-describedby': descriptionIds(errorText ? `${id}-error` : undefined, supportText ? `${id}-support` : undefined, aria['aria-describedby']),
  };
}

function SupportText({ id, text }: { id: string; text?: string | undefined }) {
  return text ? <p className={styles.supportText} id={`${id}-support`}>{text}</p> : null;
}

function ErrorText({ id, text }: { id: string; text?: string | undefined }) {
  return text ? <p className={styles.errorText} id={`${id}-error`}>{text}</p> : null;
}

export function Field({ label, required, disabled, readOnly, size = 'md', id, children, ...text }: FieldText & FieldAssociation & {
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
        {required && <span className={styles.requirement} data-required="true">※必須</span>}
        {(disabled || readOnly) && <span className={styles.status}>{disabled ? '無効' : '編集不可'}</span>}
      </label>
      <SupportText id={controlId} text={text.supportText} />
      <div className={styles.field}>
        {children({ id: controlId, ...fieldAssociation(controlId, text) })}
        <ErrorText id={controlId} text={text.errorText} />
      </div>
    </div>
  );
}

export type FieldGroupProps = FieldText & Omit<ComponentProps<'fieldset'>, 'title'> & { size?: FieldSize };

export function FieldGroup({ label, id, size = 'md', children, supportText, errorText, className, 'aria-invalid': invalid, 'aria-describedby': describedBy, ...props }: FieldGroupProps) {
  const generatedId = useId();
  const groupId = id ?? generatedId;
  const association = fieldAssociation(groupId, { supportText, errorText, 'aria-invalid': invalid, 'aria-describedby': describedBy });
  return (
    <fieldset {...props} {...association} id={groupId} className={cn(styles.root, className)} data-size={size}>
      <legend className={styles.legend}><span className={styles.label}>{label}</span></legend>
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

export function FieldChoice({ classes, size, label, children }: { classes: { root: string; control: string; label: string }; size: FieldSize; label: ReactNode; children: ReactNode }) {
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
