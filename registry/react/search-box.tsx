'use client';

import { cn } from 'cn';
import { useId } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { Button } from './button';
import { Field, FieldChevron } from './field-parts';
import type { FieldSize, FieldText } from './field-parts';
import './dads-theme.css';

const styles = {
  root: [
    'dads-search-box',
    `grid [grid-template-areas:'fields_submit'_'detail_detail'] grid-cols-[minmax(0,1fr)_auto] gap-x-4`,
    'text-dads-gray-900 font-normal text-base leading-none',
    'font-dads tracking-[0.02em]',
    '[&>.dads-button]:[grid-area:submit] [&>.dads-button]:cursor-pointer',
    `@max-[28rem]/dads-search:[grid-template-areas:'fields'_'submit'_'detail']`,
    '@max-[28rem]/dads-search:grid-cols-[minmax(0,1fr)] @max-[28rem]/dads-search:gap-y-2',
    String.raw`@max-[28rem]/dads-search:[&:has(.dads-search-box\_\_detail[open])]:[grid-template-areas:'fields'_'detail']`,
  ].join(' '),
  fields: [
    'dads-search-box__fields',
    'relative z-0 flex [grid-area:fields]',
    '[.dads-search-box[data-size=lg]_&]:min-h-14',
    '[.dads-search-box[data-size=md]_&]:min-h-12',
    '[.dads-search-box[data-size=sm]_&]:min-h-9',
  ].join(' '),
  select: [
    'dads-search-box__select',
    'relative flex shrink-0',
    '[&>span]:absolute [&>span]:top-[calc(50%_-_1.25rem)] [&>span]:left-4.25',
    '[&>span]:text-dads-gray-700 [&>span]:pointer-events-none [&>span]:z-2',
    '[&>select]:appearance-none [&>select]:flex [&>select]:items-center [&>select]:overflow-hidden',
    '[&>select]:box-border [&>select]:w-40',
    '[&>select]:rounded-[var(--dads-radius-md)_0_0_var(--dads-radius-md)] [&>select]:border',
    '[&>select]:border-solid [&>select]:border-dads-gray-600',
    '[&>select]:bg-dads-gray-50 [&>select]:pt-5 [&>select]:pr-10 [&>select]:pb-0',
    '[&>select]:pl-4 [&>select]:text-dads-gray-900 [&>select]:[font-family:inherit]',
    '[&>select]:text-[1.0625rem] [&>select]:[font-weight:inherit] [&>select]:leading-none',
    '[&>select]:[font-style:inherit] [&>select]:tracking-[0.02em] [&>select]:whitespace-nowrap',
    '[&>select]:[text-overflow:ellipsis]',
    'supports-[appearance:base-select]:[&>select]:[appearance:base-select]',
    'supports-[appearance:base-select]:[&>select::picker-icon]:hidden',
    'supports-[appearance:base-select]:[&>select::picker(select)]:[appearance:base-select]',
    'supports-[appearance:base-select]:[&>select::picker(select)]:border',
    'supports-[appearance:base-select]:[&>select::picker(select)]:border-solid',
    'supports-[appearance:base-select]:[&>select::picker(select)]:border-dads-gray-420',
    'supports-[appearance:base-select]:[&>select::picker(select)]:[box-shadow:var(--elevation-1)]',
    'supports-[appearance:base-select]:[&>select::picker(select)]:py-4',
    'supports-[appearance:base-select]:[&>select::picker(select)]:px-0',
    '[&>svg]:absolute [&>svg]:top-0 [&>svg]:right-4 [&>svg]:bottom-0 [&>svg]:z-1 [&>svg]:mt-auto',
    '[&>svg]:mb-auto [&>svg]:flex [&>svg]:items-center [&>svg]:w-4 [&>svg]:h-4',
    '[&>svg]:pointer-events-none',
    '[&>select:focus-visible]:relative [&>select:focus-visible]:z-1',
    '[&>select:focus-visible]:[outline:0.25rem_solid_var(--color-neutral-black)]',
    '[&>select:focus-visible]:outline-offset-2',
    '[&>select:focus-visible]:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    '[@media(hover:hover)]:[&>select:hover]:border-dads-black',
    '[&_option]:flex [&_option]:items-center [&_option]:box-border [&_option]:min-h-11',
    '[&_option]:py-2.5 [&_option]:px-4 [&_option]:text-dads-gray-900',
    '[&_option::checkmark]:hidden',
    '[@media(hover:hover)]:[&_option:hover]:bg-dads-gray-50',
    '[@media(hover:hover)]:[&_option:hover]:underline',
    '[@media(hover:hover)]:[&_option:hover]:decoration-1',
    '[@media(hover:hover)]:[&_option:hover]:underline-offset-3',
    '[&_option:checked]:font-bold [&_option:checked]:bg-dads-key-100',
    '[&_option:checked]:text-dads-key-1000',
    '[@media(hover:hover)]:[&_option:checked:hover]:bg-dads-key-50',
    '[@media(hover:hover)]:[&_option:checked:hover]:text-dads-key-900',
    '[&_option:focus-visible]:rounded-none',
    '[&_option:focus-visible]:[outline:0.25rem_solid_var(--color-neutral-black)]',
    '[&_option:focus-visible]:-outline-offset-4 [&_option:focus-visible]:shadow-none',
    '[&_option:not(:checked):focus-visible]:bg-dads-yellow-300',
    '[&_option:checked:focus-visible]:[box-shadow:inset_0_0_0_0.375rem_var(--color-primitive-yellow-300)]',
    '[.dads-search-box[data-size=md]_&>span]:top-[calc(50%_-_1.125rem)]',
    '[.dads-search-box[data-size=md]_&>select]:pt-4.5',
    '[.dads-search-box[data-size=sm]_&>span]:[clip:rect(0_0_0_0)]',
    '[.dads-search-box[data-size=sm]_&>span]:[clip-path:inset(50%)] [.dads-search-box[data-size=sm]_&>span]:h-px',
    '[.dads-search-box[data-size=sm]_&>span]:overflow-hidden [.dads-search-box[data-size=sm]_&>span]:absolute',
    '[.dads-search-box[data-size=sm]_&>span]:whitespace-nowrap [.dads-search-box[data-size=sm]_&>span]:w-px',
    '[.dads-search-box[data-size=sm]_&>select]:pt-0',
    '@max-[28rem]/dads-search:[&>select]:w-29',
  ].join(' '),
  input: [
    'dads-search-box__input',
    'grow relative flex min-w-0',
    '[&>svg]:absolute [&>svg]:top-0 [&>svg]:bottom-0 [&>svg]:left-4 [&>svg]:z-1 [&>svg]:my-auto [&>svg]:mx-0',
    '[&>svg]:w-6 [&>svg]:h-6 [&>svg]:text-dads-gray-600',
    '[&>svg]:pointer-events-none',
    'forced-colors:[&>svg]:text-[CanvasText]',
    '[&>input]:grow [&>input]:box-border [&>input]:w-32 [&>input]:min-w-0 [&>input]:border',
    '[&>input]:border-solid [&>input]:border-dads-gray-600',
    '[&>input]:rounded-lg [&>input]:bg-dads-white [&>input]:pt-3 [&>input]:pr-4',
    '[&>input]:pb-3 [&>input]:pl-12 [&>input]:text-inherit [&>input]:[font-family:inherit]',
    '[&>input]:[font-size:inherit] [&>input]:[font-weight:inherit] [&>input]:leading-[inherit]',
    '[&>input]:[font-style:inherit]',
    '[&:not(:first-child)>input]:-ml-0.25 [&:not(:first-child)>input]:[border-top-left-radius:0]',
    '[&:not(:first-child)>input]:[border-bottom-left-radius:0]',
    '[@media(hover:hover)]:[&>input:hover]:border-dads-black',
    '[&>input::-webkit-search-cancel-button]:hidden',
    '[&>input::placeholder]:text-dads-gray-600',
    '[&>input:focus-visible]:relative [&>input:focus-visible]:[outline:0.25rem_solid_var(--color-neutral-black)]',
    '[&>input:focus-visible]:outline-offset-2',
    '[&>input:focus-visible]:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    '[.dads-search-box[data-size=md]_&>input]:pt-2.75',
    '[.dads-search-box[data-size=md]_&>input]:pb-2.75',
    '[.dads-search-box[data-size=sm]_&>input]:pt-1.75',
    '[.dads-search-box[data-size=sm]_&>input]:pb-1.75',
    '[&>input[aria-invalid=true]]:border-dads-error-1',
  ].join(' '),
  detail: [
    'dads-search-box__detail',
    'mt-4 [grid-area:detail] w-fit border border-solid border-dads-gray-600',
    'rounded-lg py-3 px-4 text-dads-gray-800 font-normal text-base',
    'leading-[1.7] font-dads tracking-[0.02em]',
    '[&[open]]:w-auto [&[open]]:pb-6',
    '[&[open]+.dads-button]:invisible',
    '@max-[28rem]/dads-search:[&[open]+.dads-button]:hidden',
  ].join(' '),
  summary: [
    'dads-search-box__summary',
    String.raw`[.dads-search-box\_\_detail_&]:-my-3 [.dads-search-box\_\_detail_&]:-mx-4`,
    String.raw`[.dads-search-box\_\_detail_&]:py-3 [.dads-search-box\_\_detail_&]:px-4`,
    'flex items-baseline gap-2 w-fit cursor-pointer list-none',
    '[&::-webkit-details-marker]:hidden',
    'hover:underline hover:underline-offset-3',
    '[@media(hover:hover)]:[&:hover_circle:nth-child(2)]:fill-[Canvas]',
    '[@media(hover:hover)]:[&:hover_path]:fill-current',
    'focus-visible:[outline:4px_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:bg-dads-yellow-300',
  ].join(' '),
  detailContent: [
    'dads-search-box__detail-content',
    String.raw`[.dads-search-box\_\_detail_&]:mt-8 [.dads-search-box\_\_detail_&]:mb-0`,
    String.raw`[.dads-search-box\_\_detail_&]:mx-0 [.dads-search-box\_\_detail_&]:pl-0`,
  ].join(' '),
  detailActions: [
    'dads-search-box__detail-actions',
    'mt-8 flex flex-col items-center gap-4',
    '[&_.dads-button[data-type=solid-fill]]:w-full [&_.dads-button[data-type=solid-fill]]:cursor-pointer',
    'md:[&_.dads-button[data-type=solid-fill]]:w-fit md:[&_.dads-button[data-type=solid-fill]]:min-w-1/2',
  ].join(' '),
  detailIcon: [
    'dads-search-box__detail-icon',
    'relative top-1.5 [margin-block:-0.375rem_0.375rem] shrink-0 text-dads-key-1000',
    String.raw`[.dads-search-box\_\_detail[open]_&]:[rotate:180deg]`,
    'forced-colors:text-[CanvasText]',
  ].join(' '),
  searchBoxForm: 'dads-search-box-form @container/dads-search',
};

type SearchScope = Omit<ComponentProps<'select'>, 'size' | 'multiple' | 'children'> & {
  label: string;
  name: string;
  options: readonly { label: string; value: string }[];
};
export type SearchBoxProps = Omit<ComponentProps<'form'>, 'children' | 'role'> & FieldText & {
  size?: FieldSize;
  query?: Omit<ComponentProps<'input'>, 'type' | 'size' | 'children'>;
  scope?: SearchScope;
  detail?: { label: string; children: ReactNode; resetLabel?: string };
  submitLabel?: string;
};

function SearchIcon() {
  return <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="m21 20.5-6-6a7.4 7.4 0 0 0 1.9-5A7.4 7.4 0 0 0 9.5 2 7.5 7.5 0 1 0 14 15.5l6 6 1-1ZM3.5 9.5a6 6 0 0 1 6-6 6 6 0 0 1 6 6 6 6 0 0 1-6 6 6 6 0 0 1-6-6Z" fill="currentColor" /></svg>;
}

function ScopeSelect({ label, options, id, ...select }: SearchScope) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  return <label className={styles.select} htmlFor={selectId}>
    <span>{label}</span>
    <select {...select} id={selectId}>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>
    <FieldChevron />
  </label>;
}

export function SearchBox({ label, supportText, errorText, size = 'lg', query = {}, scope, detail, submitLabel = '検索', className, ...form }: SearchBoxProps) {
  return <form {...form} role="search" className={cn(styles.searchBoxForm, className)}>
    <Field label={label} supportText={supportText} errorText={errorText} id={query.id} required={query.required}
      aria-describedby={query['aria-describedby']} aria-invalid={query['aria-invalid']}>
      {(control) => <div className={styles.root} data-size={size}>
        <div className={styles.fields}>
          {scope && <ScopeSelect {...scope} />}
          <div className={styles.input}>
            <SearchIcon />
            <input name="q" {...query} {...control} type="search" />
          </div>
        </div>
        {detail && <details className={styles.detail}>
          <summary className={styles.summary}>
            <svg className={styles.detailIcon} width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="11" fill="currentColor" /><circle cx="12" cy="12" r="8" fill="currentColor" />
              <path d="M17 10H7L12 15L17 10Z" fill="Canvas" />
            </svg>
            {detail.label}
          </summary>
          <div className={styles.detailContent}>{detail.children}</div>
          <div className={styles.detailActions}>
            <Button type="submit" size={size}><SearchIcon />{submitLabel}</Button>
            <Button type="reset" variant="text" size="sm">{detail.resetLabel ?? '検索条件をクリア'}</Button>
          </div>
        </details>}
        <Button type="submit" size={size}>{submitLabel}</Button>
      </div>}
    </Field>
  </form>;
}
