import { bodyRhythm, defineVariants } from './presets.styles';
import { cn } from '@dads-ui/styles/dads-cn';

const labelSize = defineVariants({ sm: 'text-base', md: 'text-dads-17', lg: 'text-lg' }, 'md');
const errorSpacing = defineVariants({ sm: 'mt-1', md: 'mt-2', lg: 'mt-2' }, 'md');

export const styles = {
  root: cn(
    'dads-component-defaults',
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
  legend: 'contents',
  label: (size: 'sm' | 'md' | 'lg') =>
    cn('justify-self-start p-0 font-bold [grid-area:label]', labelSize(size)),
  requirement: cn(
    'ms-1 text-dads-16/dads-170 font-normal',
    'data-[required=true]:text-dads-error-1',
    `before:content-['_']`,
  ),
  status: cn(
    'ms-1 inline-block rounded-dads-8 [outline:1px_solid_transparent]',
    'bg-dads-gray-536 p-2 text-base font-normal text-dads-white',
    'leading-none tracking-[0.02em]',
  ),
  supportText: 'my-0 text-dads-gray-600 [grid-area:support-text]',
  field: 'min-w-0 [grid-area:field]',
  errorText: (size: 'sm' | 'md' | 'lg') =>
    cn('mb-0 leading-dads-130 tracking-normal text-dads-error-1', errorSpacing(size)),
};
