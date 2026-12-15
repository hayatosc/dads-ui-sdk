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
// Spelled-out case classes instead of `(?i:…)` groups: Node 24 compiles those groups but misses
// upper-case hex such as `#FFF`, and oxlint runs JS plugins on the user's Node.
const anyCase = (text) => text.replace(/[a-z]/g, (letter) => `[${letter}${letter.toUpperCase()}]`);
const hex = '[0-9a-fA-F]';
const literalColorFunction =
  'rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark|device-cmyk';
const arbitraryValueStart = '(?:^|:)!?(?:[\\w-]+-[\\[(]|\\[[\\w-]+:)';
const colorValueBoundary = '[_(:,/]';
const colorValueEnd = '(?=!important|[_\\],)/]|$)';
const literalColor = `${arbitraryValueStart}(?:[^\\]]*?${colorValueBoundary})?(?:(?:#(?:${hex}{8}|${hex}{6}|${hex}{4}|${hex}{3})|${cssNamedColors.map(anyCase).join('|')})${colorValueEnd}|(?:${anyCase(literalColorFunction)})\\()`;

// Values of the official DADS font sizes (rem) and line heights.
const fontSizes = [14, 16, 17, 18, 20, 22, 24, 26, 28, 32, 36, 45, 48, 57, 64].map((px) => px / 16);
const lineHeights = [1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.75];
// Every spelling of the same number: leading zeros, a bare fraction and trailing zeros.
const alternatives = (values) =>
  values
    .map((value) => {
      const [whole = '', fraction] = String(value).split('.');
      return `0*${whole === '0' ? '' : whole}${fraction ? `\\.${fraction}0*` : '(?:\\.0*)?'}`;
    })
    .join('|');
// Tailwind's palettes that DADS does not redefine, and the shade DADS does not have.
const tailwindPalettes =
  '(?:slate|gray|zinc|neutral|stone|amber|emerald|teal|sky|indigo|violet|fuchsia|pink|rose)-|(?:red|orange|yellow|lime|green|cyan|blue|purple)-950';
const colorUtility =
  '(?:bg|text|border(?:-[xytrblse]|-b[se])?|divide|ring|ring-offset|inset-ring|outline|decoration|fill|stroke|accent|caret|placeholder|shadow|inset-shadow|drop-shadow|text-shadow|from|via|to)';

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
    pattern: `(?:^|:)!?(?:transition-all!?$|\\[${anyCase('transition')}:)`,
  },
  {
    pattern: `(?:^|:)!?(?:transition-\\[|\\[${anyCase('transition-property')}:)_*(?:${anyCase('initial')}|${anyCase('unset')})_*(?:!important)?\\]!?$`,
  },
  {
    pattern: `(?:^|:)!?(?:transition-\\[|transition-\\(|\\[${anyCase('transition-property')}:)_*(?:[^\\]]*,_*)?${anyCase('all')}(?=[_,!\\]\\)])`,
  },
  {
    pattern: '(?:^|:)!?font-(?:\\[(?!inherit\\])|\\()',
  },
  {
    pattern: `(?:^|:)!?\\[${anyCase('font')}(?:${anyCase('-weight')}|${anyCase('-family')})?:(?!inherit\\])`,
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
  // Tailwind's own radii, shadows and colors follow the app's theme, which may redefine them.
  {
    pattern: '(?:^|:)!?rounded(?:-(?:[tbse]|ss|se|es|ee))?(?:-(?:xs|sm|md|lg|xl|[2-4]xl))?!?$',
    message: 'Use the DADS radius scale (rounded-4 to rounded-32, or rounded-full).',
  },
  {
    pattern: '(?:^|:)!?shadow(?:-(?:2xs|xs|sm|md|lg|xl|2xl))?(?:\\/[^!]+)?!?$',
    message: 'Use the DADS elevation scale (shadow-1 to shadow-8).',
  },
  {
    pattern:
      '(?:^|:)!?(?:bg|text|border|divide|ring|ring-offset|inset-ring|outline|decoration|fill|stroke|accent|caret|placeholder|from|via|to|shadow|inset-shadow|drop-shadow|text-shadow)-(?:\\(--color-[\\w-]+\\)|\\[var\\(--color-[\\w-]+\\)\\])!?$',
    message:
      'Use the official DADS color utility (such as bg-key-800 or text-solid-gray-800) instead of a --color-* variable.',
  },
  {
    pattern: '(?:^|:)!?\\[box-shadow:var\\(--elevation-(\\d)\\)\\]!?$',
    message: 'Use shadow-$1 instead of [box-shadow:var(--elevation-$1)].',
  },
  {
    pattern: '(?:^|:)!?shadow-(?:\\[var\\(--elevation-(\\d)\\)\\]|\\(--elevation-(\\d)\\))!?$',
    message:
      'Use the DADS elevation scale (shadow-1 to shadow-8) instead of an --elevation-* variable.',
  },
  {
    pattern:
      '(?:^|:)!?rounded(?:-(?:[tbes]|ss|se|es|ee|tl|tr|bl|br))?-(?:\\(--(?:dads-radius|border-radius)-[\\w-]+\\)|\\[var\\(--(?:dads-radius|border-radius)-[\\w-]+\\)\\])!?$',
    message:
      'Use the DADS radius scale (rounded-4 to rounded-32, or rounded-full) instead of a radius token variable.',
  },
  {
    pattern: `(?:^|:)!?${colorUtility}-(?:${tailwindPalettes})`,
    message: 'Use the DADS colors (such as key-900, solid-gray-800 and blue-1000).',
  },
  {
    pattern: `(?:^|:)!?text-\\[(?:${alternatives(fontSizes)})rem\\](?:\\/|!?$)`,
    message: 'Use the DADS text styles (such as text-std-16N-170) for DADS font sizes.',
  },
  {
    pattern: `(?:^|:)!?(?:leading-|text-[^/]+\\/)\\[(?:${alternatives(lineHeights)})\\]!?$`,
    message: 'Use the DADS line heights (leading-100 to leading-175).',
  },
];

// Components set their type only through the DADS theme, never through the app's own
// font sizes, weights, line heights or letter spacing.
export const componentRestrictions = [
  ...restrictions,
  {
    pattern: '(?:^|:)!?text-(?:xs|sm|base|lg|xl|[2-9]xl)(?:\\/|!?$)',
    message:
      'Use the DADS text styles (text-std-*, text-dns-*, text-oln-*, text-dsp-* or text-mono-*).',
  },
  {
    pattern:
      '(?:^|:)!?font-(?:thin|extralight|light|normal|medium|semibold|bold|extrabold|black)!?$',
    message: 'Use the DADS text styles, or font-400 and font-700.',
  },
  {
    pattern: '(?:^|:)!?(?:leading-|text-[^/]+\\/)(?:none|tight|snug|normal|relaxed|loose)!?$',
    message: 'Use the DADS line heights (leading-100 to leading-175).',
  },
  {
    pattern: '(?:^|:)!?tracking-(?:tighter|tight|wide|wider|widest|\\[0?\\.0[12]em\\])!?$',
    message: 'Use the DADS text styles, which set the DADS letter spacing.',
  },
];

// DADS Foundations constraints for application code:
// - Minimum font size is 14px (text-sm); text-xs (12px) and arbitrary text-[...] sizes are forbidden.
// - Font weights are strictly Normal (400) and Bold (700).
// - Neutral text on white must meet 4.5:1 contrast (solid-gray-536 or darker).
// - Neutral UI borders/dividers must meet 3:1 contrast (solid-gray-420 or darker).
// - Corner shapes must use DADS radius scale, not arbitrary rounded-[...].
export const foundationsRestrictions = [
  ...restrictions,
  {
    pattern: '(?:^|:)!?text-xs(?:\\/|!?$)',
    message: 'DADS Typography defines 14px (text-sm) as the minimum font size; do not use text-xs.',
  },
  {
    pattern: '(?:^|:)!?text-\\[',
    message:
      'Use the DADS text styles (such as text-std-16N-170) or the Heading sizes instead of text-[...].',
  },
  {
    pattern: '(?:^|:)!?font-(?:thin|extralight|light|medium|semibold|extrabold|black)!?$',
    message: 'DADS Typography uses only Normal (400) and Bold (700) weights.',
  },
  {
    pattern: '(?:^|:)!?text-solid-gray-(?:50|100|200|300|400|420|500)(?:\\/|!?$)',
    message: 'DADS Color requires solid-gray-536 or darker for text on white backgrounds (4.5:1+).',
  },
  {
    pattern:
      '(?:^|:)!?(?:border|divide)(?:-[bsetxys]|-[lr])?-solid-gray-(?:50|100|200|300|400)(?:\\/|!?$)',
    message: 'DADS Color requires solid-gray-420 or darker for UI borders and dividers (3:1+).',
  },
  {
    pattern: '(?:^|:)!?rounded-\\[',
    message:
      'Use the DADS radius scale (rounded-4 to rounded-32) instead of arbitrary rounded-[...].',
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
          'no-restricted-classes': tailwindRules({ entryPoint, restrict: componentRestrictions })[
            'no-restricted-classes'
          ],
        }),
      },
    ],
  };
}
