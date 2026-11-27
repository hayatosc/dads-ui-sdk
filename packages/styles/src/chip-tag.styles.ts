export const styles = {
  root: [
    'dads-chip-tag',
    'inline-flex items-center justify-center gap-1 max-w-full min-h-8 py-1 px-3 border border-solid',
    'border-dads-key-900 rounded-[9999px] bg-dads-key-50 text-dads-key-900',
    'font-dads [font-size:inherit] [font-weight:inherit] leading-[inherit]',
    '[font-style:inherit] cursor-pointer wrap-anywhere',
    '[&_svg]:shrink-0',
    '[&:enabled:hover]:bg-dads-key-100 [&:enabled:hover]:underline',
    '[&:enabled:active]:bg-dads-key-200',
    'disabled:text-dads-gray-600 disabled:border-current',
    'disabled:bg-dads-gray-50 disabled:cursor-default',
  ].join(' '),
};
