import {
  styleHook,
  mediumActionDimensions,
  trackedFont,
  defineVariants,
  focusHalo,
} from './presets.styles';
import { cn } from 'cn';

export const base = cn(
  styleHook('dads-button', 'box-border flex w-fit max-w-full items-center justify-center gap-x-1'),
  trackedFont,
  'font-bold underline-offset-3',
  'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-dads-black focus-visible:outline-solid',
  focusHalo,
  'disabled:cursor-default aria-disabled:cursor-default',
  String.raw`[&_.dads-button\_\_icon]:shrink-0`,
);

export const variants = {
  'solid-fill': cn(
    'border-4 border-double border-transparent bg-dads-key-900 text-dads-white no-underline',
    'hover:bg-dads-key-1000 hover:underline hover:decoration-1 active:bg-dads-key-1200 active:underline',
    '[:disabled,[aria-disabled=true]]:bg-dads-gray-300 [:disabled,[aria-disabled=true]]:text-dads-gray-50',
    'dads-forced-disabled-control:border-[GrayText] dads-forced-disabled-control:text-[GrayText]',
    '[:disabled,[aria-disabled=true]]:no-underline',
  ),
  outline: cn(
    'border border-solid border-current bg-dads-white text-dads-key-900 no-underline',
    'hover:bg-dads-key-200 hover:text-dads-key-1000 hover:underline hover:decoration-1',
    'active:bg-dads-key-300 active:text-dads-key-1200 active:underline',
    '[:disabled,[aria-disabled=true]]:bg-dads-white [:disabled,[aria-disabled=true]]:text-dads-gray-300',
    'dads-forced-disabled-control:border-[GrayText] dads-forced-disabled-control:text-[GrayText]',
    '[:disabled,[aria-disabled=true]]:no-underline',
  ),
  text: cn(
    'border-none bg-transparent text-dads-key-900 underline decoration-1',
    'hover:bg-dads-key-50 hover:text-dads-key-1000 hover:decoration-3',
    'focus-visible:bg-dads-yellow-300 active:bg-dads-key-100 active:text-dads-key-1200',
    '[:disabled,[aria-disabled=true]]:bg-transparent [:disabled,[aria-disabled=true]]:text-dads-gray-300',
    'dads-forced-disabled-control:text-[GrayText]',
    '[:disabled,[aria-disabled=true]]:[text-decoration-thickness:revert]',
    '[&[aria-disabled=true]:focus-visible]:bg-dads-yellow-300',
  ),
};

export const smallTarget = 'relative after:absolute after:inset-0 after:m-auto after:h-11';

export const sizes = {
  lg: 'min-h-14 min-w-34 rounded-lg px-4 py-3 text-base/none',
  md: cn(mediumActionDimensions, 'rounded-lg text-base/none'),
  sm: `${smallTarget} min-h-9 min-w-20 rounded-md px-3 py-0.5 text-base/none`,
  xs: `${smallTarget} min-h-7 min-w-18 rounded-sm px-2 py-0.5 text-sm/none`,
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
