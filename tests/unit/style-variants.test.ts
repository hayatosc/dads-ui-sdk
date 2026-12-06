import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { cn } from '../../packages/styles/src/dads-cn';
import { base, buttonClasses, sizes, variants } from '../../packages/styles/src/button.styles';
import { chipClasses } from '../../packages/styles/src/chip-label.styles';
import { dividerClasses, dividerDefaults } from '../../packages/styles/src/divider.styles';
import { styles as carousel } from '../../packages/styles/src/carousel.styles';
import { bannerClasses } from '../../packages/styles/src/notification-banner.styles';
import { styles as pageNavigation } from '../../packages/styles/src/page-navigation.styles';
import {
  resourceClasses,
  styles as resourceList,
} from '../../packages/styles/src/resource-list.styles';
import { styles as table } from '../../packages/styles/src/table.styles';
import { listClasses, listDefaults } from '../../packages/styles/src/list.styles';
import { noticeClasses } from '../../packages/styles/src/notice-block.styles';
import { defineVariants } from '../../packages/styles/src/presets.styles';
import { styles as tab } from '../../packages/styles/src/tab.styles';
import { tableClasses } from '../../packages/styles/src/table.styles';

await test('the published Tab decoration retains its custom content utility alongside caller utilities', () => {
  const override = '[&>span::before]:content-none';
  const classes = cn(tab.tab, override).split(' ');
  assert.ok(classes.includes('[&>span::before]:dads-content-empty'));
  assert.equal(classes.at(-1), override);
});

await test('variant selectors return the default unless an explicit option is selected', () => {
  const padding = defineVariants({ regular: 'p-4', compact: 'p-2' }, 'regular');
  assert.equal(padding(), 'p-4');
  assert.equal(padding('compact'), 'p-2');
});

await test('Button combines each appearance and size with caller classes last', () => {
  for (const variant of ['solid-fill', 'outline', 'text'] as const) {
    for (const size of ['lg', 'md', 'sm', 'xs'] as const) {
      const override = 'min-w-20';
      const merged = buttonClasses(variant, size, override);
      assert.equal(merged, cn(base, variants[variant], sizes[size], override));
      assert.equal(merged.split(' ').at(-1), override);
    }
  }
});

await test('List spacing stays independent of fixed markers and caller overrides', () => {
  assert.equal(listDefaults.spacing, 4);
  for (const [spacing, padding] of [
    [0, '[&>li]:py-0'],
    [4, '[&>li]:py-1'],
    [8, '[&>li]:py-2'],
    [12, '[&>li]:py-3'],
  ] as const) {
    const normal = listClasses(spacing, false).split(' ');
    const fixed = listClasses(spacing, true, '[&>li]:py-5').split(' ');
    assert.ok(normal.includes(padding));
    assert.ok(!normal.includes('list-none'));
    assert.ok(fixed.includes('list-none'));
    assert.ok(!fixed.includes(padding));
    assert.equal(fixed.at(-1), '[&>li]:py-5');
  }
});

await test('Divider keeps its default axes and caller overrides', () => {
  const { color, lineStyle, width } = dividerDefaults;
  const defaults = dividerClasses(color, lineStyle, width).split(' ');
  assert.ok(defaults.includes('border-t-solid-gray-420'));
  assert.ok(defaults.includes('border-solid'));
  assert.ok(defaults.includes('border-t'));
  const overridden = dividerClasses('black', 'dashed', 3, 'border-t-4 border-solid').split(' ');
  assert.deepEqual(overridden.slice(-2), ['border-t-4', 'border-solid']);
  assert.ok(overridden.includes('border-t-black'));
  assert.ok(!overridden.includes('border-t-3'));
  assert.ok(!overridden.includes('border-dashed'));
});

await test('only the lightly filled ChipLabel tints its icon', () => {
  for (const variant of ['text', 'outlined', 'filled-1', 'filled-2'] as const) {
    const chip = chipClasses(variant, 'light-blue', 'bg-white');
    assert.equal(chip.icon.includes('text-light-blue-800'), variant === 'filled-1');
    assert.equal(chip.root.split(' ').at(-1), 'bg-white');
    assert.ok(!chip.root.includes('bg-light-blue-'));
  }
});

await test('table state axes stay independent and a caller can override the chosen padding', () => {
  for (const dense of [false, true]) {
    for (const striped of [false, true]) {
      for (const hover of [false, true]) {
        const classes = tableClasses(dense, striped, hover).split(' ');
        assert.ok(classes.includes(dense ? '[&_:is(td,th)]:py-3' : '[&_:is(td,th)]:py-5'));
        assert.ok(
          classes.includes(
            striped || hover
              ? '[&_:where(td,th)]:border-solid-gray-500'
              : '[&_:where(td,th)]:border-solid-gray-420',
          ),
        );
        assert.equal(classes.includes('[&_tr:nth-child(even)]:bg-solid-gray-50'), striped);
        assert.equal(classes.includes('hover:[&_tr:hover]:bg-key-50'), hover);
      }
    }
  }
  const overridden = tableClasses(true, false, false, '[&_:is(td,th)]:py-2').split(' ');
  assert.ok(overridden.includes('[&_:is(td,th)]:py-2'));
  assert.ok(!overridden.includes('[&_:is(td,th)]:py-3'));
});

await test('fixed focus slots keep the 4px outline and 2px halo', () => {
  for (const classes of [
    carousel.tabPanel,
    pageNavigation.button,
    resourceList.control,
    table.viewport,
  ]) {
    assert.ok(classes.includes('focus-visible:dads-focus-outline-fixed'));
    assert.ok(classes.includes('focus-visible:dads-focus-halo-fixed'));
  }
});

await test('resource presentation keeps selection state separate and caller classes last', () => {
  const list = resourceClasses('list', false).split(' ');
  assert.ok(list.includes('border-b-solid-gray-420'));
  assert.ok(!list.includes('has-disabled:bg-solid-gray-50'));
  const frame = resourceClasses('frame', true, 'rounded-none').split(' ');
  assert.ok(frame.includes('has-disabled:bg-solid-gray-50'));
  assert.ok(frame.includes('rounded-none'));
  assert.ok(!frame.includes('rounded-16'));
});

await test('notification presentation keeps stripe and palette separate', () => {
  const standard = bannerClasses('warning', 'standard').root.split(' ');
  assert.ok(standard.includes('border-3'));
  assert.ok(!standard.includes('inset-shadow-yellow-400'));
  const chip = bannerClasses('warning', 'color-chip', 'ps-8').root.split(' ');
  assert.ok(chip.includes('inset-shadow-yellow-400'));
  assert.ok(chip.includes('ps-8'));
  assert.ok(!chip.includes('ps-6'));
});

await test('notice variants preserve their palette and shape with caller classes last', () => {
  const defaults = noticeClasses('gray', 'border-rounded').split(' ');
  assert.ok(defaults.includes('border-solid-gray-536'));
  assert.ok(defaults.includes('rounded-12'));
  const solid = noticeClasses('light-blue', 'fill-solid', 'bg-white').split(' ');
  assert.ok(solid.includes('border-light-blue-800'));
  assert.ok(solid.includes('border-s-5'));
  assert.ok(solid.includes('bg-white'));
  assert.ok(!solid.includes('bg-light-blue-50'));
  assert.ok(!solid.includes('rounded-12'));
});

await test('dads-cn merges every official DADS theme class within its scale and apart from colors', () => {
  const tailwindCss = readFileSync('packages/styles/tailwind.css', 'utf8');
  const keys = (pattern: RegExp) => [...tailwindCss.matchAll(pattern)].map(([, key]) => key!);
  const scales = [
    [keys(/--leading-(\d+):/gu).map((key) => `leading-${key}`), undefined],
    [keys(/--radius-(\w+):/gu).map((key) => `rounded-${key}`), undefined],
    [keys(/--shadow-(\d+):/gu).map((key) => `shadow-${key}`), 'shadow-key-900'],
    [keys(/--font-weight-(\d+):/gu).map((key) => `font-${key}`), 'font-sans'],
    [keys(/@utility (text-[\w-]+) /gu), 'text-solid-gray-800'],
  ] as const;
  for (const [classes, neighbor] of scales) {
    assert.ok(classes.length > 1, classes[0]);
    for (const [index, name] of classes.entries()) {
      const previous = classes[index === 0 ? 1 : 0]!;
      assert.equal(cn(previous, name), name);
      if (neighbor) assert.equal(cn(neighbor, name), `${neighbor} ${name}`);
    }
  }
  for (const style of keys(/@utility (text-[\w-]+) /gu))
    assert.equal(cn('text-[1.5em] leading-100 font-700 tracking-normal', style), style);
});
