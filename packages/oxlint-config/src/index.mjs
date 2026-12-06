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

/** better-tailwindcss rule settings, by rule name, for the DADS theme at `entryPoint`. */
export function tailwindRules({ entryPoint, restrict = foundationsRestrictions }) {
  // Options go on each rule because oxlint drops `settings` from extended configs.
  const common = { entryPoint, selectors: { extends: componentSelectors } };
  return {
    'no-unknown-classes': ['error', common],
    'no-duplicate-classes': ['error', common],
    'no-conflicting-classes': ['error', common],
    'no-deprecated-classes': ['error', common],
    'no-unnecessary-whitespace': ['error', common],
    'enforce-shorthand-classes': ['error', common],
    'enforce-canonical-classes': ['error', { ...common, ignore: canonicalSpellings }],
    'enforce-consistent-class-order': ['error', common],
    'no-restricted-classes': ['error', { ...common, restrict }],
  };
}

const prefixed = (rules) =>
  Object.fromEntries(
    Object.entries(rules).map(([name, setting]) => [`better-tailwindcss/${name}`, setting]),
  );

export default function dads({ entryPoint, components = 'src/components/dads' }) {
  return {
    // An extended config without `plugins` turns oxlint's default plugins back on.
    plugins: [],
    jsPlugins: [
      {
        name: 'better-tailwindcss',
        specifier: fileURLToPath(import.meta.resolve('eslint-plugin-better-tailwindcss')),
      },
    ],
    rules: prefixed(tailwindRules({ entryPoint })),
    overrides: [
      {
        // Components follow the DADS component specs, which size and shape some parts with
        // values outside the application-level scales.
        files: [`${components}/**`],
        rules: prefixed({
          'no-restricted-classes': tailwindRules({ entryPoint, restrict: restrictions })[
            'no-restricted-classes'
          ],
        }),
      },
    ],
  };
}
