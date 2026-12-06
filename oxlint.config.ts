import dads, { foundationsRestrictions, restrictions, tailwindRule } from '@dads-ui/oxlint-config';
import { defineConfig } from 'oxlint';

const entryPoint = 'apps/docs/src/styles/preview/catalogue.css';

export default defineConfig({
  extends: [dads({ entryPoint, restrict: restrictions })],
  plugins: ['typescript', 'react', 'vue'],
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
    'vize/vue/require-v-for-key': 'error',
  },
  ignorePatterns: [
    '**/node_modules/**',
    'dist/**',
    '.artifacts/**',
    'test-results/**',
    'playwright-report/**',
  ],
  overrides: [
    {
      files: ['packages/{react,vue,styles}/src/**'],
      rules: tailwindRule('no-unavailable-installed-classes', {
        entryPoint: 'scripts/tailwind/installed.css',
      }),
    },
    {
      // Each item directory is an install unit; other items are reached only through their index.
      files: ['packages/{react,vue}/src/**'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                regex: '^\\.\\./(?:\\.\\.(?:/|$)|[^/]+/)',
                message:
                  'Import another item through its index (../<item>), not its internal files.',
              },
            ],
          },
        ],
      },
    },
    {
      files: ['apps/docs/src/{components,routes,demos}/**'],
      rules: tailwindRule('no-restricted-classes', {
        entryPoint,
        restrict: foundationsRestrictions,
      }),
    },
    {
      files: ['apps/docs/src/demos/**'],
      rules: tailwindRule('no-restricted-classes', {
        entryPoint,
        restrict: [
          ...foundationsRestrictions,
          {
            pattern: '(?:^|:)!?m[xybtse]?-0!?$',
            message:
              'Do not add margin reset classes (m-0, etc.) in component demos; rely on DADS component default styles.',
          },
        ],
      }),
    },
  ],
});
