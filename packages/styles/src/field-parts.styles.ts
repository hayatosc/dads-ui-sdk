import { styleHook, bodyRhythm } from './presets.styles';
import { cn } from 'cn';

export const styles = {
  root: cn(
    styleHook('dads-field-parts'),
    `min-inline-0`,
    `grid`,
    `[grid-template:'label'_auto_'support-text'_auto_'field'_auto/auto]`,
    `gap-x-6`,
    'border-0 p-0 text-base font-normal wrap-anywhere text-dads-gray-800',
    bodyRhythm,
    'data-[size=sm]:gap-y-1',
    'data-[size=md]:gap-y-2',
    'data-[size=lg]:gap-y-2',
    `dads-horizontal-field:[grid-template:'label_field_field'_auto_'support-text_field_field'_1fr/1fr_1fr_1fr]`,
    'dads-horizontal-field:items-baseline dads-horizontal-field:justify-start',
  ),
  legend: styleHook('dads-field-parts__legend', 'contents'),
  label: cn(
    styleHook('dads-field-parts__label'),
    'justify-self-start p-0 font-bold [grid-area:label]',
    '[.dads-field-parts[data-size=sm]_&]:text-base',
    '[.dads-field-parts[data-size=md]_&]:text-[1.0625rem]',
    '[.dads-field-parts[data-size=lg]_&]:text-lg',
  ),
  requirement: cn(
    styleHook('dads-field-parts__requirement'),
    'ms-1 text-base/[1.7] font-normal',
    'data-[required=true]:text-dads-error-1',
    `before:content-['_']`,
  ),
  status: cn(
    styleHook('dads-field-parts__status'),
    'ms-1 inline-block rounded-lg [outline:1px_solid_transparent]',
    'bg-dads-gray-536 p-2 text-base font-normal text-dads-white',
    'leading-none tracking-[0.02em]',
  ),
  supportText: cn(
    styleHook('dads-field-parts__support-text'),
    'my-0 text-dads-gray-600 [grid-area:support-text]',
    String.raw`in-[.dads-field-parts\_\_field]:mb-2`,
  ),
  field: styleHook('dads-field-parts__field', 'min-w-0 [grid-area:field]'),
  errorText: cn(
    styleHook('dads-field-parts__error-text'),
    'mb-0 leading-[1.3] tracking-normal text-dads-error-1',
    '[.dads-field-parts[data-size=sm]_&]:mt-1',
    '[.dads-field-parts[data-size=md]_&]:mt-2',
    '[.dads-field-parts[data-size=lg]_&]:mt-2',
  ),
};
