import {
  componentRestrictions,
  foundationsRestrictions,
  restrictions,
  tailwindRules,
  type TailwindRuleSetting,
} from '@dads-ui/oxlint-config';
import { defineConfig } from 'oxlint';

const entryPoint = 'apps/docs/src/styles/preview/catalogue.css';
const shared = tailwindRules({ entryPoint, restrict: restrictions });

/** Applies each rule to TS/JSX, Vue templates (Vize) and Vue script class assignments. */
function everyClassPlugin(rules: Record<string, TailwindRuleSetting | 'off'>) {
  return Object.fromEntries(
    Object.entries(rules).flatMap(([name, setting]) =>
      ['better-tailwindcss/', 'vize/tailwind/', 'vue-classes/'].map((prefix) => [
        `${prefix}${name}`,
        setting,
      ]),
    ),
  );
}

const restrictionRule = (restrict: typeof restrictions) => ({
  'no-restricted-classes': tailwindRules({ entryPoint, restrict })['no-restricted-classes'],
});

export default defineConfig({
  plugins: ['typescript', 'react', 'vue'],
  jsPlugins: [
    { name: 'better-tailwindcss', specifier: './scripts/tailwind/oxlint-tailwind-native.mjs' },
    './scripts/tailwind/oxlint-vize-tailwind.mjs',
    './scripts/tailwind/oxlint-vue-class-assignments.mjs',
  ],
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
    ...everyClassPlugin(shared),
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
      rules: everyClassPlugin({
        ...restrictionRule(componentRestrictions),
        'no-unavailable-installed-classes': [
          'error',
          { ...shared['no-unknown-classes'][1], entryPoint: 'scripts/tailwind/installed.css' },
        ],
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
      // cn tests must feed it arbitrary and non-canonical classes to check how they merge.
      files: ['tests/unit/**'],
      rules: everyClassPlugin({
        'no-restricted-classes': 'off',
        'enforce-canonical-classes': 'off',
      }),
    },
    {
      files: ['apps/docs/src/{components,routes,demos}/**'],
      rules: everyClassPlugin(restrictionRule(foundationsRestrictions)),
    },
    {
      files: ['apps/docs/src/demos/**'],
      rules: everyClassPlugin(
        restrictionRule([
          ...foundationsRestrictions,
          {
            pattern: '(?:^|:)!?m[xybtse]?-0!?$',
            message:
              'Do not add margin reset classes (m-0, etc.) in component demos; rely on DADS component default styles.',
          },
        ]),
      ),
    },
  ],
});
