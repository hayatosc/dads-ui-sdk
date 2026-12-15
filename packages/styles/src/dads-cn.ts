import { createCn } from 'cn/config';

const focusHaloUtilities = [
  'dads-focus-halo',
  'dads-focus-halo-fixed',
  'dads-focus-halo-inset',
  'dads-focus-halo-inset-white',
  'dads-focus-halo-inset-wide',
  'dads-focus-halo-inset-6',
] as const;

// The official text styles from tailwind.css; unregistered, `text-std-16N-170` would merge as a color.
const textStyles = Object.entries({
  dsp: '64B-140 57B-140 48B-140 64N-140 57N-140 48N-140',
  std: `45B-140 36B-140 32B-150 28B-150 26B-150 24B-150 22B-150 20B-160 20B-150 18B-160 17B-170
    16B-170 16B-175 45N-140 36N-140 32N-150 28N-150 26N-150 24N-150 22N-150 20N-150 18N-160
    17N-170 16N-170 16N-175`,
  dns: '17B-130 17B-120 16B-130 16B-120 14B-130 14B-120 17N-130 17N-120 16N-130 16N-120 14N-130 14N-120',
  oln: '17B-100 16B-100 14B-100 17N-100 16N-100 14N-100',
  mono: '17B-150 16B-150 14B-150 17N-150 16N-150 14N-150',
}).flatMap(([family, styles]) => styles.split(/\s+/).map((style) => `${family}-${style}`));

export const cn = createCn<'text-style' | 'dads-outline'>({
  extend: {
    // The official scales from tailwind.css that Tailwind's defaults do not name.
    theme: {
      'font-weight': ['400', '700'],
      radius: ['4', '6', '8', '12', '16', '24', '32'],
      shadow: ['1', '2', '3', '4', '5', '6', '7', '8'],
    },
    classGroups: {
      shadow: [...focusHaloUtilities],
      // Tailwind compiles it to font-family; tailwind-merge would read it as a font weight.
      'font-family': ['font-[inherit]'],
      'border-w': ['dads-border-3'],
      // Outline shorthands: each sets the width, style and color together.
      'dads-outline': ['dads-focus-outline', 'dads-focus-outline-fixed', 'dads-outline-none'],
      'text-style': [{ text: textStyles }],
    },
    // A text style sets all four properties, so it replaces any earlier one of them.
    conflictingClassGroups: {
      'text-style': ['font-size', 'font-weight', 'leading', 'tracking'],
      'dads-outline': ['outline-w', 'outline-style', 'outline-color'],
    },
  },
});
