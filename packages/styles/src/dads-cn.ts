import { createCn } from 'cn/config';

const focusHaloUtilities = [
  'dads-focus-halo',
  'dads-focus-halo-fixed',
  'dads-focus-halo-inset',
  'dads-focus-halo-inset-white',
  'dads-focus-halo-inset-wide',
  'dads-focus-halo-inset-6',
] as const;

// The DADS scales from tailwind.css; unregistered, `text-dads-16` would merge as a color.
const dads = (...keys: (number | string)[]) => keys.map((key) => `dads-${key}`);

export const cn = createCn({
  extend: {
    theme: {
      text: dads(14, 16, 17, 18, 20, 22, 24, 26, 28, 32, 36, 45, 48, 57, 64),
      leading: dads(100, 120, 130, 140, 150, 160, 170, 175),
      radius: dads(4, 6, 8, 12, 16, 24, 32, 'full'),
      shadow: dads(1, 2, 3, 4, 5, 6, 7, 8),
    },
    classGroups: {
      shadow: [...focusHaloUtilities],
    },
  },
});
