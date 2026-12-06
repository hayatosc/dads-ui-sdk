import { fileURLToPath } from 'node:url';

// CSS Color 4 named colors; system colors stay allowed for forced-colors styles.
const cssNamedColors = `
  aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet
  brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan
  darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta
  darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue
  darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey
  dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray
  green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush
  lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray
  lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray
  lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine
  mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen
  mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy
  oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise
  palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red
  rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue
  slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise
  violet wheat white whitesmoke yellow yellowgreen
`
  .trim()
  .split(/\s+/);
const literalColorFunction =
  'rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark|device-cmyk';
const arbitraryValueStart = '(?:^|:)!?(?:[\\w-]+-[\\[(]|\\[[\\w-]+:)';
const colorValueBoundary = '[_(:,/]';
const colorValueEnd = '(?=!important|[_\\],)/]|$)';
const literalColor = `${arbitraryValueStart}(?:[^\\]]*?${colorValueBoundary})?(?i:(?:#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}|[0-9a-f]{3})|${cssNamedColors.join('|')})${colorValueEnd}|(?:${literalColorFunction})\\()`;

export const restrictions = [
  {
    pattern: '\\[\\d+(?:\\.\\d+)?px\\]',
  },
  {
    pattern: literalColor,
  },
  {
    pattern: '(?:^|:)!?(?:\\[--|dark:)',
  },
  {
    pattern: '(?:^|:)!?(?:transition-all!?$|\\[(?i:transition):)',
  },
  {
    pattern:
      '(?:^|:)!?(?:transition-\\[|\\[(?i:transition-property):)_*(?i:initial|unset)_*(?:!important)?\\]!?$',
  },
  {
    pattern:
      '(?:^|:)!?(?:transition-\\[|transition-\\(|\\[(?i:transition-property):)_*(?:[^\\]]*,_*)?(?i:all)(?=[_,!\\]\\)])',
  },
  {
    pattern: '(?:^|:)!?font-(?:\\[(?!inherit\\])|\\()',
  },
  {
    pattern: '(?:^|:)!?\\[(?i:font(?:-weight|-family)?):(?!inherit\\])',
  },
  {
    pattern: '(?:^|:)!?animate-(?:bounce|ping|pulse|spin)!?$',
  },
  {
    pattern: '(?:^|:)!?z-\\[\\d+\\]!?$',
  },
  {
    pattern: '(?:^|:)!?(?:min-|max-)?h-screen!?$',
  },
  {
    pattern: '(?:^|:)!?backdrop-blur',
  },
  {
    pattern:
      '(?:^|:)!?(?:-?(?:ml|mr|pl|pr|left|right)-|text-(?:left|right)!?$|(?:border-[lr]|rounded-(?:[tb]?[lr]))(?:-|!?$)|inset-\\[)',
  },
];

// DADS Foundations constraints for application code:
// - Minimum font size is 14px (text-sm); text-xs (12px) and arbitrary text-[...] sizes are forbidden.
// - Font weights are strictly Normal (400) and Bold (700).
// - Color utilities must use DADS tokens (dads-*), not default Tailwind palettes.
// - Neutral text on white must meet 4.5:1 contrast (solid-gray-536 or darker).
// - Neutral UI borders/dividers must meet 3:1 contrast (solid-gray-420 or darker).
// - Corner shapes must use DADS radius scale, not arbitrary rounded-[...].
// - Drop shadows must use DADS elevation utilities, not Tailwind shadow-* presets.
export const foundationsRestrictions = [
  ...restrictions,
  {
    pattern: '(?:^|:)!?text-xs(?:\\/|!?$)',
    message: 'DADS Typography defines 14px (text-sm) as the minimum font size; do not use text-xs.',
  },
  {
    pattern: '(?:^|:)!?text-\\[',
    message: 'Use the DADS typography scale or the Heading sizes instead of arbitrary text-[...].',
  },
  {
    pattern: '(?:^|:)!?font-(?:thin|extralight|light|medium|semibold|extrabold|black)!?$',
    message: 'DADS Typography uses only font-normal (400) and font-bold (700).',
  },
  {
    pattern:
      '(?:^|:)!?(?:bg|text|border|divide|ring|outline|decoration|fill|stroke)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)(?:-|\\/|$)',
    message: 'Use DADS color tokens (*-dads-*) instead of default Tailwind color utilities.',
  },
  {
    pattern: '(?:^|:)!?text-dads-gray-(?:50|100|200|300|400|420|500)(?:\\/|!?$)',
    message: 'DADS Color requires solid-gray-536 or darker for text on white backgrounds (4.5:1+).',
  },
  {
    pattern:
      '(?:^|:)!?(?:border|divide)(?:-[bsetxys]|-[lr])?-dads-gray-(?:50|100|200|300|400)(?:\\/|!?$)',
    message: 'DADS Color requires solid-gray-420 or darker for UI borders and dividers (3:1+).',
  },
  {
    pattern: '(?:^|:)!?rounded-\\[',
    message:
      'Use DADS corner shape tokens (rounded-sm/md/lg/xl/2xl/full) instead of arbitrary rounded-[...].',
  },
  {
    pattern: '(?:^|:)!?shadow-(?:2xs|xs|sm|md|lg|xl|2xl)(?:\\/|!?$)',
    message:
      'Use DADS elevation utilities (dads-elevation-1) instead of Tailwind shadow-* utilities.',
  },
];

// Class strings the shipped components keep in their published spelling.
const canonicalSpellings = [
  // cn requires this published state prefix to match existing caller overrides.
  '^\\[&:is\\(:disabled,\\[aria-disabled=true\\]\\)\\]:',
  // CardContent caller variants must continue to match the published spelling.
  '^\\[&>\\*\\]:min-w-',
  '^\\[&>\\*\\]:m-0$',
  // Preserve the arbitrary-property merge group for List callers.
  '^\\[list-style-type:',
  // Tailwind 4.2 does not emit the scrollbar-gutter-stable utility.
  '^\\[scrollbar-gutter:stable\\]$',
  // Keep the dense ancestor specificity and the fixed label padding in consumer themes.
  '^\\[\\[data-size=dense\\]_&\\]:(?:py-\\[0\\.6875rem\\]|-mt-0\\.5)$',
];

// Where the shipped components keep class strings outside JSX and templates.
const componentSelectors = [
  {
    kind: 'callee',
    name: '^defineVariants$',
    targetArgument: 0,
    match: [{ type: 'objectValues' }],
  },
  {
    kind: 'variable',
    name: '^(?!.*(?:[Cc][Ll][Aa][Ss][Ss][Ii][Cc]|[Cc][Ll][Aa][Ss][Ss][Ii][Ff][Yy])).*[Cc][Ll][Aa][Ss][Ss].*$',
    match: [
      {
        type: 'strings',
      },
      { type: 'objectKeys' },
      { type: 'objectValues' },
      {
        type: 'anonymousFunctionReturn',
        match: [{ type: 'strings' }, { type: 'objectKeys' }, { type: 'objectValues' }],
      },
    ],
  },
  {
    kind: 'variable',
    name: '^(?:variants|sizes|colors|widths|lines|smallTarget|visuallyHidden|styles|parts|orientations|badgeStyles|numberStates|palettes|spacingClasses|selectStyles|menuListStyles|consolidatedFields|separatedFields|rules)$',
    match: [
      {
        type: 'strings',
      },
      {
        type: 'objectValues',
      },
    ],
  },
];

const plugin = (file) => fileURLToPath(new URL(`./plugins/${file}`, import.meta.url));

/**
 * Enables a better-tailwindcss rule under each plugin that checks classes: TS/JSX, Vue templates
 * and Vue scripts. Options go on the rule itself because oxlint drops `settings` from extended
 * configs.
 */
export function tailwindRule(name, { entryPoint, ...options }) {
  const setting = ['error', { entryPoint, selectors: { extends: componentSelectors }, ...options }];
  return Object.fromEntries(
    ['better-tailwindcss/', 'vize/tailwind/', 'vue-classes/'].map((prefix) => [
      `${prefix}${name}`,
      setting,
    ]),
  );
}

export default function dads({
  entryPoint,
  components = 'src/components/dads',
  restrict = foundationsRestrictions,
}) {
  const rule = (name, options = {}) => tailwindRule(name, { entryPoint, ...options });
  return {
    // An extended config without `plugins` turns oxlint's default plugins back on.
    plugins: [],
    jsPlugins: [
      { name: 'better-tailwindcss', specifier: plugin('tailwind-native.mjs') },
      plugin('vize-tailwind.mjs'),
      plugin('vue-class-assignments.mjs'),
    ],
    rules: {
      ...rule('no-unknown-classes'),
      ...rule('no-duplicate-classes'),
      ...rule('no-conflicting-classes'),
      ...rule('no-deprecated-classes'),
      ...rule('no-unnecessary-whitespace'),
      ...rule('enforce-shorthand-classes'),
      ...rule('enforce-canonical-classes', { ignore: canonicalSpellings }),
      ...rule('enforce-consistent-class-order'),
      ...rule('no-restricted-classes', { restrict }),
    },
    overrides: [
      {
        // Components follow the DADS component specs, which size and shape some parts with
        // values outside the application-level scales.
        files: [`${components}/**`],
        rules: rule('no-restricted-classes', { restrict: restrictions }),
      },
    ],
  };
}
