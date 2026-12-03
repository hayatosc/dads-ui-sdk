import colorNames from 'color-name';
import { defineConfig } from 'oxlint';
import { recipeHooks } from './scripts/tailwind/tailwind-recipe-hooks.ts';

const literalColorFunction =
  'rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark|device-cmyk';
const literalColorName = Object.keys(colorNames).join('|');
const arbitraryValueStart = '(?:^|:)!?(?:[\\w-]+-[\\[(]|\\[[\\w-]+:)';
const colorValueBoundary = '[_(:,/]';
const colorValueEnd = '(?=!important|[_\\],)/]|$)';
const literalColor = `${arbitraryValueStart}(?:[^\\]]*?${colorValueBoundary})?(?i:(?:#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}|[0-9a-f]{3})|${literalColorName})${colorValueEnd}|(?:${literalColorFunction})\\()`;

const declaredHooks = recipeHooks(new URL('./packages/styles/src/', import.meta.url));

const config = defineConfig({
  plugins: ['typescript', 'react', 'vue'],
  jsPlugins: [
    { name: 'better-tailwindcss', specifier: './scripts/tailwind/oxlint-tailwind-native.mjs' },
    './scripts/tailwind/oxlint-vize-tailwind.mjs',
    './scripts/tailwind/oxlint-vue-class-assignments.mjs',
  ],
  settings: {
    'better-tailwindcss': {
      entryPoint: 'app/shared/styles/catalogue.css',
      selectors: {
        extends: [
          {
            kind: 'callee',
            name: '^defineVariants$',
            targetArgument: 0,
            match: [{ type: 'objectValues' }],
          },
          { kind: 'callee', name: '^styleHook$', targetArgument: 1, match: [{ type: 'strings' }] },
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
        ],
      },
    },
  },
  options: { typeAware: true },
  categories: {
    correctness: 'error',
  },
  rules: {
    'no-restricted-imports': [
      'error',
      {
        paths: ['clsx', 'tailwind-merge', 'tailwind-variants', 'class-variance-authority'],
      },
    ],
    'typescript/no-explicit-any': 'error',
    'typescript/no-unsafe-type-assertion': 'error',
    'typescript/no-unnecessary-type-assertion': 'error',
    'typescript/consistent-type-imports': [
      'error',
      {
        prefer: 'type-imports',
        fixStyle: 'separate-type-imports',
        disallowTypeAnnotations: true,
      },
    ],
    'typescript/switch-exhaustiveness-check': [
      'error',
      {
        allowDefaultCaseForExhaustiveSwitch: true,
        considerDefaultExhaustiveForUnions: false,
        requireDefaultForNonUnion: false,
      },
    ],
    'better-tailwindcss/no-unknown-classes': [
      'error',
      {
        ignore: declaredHooks,
      },
    ],
    'better-tailwindcss/no-duplicate-classes': 'error',
    'better-tailwindcss/no-conflicting-classes': 'error',
    'better-tailwindcss/no-deprecated-classes': 'error',
    'better-tailwindcss/no-unnecessary-whitespace': 'error',
    'better-tailwindcss/enforce-shorthand-classes': 'error',
    'better-tailwindcss/enforce-canonical-classes': [
      'error',
      {
        ignore: [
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
        ],
      },
    ],
    'better-tailwindcss/enforce-consistent-class-order': 'error',
    'better-tailwindcss/no-restricted-classes': [
      'error',
      {
        restrict: [
          {
            pattern: '\\[\\d+(?:\\.\\d+)?px\\]',
          },
          {
            // CSS named colors exclude system colors used by forced-color styles.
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
        ],
      },
    ],
    'vize/vue/require-v-for-key': 'error',
  },
  ignorePatterns: [
    '**/node_modules/**',
    'dist/**',
    '.pi/**',
    '.artifacts/**',
    'test-results/**',
    'playwright-report/**',
    'tests/fixtures/tailwind-probes/**',
  ],
});

const tailwindRules = Object.entries(config.rules ?? {})
  .filter(([name]) => name.startsWith('better-tailwindcss/'))
  .flatMap(([name, rule]) => [
    [name.replace('better-tailwindcss/', 'vize/tailwind/'), rule],
    [name.replace('better-tailwindcss/', 'vue-classes/'), rule],
  ]);

export default defineConfig({
  ...config,
  rules: { ...config.rules, ...Object.fromEntries(tailwindRules) },
  overrides: [
    {
      files: ['packages/{react,vue,styles}/src/**'],
      rules: Object.fromEntries(
        ['better-tailwindcss/', 'vize/tailwind/', 'vue-classes/'].map((plugin) => [
          `${plugin}no-unavailable-installed-classes`,
          ['error', { entryPoint: 'scripts/tailwind/installed.css', ignore: declaredHooks }],
        ]),
      ),
    },
  ],
});
