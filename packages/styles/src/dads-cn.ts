import { createCn } from 'cn/config';

const focusHaloUtilities = [
  'dads-focus-halo',
  'dads-focus-halo-fixed',
  'dads-focus-halo-inset',
  'dads-focus-halo-inset-white',
  'dads-focus-halo-inset-wide',
  'dads-focus-halo-inset-6',
] as const;

export const cn = createCn({
  extend: {
    classGroups: {
      shadow: [...focusHaloUtilities],
    },
  },
});
