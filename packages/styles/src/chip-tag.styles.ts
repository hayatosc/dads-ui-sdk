import { cn } from '@dads-ui/styles/dads-cn';

export const styles = {
  root: cn(
    'dads-component-defaults',
    'inline-flex min-h-8 max-w-full items-center justify-center gap-1 border border-solid px-3 py-1',
    'rounded-full border-key-900 bg-key-50 text-key-900',
    'font-sans [font-size:inherit] leading-[inherit] [font-weight:inherit]',
    'cursor-pointer wrap-anywhere [font-style:inherit]',
    '[&_svg]:shrink-0',
    '[&:enabled:hover]:bg-key-100 [&:enabled:hover]:underline',
    'dads-enabled-active:bg-key-200',
    'disabled:border-current disabled:text-solid-gray-600',
    'disabled:cursor-default disabled:bg-solid-gray-50',
  ),
  icon: 'inline-flex shrink-0 items-center',
  label: 'dads-text-box-trim',
};
