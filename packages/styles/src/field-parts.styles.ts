import { bodyTypography, defineVariants } from './presets.styles';
import { cn } from '@dads-ui/styles/dads-cn';

const labelSize = defineVariants(
  { sm: 'text-std-16B-170', md: 'text-std-17B-170', lg: 'text-std-18B-160' },
  'md',
);
const errorSpacing = defineVariants({ sm: 'mt-1', md: 'mt-2', lg: 'mt-2' }, 'md');

export const styles = {
  root: cn(
    'dads-component-defaults',
    `min-inline-0`,
    `grid`,
    `[grid-template:'label'_auto_'support-text'_auto_'field'_auto/auto]`,
    `gap-x-6`,
    'border-0 p-0 wrap-anywhere text-solid-gray-800',
    bodyTypography,
    'data-[size=sm]:gap-y-1',
    'data-[size=md]:gap-y-2',
    'data-[size=lg]:gap-y-2',
    `dads-horizontal-field:[grid-template:'label_field_field'_auto_'support-text_field_field'_1fr/1fr_1fr_1fr]`,
    'dads-horizontal-field:items-baseline dads-horizontal-field:justify-start',
  ),
  legend: 'contents',
  label: (size: 'sm' | 'md' | 'lg') =>
    cn('justify-self-start p-0 [grid-area:label]', labelSize(size)),
  requirement: cn(
    'ms-1 text-std-16N-170',
    'data-[required=true]:text-error-1',
    `before:content-['_']`,
  ),
  status: cn(
    'ms-1 inline-block rounded-8 [outline:1px_solid_transparent]',
    'bg-solid-gray-536 p-2 text-oln-16N-100 text-white',
  ),
  supportText: 'my-0 text-solid-gray-600 [grid-area:support-text]',
  field: 'min-w-0 [grid-area:field]',
  errorText: (size: 'sm' | 'md' | 'lg') =>
    cn('mb-0 text-dns-16N-130 text-error-1', errorSpacing(size)),
};
