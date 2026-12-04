import { createCn } from 'cn/config';

export const cn = createCn({
  extend: {
    classGroups: {
      'font-weight': [{ font: ['catalogue-display'] }],
      'font-family': [{ font: ['catalogue-mark', 'catalogue-mono'] }],
      shadow: [{ shadow: ['catalogue-focus'] }],
    },
  },
});
