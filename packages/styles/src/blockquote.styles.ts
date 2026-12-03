import { styleHook } from './presets.styles';
export const parts = {
  root: styleHook(
    'dads-blockquote',
    'mx-10 my-0 border-s-8 border-solid border-s-dads-gray-536 py-2 ps-6 pe-4',
  ),
  blockquote: '[&>*:first-child]:mt-0 [&>*:last-child]:mb-0',
};
