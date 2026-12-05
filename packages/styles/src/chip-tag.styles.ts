import { cn } from '@dads-ui/styles/dads-cn';

export const styles = {
  root: cn(
    'dads-component-defaults',
    'inline-flex min-h-8 max-w-full items-center justify-center gap-1 border border-solid px-3 py-1',
    'rounded-full border-dads-key-900 bg-dads-key-50 text-dads-key-900',
    'font-dads [font-size:inherit] leading-[inherit] [font-weight:inherit]',
    'cursor-pointer wrap-anywhere [font-style:inherit]',
    '[&_svg]:shrink-0',
    '[&:enabled:hover]:bg-dads-key-100 [&:enabled:hover]:underline',
    'dads-enabled-active:bg-dads-key-200',
    'disabled:border-current disabled:text-dads-gray-600',
    'disabled:cursor-default disabled:bg-dads-gray-50',
  ),
  icon: 'inline-flex shrink-0 items-center',
  label: 'dads-text-box-trim',
};
