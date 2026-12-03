import { createCn } from 'cn/config';

const focusHalo = [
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
      shadow: [...focusHalo],
      'border-w': [
        'dads-border-3',
        'dads-border-open-top',
        'dads-border-open-end',
        'dads-border-open-bottom',
        'dads-border-open-start',
      ],
      'border-w-b': ['dads-border-b-5'],
      'border-w-e': ['dads-border-e-5'],
      'border-w-s': ['dads-border-s-5'],
      'border-w-t': ['dads-border-t-5'],
      'list-style-type': ['dads-list-square', 'dads-list-revert'],
    },
  },
});
