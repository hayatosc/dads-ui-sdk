import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buttonClasses,
  sizes as buttonSizes,
  variants as buttonVariants,
} from '../../packages/styles/src/button.styles.ts';
import { checkboxClasses } from '../../packages/styles/src/checkbox.styles.ts';
import { chipClasses, colors as chipColors } from '../../packages/styles/src/chip-label.styles.ts';
import {
  dividerClasses,
  colors as dividerColors,
  lines as dividerLines,
  widths as dividerWidths,
} from '../../packages/styles/src/divider.styles.ts';
import {
  headingClasses,
  rules as headingRules,
  sizes as headingSizes,
} from '../../packages/styles/src/heading.styles.ts';
import { listClasses, spacingClasses } from '../../packages/styles/src/list.styles.ts';
import {
  noticeClasses,
  type NoticeVariant,
} from '../../packages/styles/src/notice-block.styles.ts';
import { bannerClasses } from '../../packages/styles/src/notification-banner.styles.ts';
import { choiceValidity } from '../../packages/styles/src/presets.styles.ts';
import { radioClasses } from '../../packages/styles/src/radio.styles.ts';
import { resourceClasses } from '../../packages/styles/src/resource-list.styles.ts';
import {
  stepBadgeClasses,
  stepNavigationClasses,
  type StepState,
} from '../../packages/styles/src/step-navigation.styles.ts';
import { tableClasses } from '../../packages/styles/src/table.styles.ts';

const here = dirname(fileURLToPath(import.meta.url));
const stylesDir = join(here, '../../packages/styles/src');
const theme = readFileSync(join(here, '../../packages/styles/dads-theme.css'), 'utf8');

type Side = 'before' | 'after';
type Variant = { name: string; side: Side; self: boolean };

function variantSides(css: string) {
  const variants: Variant[] = [];
  for (const chunk of css.split(/@custom-variant\s+/u).slice(1)) {
    const name = /^([\w-]+)/u.exec(chunk)?.[1];
    if (!name) continue;
    const body = chunk.split(/@(?:custom-variant|utility|keyframes)\b/u)[0] ?? '';
    const line = body
      .split('\n')
      .find((entry) => entry.includes('::before') || entry.includes('::after'));
    if (!line) continue;
    const side: Side = line.includes('::after') ? 'after' : 'before';
    const head = line.slice(0, line.indexOf(`::${side}`)).trim();
    variants.push({ name, side, self: !/[>+~]|\s+\S/u.test(head) });
  }
  return variants.sort((a, b) => b.name.length - a.name.length);
}

function subjectOf(token: string, side: Side) {
  const head = token.slice(0, token.lastIndexOf(`::${side}`));
  const cut = Math.max(
    head.lastIndexOf('>'),
    head.lastIndexOf('+'),
    head.lastIndexOf('~'),
    head.lastIndexOf('_'),
    head.lastIndexOf(' '),
  );
  const subject = head
    .slice(cut + 1)
    .replace(/\[[^\]]*\]/gu, '')
    .replace(/:+[\w-]+(?:\([^)]*\))?/gu, '')
    .replace(/[^a-zA-Z&_-]/gu, '');
  return subject || '&';
}

function setsContent(token: string) {
  return /content-empty|content-none|content-\[|content-'/u.test(token);
}

function automaticSide(token: string): Side | undefined {
  if (token.includes('::')) return undefined;
  const auto = /(?:^|:)(before|after):/u.exec(token);
  return auto?.[1] === 'before' || auto?.[1] === 'after' ? auto[1] : undefined;
}

function missingContent(classText: string, variants: readonly Variant[]) {
  const tokens = classText.split(/\s+/u).filter(Boolean);
  const automatic = new Set<Side>();
  const contentOnVariant = new Set<string>();
  const contentOnSubject = new Set<string>();
  const needs: Array<{ key: string; sample: string }> = [];
  for (const token of tokens) {
    const side = automaticSide(token);
    if (side) automatic.add(side);
    if (!setsContent(token)) continue;
    const variant = variants.find((entry) => new RegExp(`(?:^|:)${entry.name}:`, 'u').test(token));
    if (variant) contentOnVariant.add(variant.name);
    else if (token.includes('::before') || token.includes('::after')) {
      const pseudo: Side = token.includes('::after') ? 'after' : 'before';
      contentOnSubject.add(`${subjectOf(token, pseudo)}::${pseudo}`);
    }
  }
  const seen = new Set<string>();
  for (const token of tokens) {
    const variant = variants.find((entry) => new RegExp(`(?:^|:)${entry.name}:`, 'u').test(token));
    if (variant) {
      const key = `variant:${variant.name}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const covered =
        contentOnVariant.has(variant.name) || (variant.self && automatic.has(variant.side));
      if (!covered) needs.push({ key: variant.name, sample: token });
      continue;
    }
    if (!token.includes('::before') && !token.includes('::after')) continue;
    const side: Side = token.includes('::after') ? 'after' : 'before';
    const subject = `${subjectOf(token, side)}::${side}`;
    if (seen.has(subject)) continue;
    seen.add(subject);
    const covered =
      contentOnSubject.has(subject) || (subject.startsWith('&::') && automatic.has(side));
    if (!covered) needs.push({ key: subject, sample: token });
  }
  return needs.map(
    (need) =>
      `Add dads-content-empty for ${need.key} (${need.sample}). Tailwind adds content for before: and after: only.`,
  );
}

function assertKeys(actual: object, expected: readonly (string | number)[]) {
  const numeric = expected.every((key) => typeof key === 'number');
  const left = Object.keys(actual).map((key) => (numeric ? Number(key) : key));
  const compare = (leftKey: string | number, rightKey: string | number) =>
    String(leftKey).localeCompare(String(rightKey));
  assert.deepEqual(left.toSorted(compare), expected.toSorted(compare));
}

function collect(path: string, value: unknown, into: Array<[string, string]>) {
  if (typeof value === 'string') into.push([path, value]);
  else if (typeof value === 'number' || typeof value === 'boolean' || value == null) return;
  else if (Array.isArray(value)) {
    for (const [index, item] of value.entries()) collect(`${path}[${index}]`, item, into);
  } else if (typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) collect(`${path}.${key}`, item, into);
  } else if (typeof value === 'function') {
    if (value.length > 1) throw new Error(`Call ${path} so its class strings are checked`);
    const samples = value.length === 0 ? [undefined] : ['sm', 'md', 'lg'];
    for (const sample of samples) collect(`${path}(${String(sample)})`, value(sample), into);
  }
}

const variants = variantSides(theme);
const classes: Array<[string, string]> = [];
const called = new Set<string>();

function cover(file: string, name: string, value: unknown) {
  called.add(`${file}#${name}`);
  collect(`${file}#${name}`, value, classes);
}

const noticeVariants = [
  'border-rounded',
  'border-solid',
  'fill-rounded',
  'fill-solid',
] as const satisfies readonly NoticeVariant[];
const stepStates = [
  'reached',
  'completed',
  'editing',
  'error',
  'skipped',
] as const satisfies readonly StepState[];
const bannerTypes = ['success', 'error', 'warning', 'info-1', 'info-2'] as const;
const dividerColorKeys = ['solid-gray-420', 'solid-gray-536', 'black'] as const;
const dividerLineKeys = ['solid', 'dashed'] as const;
const dividerWidthKeys = [1, 2, 3, 4] as const;
const headingSizeKeys = [64, 57, 45, 36, 32, 28, 24, 20, 18, 16] as const;
const headingRuleKeys = [8, 6, 4, 2] as const;
const listSpacingKeys = [0, 4, 8, 12] as const;
const buttonVariantKeys = ['solid-fill', 'outline', 'text'] as const;
const buttonSizeKeys = ['lg', 'md', 'sm', 'xs'] as const;
assertKeys(dividerColors, dividerColorKeys);
assertKeys(dividerLines, dividerLineKeys);
assertKeys(dividerWidths, dividerWidthKeys);
assertKeys(headingSizes, headingSizeKeys);
assertKeys(headingRules, headingRuleKeys);
assertKeys(spacingClasses, listSpacingKeys);
assertKeys(buttonVariants, buttonVariantKeys);
assertKeys(buttonSizes, buttonSizeKeys);
assert.ok('gray' in chipColors);

for (const size of ['sm', 'md', 'lg'] as const) {
  cover('checkbox.styles.ts', 'checkboxClasses', checkboxClasses(size, false));
  cover('checkbox.styles.ts', 'checkboxClasses', checkboxClasses(size, true));
  cover('radio.styles.ts', 'radioClasses', radioClasses(size, false));
  cover('radio.styles.ts', 'radioClasses', radioClasses(size, true));
}
for (const variant of ['text', 'outlined', 'filled-1', 'filled-2'] as const)
  cover('chip-label.styles.ts', 'chipClasses', chipClasses(variant, 'gray'));
for (const color of dividerColorKeys)
  for (const line of dividerLineKeys)
    for (const width of dividerWidthKeys)
      cover('divider.styles.ts', 'dividerClasses', dividerClasses(color, line, width));
for (const size of headingSizeKeys)
  for (const rule of [undefined, ...headingRuleKeys])
    cover('heading.styles.ts', 'headingClasses', headingClasses(size, true, true, rule));
for (const spacing of listSpacingKeys) {
  cover('list.styles.ts', 'listClasses', listClasses(spacing, false));
  cover('list.styles.ts', 'listClasses', listClasses(spacing, true));
}
for (const variant of noticeVariants) {
  cover('notice-block.styles.ts', 'noticeClasses', noticeClasses('gray', variant));
  cover('notice-block.styles.ts', 'noticeClasses', noticeClasses('light-blue', variant));
}
for (const type of bannerTypes)
  for (const variant of ['standard', 'color-chip'] as const)
    cover('notification-banner.styles.ts', 'bannerClasses', bannerClasses(type, variant));
cover('presets.styles.ts', 'choiceValidity', choiceValidity('valid'));
cover('presets.styles.ts', 'choiceValidity', choiceValidity('invalid'));
for (const variant of ['list', 'frame'] as const)
  for (const whole of [false, true])
    cover('resource-list.styles.ts', 'resourceClasses', resourceClasses(variant, whole));
for (const state of stepStates)
  for (const small of [false, true])
    cover('step-navigation.styles.ts', 'stepBadgeClasses', stepBadgeClasses(state, small));
for (const size of ['normal', 'small'] as const)
  for (const orientation of ['horizontal', 'vertical'] as const) {
    const navigation = stepNavigationClasses(size, orientation);
    const { number, ...rest } = navigation;
    cover('step-navigation.styles.ts', 'stepNavigationClasses', rest);
    for (const state of stepStates)
      cover('step-navigation.styles.ts', 'stepNavigationClasses', number(state, true, true));
  }
for (const dense of [false, true])
  for (const striped of [false, true])
    for (const highlight of [false, true])
      cover('table.styles.ts', 'tableClasses', tableClasses(dense, striped, highlight));
for (const variant of buttonVariantKeys)
  for (const size of buttonSizeKeys)
    cover('button.styles.ts', 'buttonClasses', buttonClasses(variant, size));

const skip = new Set(['defineVariants']);
for (const file of readdirSync(stylesDir)) {
  if (!file.endsWith('.styles.ts')) continue;
  const loaded: Record<string, unknown> = await import(join(stylesDir, file));
  for (const [name, value] of Object.entries(loaded)) {
    if (typeof value === 'function') {
      if (!called.has(`${file}#${name}`) && !skip.has(name))
        throw new Error(`Call ${file}#${name} so its class strings are checked`);
      continue;
    }
    collect(`${file}#${name}`, value, classes);
  }
}

const historicalVariants = variantSides(`
@custom-variant focus-after { &:focus-visible::after { @slot; } }
@custom-variant hover-after { &:hover::after { @slot; } }
@custom-variant current-after { &[aria-current]::after { @slot; } }
@custom-variant hover-link-after { &:any-link:hover::after { @slot; } }
`);

const historical = [
  [
    'carousel focus-after before c059d16',
    'focus-after:absolute focus-after:inset-0.5 focus-after:[box-shadow:inset_0_0_0_0.125rem_var(--color-primitive-yellow-300)] focus-after:pointer-events-none focus-after:rounded-md',
  ],
  [
    'horizontal-menu hover-after before c059d16',
    'hover-after:absolute hover-after:inset-x-0 hover-after:bottom-0 hover-after:[border-bottom:2px_solid_var(--color-neutral-black)]',
  ],
  [
    'horizontal-menu current-after before c059d16',
    'current-after:absolute current-after:inset-e-0 current-after:bottom-0 current-after:inset-s-0 current-after:[border-bottom:4px_solid_var(--color-key-900)]',
  ],
] as const;

await test('custom and arbitrary pseudos set content, and the c059d16 strings do not', () => {
  const problems = classes.flatMap(([path, classText]) =>
    missingContent(classText, variants).map((message) => `${path}: ${message}`),
  );
  assert.deepEqual(problems, []);
  for (const [where, classText] of historical) {
    const gaps = missingContent(classText, historicalVariants);
    assert.equal(gaps.length, 1, where);
    assert.match(gaps[0] ?? '', /Add dads-content-empty/);
  }
  assert.deepEqual(
    missingContent('dads-focus-after:absolute dads-focus-after:dads-content-empty', variants),
    [],
  );
  assert.deepEqual(
    missingContent('after:absolute dads-focus-after:dads-focus-outline', variants),
    [],
  );
  const borrowed = missingContent(
    'dads-hover-link-after:dads-content-empty dads-focus-after:absolute',
    variants,
  );
  assert.equal(borrowed.length, 1);
  assert.match(borrowed[0] ?? '', /dads-focus-after/);
});
