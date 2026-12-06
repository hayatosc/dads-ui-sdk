import { mediumActionDimensions, defineVariants, focusHalo } from './presets.styles';
import { cn } from '@dads-ui/styles/dads-cn';

export const base = cn(
  'dads-component-defaults',
  'box-border flex w-fit max-w-full items-center justify-center gap-x-1',
  'font-sans underline-offset-3',
  '[&>span]:dads-text-box-trim',
  'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-black focus-visible:outline-solid',
  focusHalo,
  'disabled:cursor-default aria-disabled:cursor-default',
);

export const variants = {
  'solid-fill': cn(
    'border-4 border-double border-transparent bg-key-900 text-white no-underline',
    'hover:bg-key-1000 hover:underline hover:decoration-1 active:bg-key-1200 active:underline',
    '[:disabled,[aria-disabled=true]]:bg-solid-gray-300 [:disabled,[aria-disabled=true]]:text-solid-gray-50',
    'dads-forced-disabled-control:border-[GrayText] dads-forced-disabled-control:text-[GrayText]',
    '[:disabled,[aria-disabled=true]]:no-underline',
  ),
  outline: cn(
    'border border-solid border-current bg-white text-key-900 no-underline',
    'hover:bg-key-200 hover:text-key-1000 hover:underline hover:decoration-1',
    'active:bg-key-300 active:text-key-1200 active:underline',
    '[:disabled,[aria-disabled=true]]:bg-white [:disabled,[aria-disabled=true]]:text-solid-gray-300',
    'dads-forced-disabled-control:border-[GrayText] dads-forced-disabled-control:text-[GrayText]',
    '[:disabled,[aria-disabled=true]]:no-underline',
  ),
  text: cn(
    'border-none bg-transparent text-key-900 underline decoration-1',
    'hover:bg-key-50 hover:text-key-1000 hover:decoration-3',
    'focus-visible:bg-yellow-300 active:bg-key-100 active:text-key-1200',
    '[:disabled,[aria-disabled=true]]:bg-transparent [:disabled,[aria-disabled=true]]:text-solid-gray-300',
    'dads-forced-disabled-control:text-[GrayText]',
    '[:disabled,[aria-disabled=true]]:[text-decoration-thickness:revert]',
    '[&[aria-disabled=true]:focus-visible]:bg-yellow-300',
  ),
};

export const smallTarget = 'relative after:absolute after:inset-0 after:m-auto after:h-11';

export const sizes = {
  lg: 'min-h-14 min-w-34 rounded-8 px-4 py-3 text-oln-16B-100',
  md: cn(mediumActionDimensions, 'rounded-8 text-oln-16B-100'),
  sm: `${smallTarget} min-h-9 min-w-20 rounded-6 px-3 py-0.5 text-oln-16B-100`,
  xs: `${smallTarget} min-h-7 min-w-18 rounded-4 px-2 py-0.5 text-oln-14B-100`,
};

const appearance = defineVariants(variants, 'solid-fill');
const dimensions = defineVariants(sizes, 'md');

export type Appearance = { variant?: keyof typeof variants; size?: keyof typeof sizes };

export function buttonClasses(
  variant: keyof typeof variants,
  size: keyof typeof sizes,
  className = '',
) {
  return cn(base, appearance(variant), dimensions(size), className);
}
