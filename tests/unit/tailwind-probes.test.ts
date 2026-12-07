import { spawnSync } from 'node:child_process';
import { closeSync, mkdtempSync, openSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

await test(
  'the installed theme rejects catalogue-only utilities in published sources',
  { timeout: 120_000 },
  () => {
    const react = mkdtempSync(join('packages/react/src', 'tailwind-probe-'));
    const vue = mkdtempSync(join('packages/vue/src', 'tailwind-probe-'));
    const styles = mkdtempSync(join('packages/styles/src', 'tailwind-probe-'));
    const catalogue = mkdtempSync(join('apps/docs/src/examples/react', 'tailwind-probe-'));
    try {
      const candidate =
        'font-catalogue-mono before:dads-content-empty dads-tab-idle-hover:underline dads-forced-disabled-control:border-[GrayText]';
      const jsx = `export const probe = <div className="${candidate}" />;`;
      const paths = [
        join(react, 'probe.tsx'),
        join(vue, 'probe.vue'),
        join(styles, 'probe.styles.ts'),
        join(catalogue, 'probe.tsx'),
      ] as const;
      writeFileSync(paths[0], jsx);
      writeFileSync(
        paths[1],
        `<script setup>\nconst labelClass = '${candidate}';\n</script>\n<template><div :class="labelClass" class="font-catalogue-mono" /></template>`,
      );
      writeFileSync(
        paths[2],
        `export const labelClass = '${candidate}';\nexport const bodyClass = 'dads-card__content bg-key-900';`,
      );
      writeFileSync(paths[3], jsx);
      const diagnostics = lint(...paths);
      assert.equal(diagnostics.length, 6, JSON.stringify(diagnostics));
      const marker = diagnostics.filter(({ message }) => message.includes('dads-card__content'));
      assert.deepEqual(marker.map(({ code }) => code).sort(), [
        'vue-classes(no-unavailable-installed-classes)',
        'vue-classes(no-unknown-classes)',
      ]);
      assert.ok(marker.every(({ filename }) => filename === paths[2]));
      for (const [directory, count] of [
        [react, 1],
        [vue, 2],
        [styles, 1],
      ] as const) {
        const reported = diagnostics.filter(
          ({ filename, message }) =>
            filename.includes(directory) && message.includes('font-catalogue-mono'),
        );
        assert.equal(reported.length, count, JSON.stringify(diagnostics));
        for (const { code, message } of reported) {
          assert.match(code, /no-unavailable-installed-classes/);
          assert.match(message, /font-catalogue-mono/);
        }
      }
    } finally {
      for (const directory of [react, vue, styles, catalogue])
        rmSync(directory, { recursive: true, force: true });
    }
  },
);

const slop =
  'dads-undefined-probe bg-indigo-500 hover:bg-[rebeccapurple] text-[color:tomato] [background-color:rebeccapurple] [background:rebeccapurple] bg-[RGB(255_0_0)] bg-[rebeccapurple!important] [background:#fed!important] bg-[linear-gradient(90deg,tomato,#fff)] bg-(--off-system,rebeccapurple) hover:text-(color:--off-system,#fed) hover:transition-all transition-(--dads-motion,all) [transition-property:all] [transition-property:opacity,ALL] [transition-property:unset] transition-[all] [transition:all_150ms] [transition:150ms] dark:bg-white font-black hover:font-[750] font-(--off-system-weight) [font-weight:750] [font:750_1rem_serif] [font-family:Papyrus] hover:[FoNt-FaMiLy:Papyrus] w-[13px] ml-2 text-left! hover:border-l! md:rounded-tl! !mr-2 flex flex';

type Diagnostic = {
  code: string;
  message: string;
  filename: string;
  labels: { span: { line: number; column: number } }[];
};

const oxlintPreload = fileURLToPath(new URL('./oxlint-stdout-preload.mjs', import.meta.url));
const oxlintVize = 'node_modules/oxlint-plugin-vize/bin/oxlint-vize';

function pinnedNode(): string {
  const found = spawnSync('mise', ['which', 'node'], { encoding: 'utf8' });
  if (found.error) throw found.error;
  if (found.status !== 0 || !found.stdout.trim()) throw new Error(found.stderr);
  return found.stdout.trim();
}

function lint(...files: string[]): Diagnostic[] {
  const report = join(tmpdir(), `oxlint-report-${process.pid}-${Math.random().toString(16).slice(2)}.json`);
  const fd = openSync(report, 'w');
  const result = spawnSync(
    pinnedNode(),
    ['--import', oxlintPreload, oxlintVize, '-c', 'oxlint.config.ts', '-f', 'json', ...files],
    {
      stdio: ['ignore', fd, 'pipe'],
      encoding: 'utf8',
      maxBuffer: 4 * 1024 * 1024,
    },
  );
  closeSync(fd);
  const stdout = readFileSync(report, 'utf8');
  rmSync(report);
  if (result.error) throw result.error;
  assert.equal(result.signal, null, result.stderr);
  assert.equal(result.status, 1, `${stdout}${result.stderr}`);
  assert.equal(result.stderr, '', 'Oxlint must report violations without a failed lint phase');
  if (!stdout) throw new Error(result.stderr);
  let parsed: unknown;
  try {
    parsed = JSON.parse(stdout);
  } catch (error) {
    throw new Error(
      `${error instanceof Error ? error.message : String(error)} bytes=${Buffer.byteLength(stdout)} tail=${JSON.stringify(stdout.slice(-60))}`,
      { cause: error },
    );
  }
  assert.ok(parsed && typeof parsed === 'object' && 'diagnostics' in parsed);
  assert.ok(Array.isArray(parsed.diagnostics));
  return parsed.diagnostics.filter(isDiagnostic);
}

function isDiagnostic(value: unknown): value is Diagnostic {
  return (
    typeof value === 'object' &&
    value !== null &&
    'message' in value &&
    typeof value.message === 'string' &&
    'filename' in value &&
    typeof value.filename === 'string' &&
    'code' in value &&
    typeof value.code === 'string' &&
    'labels' in value &&
    Array.isArray(value.labels) &&
    value.labels.every(
      (label: unknown) =>
        typeof label === 'object' &&
        label !== null &&
        'span' in label &&
        typeof label.span === 'object' &&
        label.span !== null &&
        'line' in label.span &&
        typeof label.span.line === 'number' &&
        'column' in label.span &&
        typeof label.span.column === 'number',
    )
  );
}

function assertRules(diagnostics: Diagnostic[], file: string, line: number, source: string) {
  for (const [token, rule] of [
    ['dads-undefined-probe', 'no-unknown-classes'],
    ['bg-indigo-500', 'no-unknown-classes'],
    ['hover:bg-[rebeccapurple]', 'no-restricted-classes'],
    ['text-[color:tomato]', 'no-restricted-classes'],
    ['[background-color:rebeccapurple]', 'no-restricted-classes'],
    ['[background:rebeccapurple]', 'no-restricted-classes'],
    ['bg-[RGB(255_0_0)]', 'no-restricted-classes'],
    ['bg-[rebeccapurple!important]', 'no-restricted-classes'],
    ['[background:#fed!important]', 'no-restricted-classes'],
    ['bg-[linear-gradient(90deg,tomato,#fff)]', 'no-restricted-classes'],
    ['bg-(--off-system,rebeccapurple)', 'no-restricted-classes'],
    ['hover:text-(color:--off-system,#fed)', 'no-restricted-classes'],
    ['hover:transition-all', 'no-restricted-classes'],
    ['transition-(--dads-motion,all)', 'no-restricted-classes'],
    ['[transition-property:all]', 'no-restricted-classes'],
    ['[transition-property:opacity,ALL]', 'no-restricted-classes'],
    ['[transition-property:unset]', 'no-restricted-classes'],
    ['transition-[all]', 'no-restricted-classes'],
    ['[transition:all_150ms]', 'no-restricted-classes'],
    ['[transition:150ms]', 'no-restricted-classes'],
    ['dark:bg-white', 'no-restricted-classes'],
    ['font-black', 'no-unknown-classes'],
    ['hover:font-[750]', 'no-restricted-classes'],
    ['font-(--off-system-weight)', 'no-restricted-classes'],
    ['[font-weight:750]', 'no-restricted-classes'],
    ['[font:750_1rem_serif]', 'no-restricted-classes'],
    ['[font-family:Papyrus]', 'no-restricted-classes'],
    ['hover:[FoNt-FaMiLy:Papyrus]', 'no-restricted-classes'],
    ['w-[13px]', 'no-restricted-classes'],
    ['ml-2', 'no-restricted-classes'],
    ['text-left!', 'no-restricted-classes'],
    ['hover:border-l!', 'no-restricted-classes'],
    ['md:rounded-tl!', 'no-restricted-classes'],
    ['!mr-2', 'no-restricted-classes'],
    ['flex', 'no-duplicate-classes'],
  ] as const) {
    const column = source.lastIndexOf(token) + 1;
    const found = diagnostics.filter(
      (item) =>
        item.filename === file &&
        item.code.includes(rule) &&
        item.message.includes(token) &&
        item.labels.some(({ span }) => span.line === line && span.column === column),
    );
    assert.equal(
      found.length,
      1,
      `${file}:${line}:${column} ${token}: ${JSON.stringify(diagnostics)}`,
    );
  }
}

await test(
  'Oxlint rejects Tailwind violations in JSX, Vue scripts and Vue templates',
  { timeout: 120_000 },
  () => {
    const directory = mkdtempSync(join(tmpdir(), 'dads-tailwind-probe-'));
    const jsx = join(directory, 'probe.tsx');
    const recipe = join(directory, 'probe.styles.ts');
    const joinedJsx = join(directory, 'separator.tsx');
    const joinedVue = join(directory, 'separator.vue');
    const joinedTemplate = join(directory, 'separator-template.vue');
    const joinForms = [
      ".join(' ')",
      '.join(` `)',
      ".join('' + ' ')",
      ".join(` ${''}`)",
      "?.join(' ')",
      ".join?.(' ')",
    ];
    const joinProbes = [
      ...["['h-screen fleex flex flex']", "['h-screen', 'fleex', 'flex', 'flex']"].flatMap(
        (array) =>
          [...joinForms, ".join('  ')", String.raw`.join('\t')`].map((form) => `${array}${form}`),
      ),
      "['h-screen ', 'fleex flex flex'].join('')",
      "['h-screen ', 'fleex flex flex'].join(``)",
      "['h-screen fleex flex flex'].join()",
      "['h-screen ', null, 'fleex flex flex'].join('')",
      "['h-screen fleex flex flex'].join(void 0)",
      "['h-screen ', void 0, 'fleex flex flex'].join('')",
      "['h-screen ', , 'fleex flex flex'].join('')",
    ];
    const jsxSeparatorLines = joinProbes.map(
      (probe, index) => `export const joined${index} = <div className={${probe}} />;`,
    );
    const vueSeparatorLines = joinProbes.map(
      (probe, index) => `const joinedClass${index} = ${probe};`,
    );
    const templateSeparatorLines = joinProbes.map((probe) => `  <div :class="${probe}" />`);
    writeFileSync(
      joinedTemplate,
      [
        '<template>',
        ...templateSeparatorLines,
        `  <div :class="['flex', 'items-center']?.join?.(' ')" />`,
        '</template>',
      ].join('\n'),
    );
    writeFileSync(
      joinedJsx,
      [
        ...jsxSeparatorLines,
        "export const valid = <div className={['flex', 'items-center'].join(` `)} />;",
        "export const validEmpty = <div className={['fl', 'ex items-', 'center'].join('')} />;",
        "export const validComma = <div className={['grid-cols-[minmax(0', '1fr)]'].join()} />;",
        "export const validVoid = <div className={['grid-cols-[minmax(0', '1fr)]'].join(void 0)} />;",
        "export const validVoidElement = <div className={['fl', void 0, 'ex'].join('')} />;",
      ].join('\n'),
    );
    writeFileSync(
      joinedVue,
      [
        '<script setup lang="ts">',
        ...vueSeparatorLines,
        "const validClass = ['flex', 'items-center'].join(` `);",
        '</script>',
      ].join('\n'),
    );
    const component = join(directory, 'probe.vue');
    const scriptless = join(directory, 'scriptless.vue');
    const headerJsx = join(directory, 'header-container.tsx');
    const headerDeclaration = `const navigationLinkClass = cn('inline-flex min-h-11 items-center px-3 md:min-h-16 md:px-5', '${slop}');`;
    writeFileSync(
      headerJsx,
      [
        headerDeclaration,
        'export const link = <a className={navigationLinkClass} href="#city-moving" />;',
      ].join('\n'),
    );
    const modalJsx = join(directory, 'modal-dialog.tsx');
    const modalVue = join(directory, 'modal-dialog.vue');
    const modalDeclaration = `const secondaryClass = cn('min-h-11 px-4', '${slop}');`;
    writeFileSync(
      modalJsx,
      [modalDeclaration, 'export const trigger = <button className={secondaryClass} />;'].join(
        '\n',
      ),
    );
    writeFileSync(
      modalVue,
      [
        '<script setup lang="ts">',
        modalDeclaration,
        '</script>',
        '<template><button :class="secondaryClass" /></template>',
      ].join('\n'),
    );
    const jsxLine = `export const probe = <div className="${slop}" />;`;
    const scriptLine = `const iconClass = '${slop}';`;
    const prefixProbeLine = `let classForIcon = '${slop}';`;
    const reassignmentProbeLine = `classForIcon = '${slop}';`;
    const refProbeLine = `const refClass = ref('${slop}');`;
    const computedProbeLine = `const computedClass = computed(() => '${slop}');`;
    const destructuredLine = `const { fallbackClass = '${slop}' } = defineProps<{fallbackClass?: string}>();`;
    const assertionLine = `  <div v-bind="({ class: '${slop}' } as const)" />`;
    const objectProbeLine = `const objectClass = { '${slop}': true };`;
    const fallback = `(wide ? '${slop}' : '') || 'block'`;
    const fallbackDeclaration = `let responsiveClass = ${fallback};`;
    const fallbackAssignment = `responsiveClass = ${fallback};`;
    const nestedFallbackCall = `const nestedClass = (wide ? cn('${slop}') : '') || 'block';`;
    const fallbackCall = `const combinedClass = cn(${fallback});`;
    const fallbackBinding = `  <div :class="${fallback}" />`;
    const staticLine = `  <div :class="iconClass" class="${slop}" />`;
    const bindingLine = `  <div v-bind="{ title: 'not-a-style', class: '${slop}' }" />`;
    const spreadLine = `  <div v-bind="ready ? { ...{ ['class']: ['${slop}'] } } : attrs" />`;
    const directLine = `  <div :class="'${slop}'" />`;
    const boundLine = `  <div :class="['${slop}', { 'animate-ping': true }]" />`;
    const scriptlessLine = `  <div class="${slop} local-class" />`;
    const jsxFallback = `export const fallback = <div className={${fallback}} />;`;
    const branchedRef = `const selectionClass = wide ? ref('${slop}') : ref('block');`;
    const branchedComputed = `const contentClass = wide ? computed(() => '${slop}') : computed(() => 'block');`;
    const jsxCallFallback = `export const outer = <div className={cn('${slop}') || 'block'} />;`;
    const jsxFallbackArgument = `export const inner = <div className={cn(${fallback})} />;`;
    const functionDefault = `function iconStyle(iconClass = '${slop}') { return iconClass; }`;
    const arrowDefault = `const iconStyleArrow = ({ iconClass = '${slop}' } = {}) => iconClass;`;
    const methodDefault = `const stylesForIcon = { resolve(iconClass = '${slop}') { return iconClass; } };`;
    const jsxSpread = `export const spread = <div {...{className: "${slop}"}} />;`;
    const jsxNestedSpread = `export const nestedSpread = <div {...(wide ? {...{['className']: '${slop}'}} : {title: 'not-a-style'})} />;`;
    const joined = `['${slop}', 'block'].join(' ')`;
    const jsxJoin = `export const joined = <div className={${joined}} />;`;
    const jsxJoinArgument = `export const argument = <div className={cn(${joined})} />;`;
    const scriptJoin = `const joinedClass = ${joined};`;
    const templateJoin = `  <div :class="${joined}" />`;
    const duplicateJoins = [
      "['flex', true ? 'flex' : 'grid'].join(' ')",
      "['flex', true && ('fl' + 'ex')].join(' ')",
      "['fl' + 'ex', 'fl' + 'ex'].join(' ')",
      "['flex', 'fl' + 'ex'].join(' ')",
      String.raw`['flex', 'fl\u0065x'].join(' ')`,
      "['flex', 'flex'].join(' ')",
      "[`flex`, `flex`].join(' ')",
      "['flex', 'flex', other].join(' ')",
      "['flex', other, `flex`].join(' ')",
    ];
    const duplicateJsx = duplicateJoins.map(
      (expression, index) => `export const duplicate${index} = <div className={${expression}} />;`,
    );
    const duplicateScript = duplicateJoins.map(
      (expression, index) => `const duplicateClass${index} = ${expression};`,
    );
    const duplicateTemplate = duplicateJoins.map(
      (expression) => `  <div :class="${expression}" />`,
    );
    duplicateTemplate.push(
      `  <div :class="['flex', 'flex']" />`,
      `  <div class="flex" :class="'flex'" />`,
      `  <div class="flex" :class="[runtime, [\`flex\`]]" />`,
      `  <div class="flex" :class="'flex flex'" />`,
      `  <div v-bind="{ class: ['flex', 'flex'] }" />`,
      `  <div class="flex" v-bind="{ class: 'flex' }" />`,
      `  <div :class="['flex', ...['flex']]" />`,
      `  <div class="flex" :class="{ flex: true }" />`,
      `  <div class="flex" :class="{ flex: 1 }" />`,
      `  <div class="flex" :class="{ flex: -1 }" />`,
      `  <div class="flex" :class="true && 'flex'" />`,
      '  <div :class="`flex\\nflex`" />',
      `  <div :class="cn('fl' + 'ex fl' + 'ex')" />`,
      String.raw`  <div class="flex" :class="'items-center\nflex'" />`,
      `  <div class="flex" :class="true &amp;&amp; true &amp;&amp; 'flex'" />`,
      `  <div class="flex" :class="false ? 'block' : 'flex'" />`,
      `  <div class="flex" :class="{ flex: +1 }" />`,
      `  <div class="flex" :class="{ flex: 'yes' }" />`,
      `  <div class="flex" :class="{ flex: \`yes\` }" />`,
      `  <div class="flex" :class="{ flex: [] }" />`,
      `  <div class="flex" :class="{ flex: !0 }" />`,
      `  <div :class="['flex', { flex: true }]" />`,
      `  <div class="flex" v-bind="{ class: { ...attrs, ...{ [\`flex\`]: true } } }" />`,
      `  <div class="flex" v-bind="{ ...attrs, ...{ ['class']: [...['flex']] } }" />`,
    );
    const escapedJsx = String.raw`export const escaped = <div className={'flex\nflex'} />;`;
    const validJsx = String.raw`export const valid = <div className={'flex\nitems-center'} />;`;
    const badConcat = `'h-' + 'screen fl' + 'eex fl' + 'ex fl' + 'ex'`;
    const interpolated = "`h-${'screen'} fl${'eex'} fl${'ex'} fl${'ex'}`";
    const jsxConcatenationProbes = [
      `export const interpolated = <div className={${interpolated}} />;`,
      `export const concatenated = <div className={${badConcat}} />;`,
      `export const merged = <div className={cn(${badConcat})} />;`,
      `const iconClass = ${badConcat}; export const fromConstant = <div className={iconClass} />;`,
    ];
    const validJsxConcatenations = [
      "export const goodTemplate = <div className={`fl${'ex'} items-${'center'}`} />;",
      `export const validConcatenated = <div className={'fl' + 'ex items-' + 'center'} />;`,
      String.raw`export const validMerged = <div className={cn('flex\nitems-' + 'center')} />;`,
      `const validIconClass = 'fl' + 'ex'; export const validConstant = <div className={validIconClass} />;`,
    ];
    const assertedJoin = `((['${slop}', 'block'] as const) satisfies readonly string[]).join(' ')`;
    const assertedJsx = `export const asserted = <div className={${assertedJoin}} />;`;
    const assertedScript = `const assertedClass = ${assertedJoin};`;
    const assertedTemplate = `  <div :class="${assertedJoin}" />`;
    const templateKeyJsx = `export const templateKey = <div {...{[\`className\`]: '${slop}'}} />;`;
    const staticKeyBindings = [
      `  <div :['cl'+'ass']="'${slop}'" />`,
      `  <div v-bind="{ ['cl'+'ass']: '${slop}' }" />`,
      `  <div :['class']="'${slop}'" />`,
      `  <div v-bind:[\`class\`]="'${slop}'" />`,
      `  <div v-bind="{[\`class\`]: '${slop}'}" />`,
    ];
    const escapedAssignment = String.raw`iconClass = 'flex\nflex';`;
    const escapedScriptProbes = [
      escapedAssignment,
      "const stateClass = ref(''); stateClass.value = 'flex flex';",
      "stateClass[`value`] = 'flex flex';",
      "const repeatedClass = `fl${'ex'} ${'flex'}`;",
      String.raw`const x = cn('flex\nflex');`,
      'const y = cn(`flex\\nflex`);',
      String.raw`let escapedIconClass = 'flex\nflex';`,
      'iconClass = `flex\\nflex`;',
      'const templateIconClass = `flex\\nflex`;',
    ];
    const scriptConcatenationProbes = [
      ["stateClass.value = 'h-screen';", 'h-screen', 'no-restricted-classes'],
      ["stateClass.value = 'fleex';", 'fleex', 'no-unknown-classes'],
      ["stateClass['value'] = 'fleex';", 'fleex', 'no-unknown-classes'],
      ["const restrictedClass = `h-${'screen'}`;", 'h-', 'no-restricted-classes'],
      ["const unknownClass = `fl${'eex'}`;", 'fl', 'no-unknown-classes'],
      [`const restrictedIconClass = 'h-' + 'screen';`, 'h-', 'no-restricted-classes'],
      [`const unknownIconClass = 'fl' + 'eex';`, 'fl', 'no-unknown-classes'],
      [String.raw`const forbidden = cn('h-' + 'scre\u0065n');`, 'h-', 'no-restricted-classes'],
    ] as const;
    const compoundAssignmentProbes = [
      `stateClass.value += ' ${slop}';`,
      `stateClass.value += 'center ${slop}';`,
      `stateClass.value += prefix + ' ${slop}';`,
      `stateClass.value += prefix + (wide ? ' ${slop} ' : ' grid ') + suffix;`,
      `stateClass.value += \`\${prefix}\${wide ? ' ${slop} ' : ' grid '}\${suffix}\`;`,
      `stateClass.value += ' ${slop} ' + suffix;`,
      `stateClass.value += \` ${slop} \${suffix}\`;`,
      `stateClass.value += \`\${prefix} ${slop} \${suffix}\`;`,
      `stateClass.value += \`\${prefix} ${slop}\`;`,
      `stateClass.value += condition ? ' ${slop}' : ' block';`,
      `stateClass.value += (condition && 'center ${slop}') as string;`,
      `stateClass['val' + 'ue'] = '${slop}';`,
      `stateClass.value ||= '${slop}';`,
      `stateClass.value &&= '${slop}';`,
      `stateClass.value ??= '${slop}';`,
    ];
    const crossFragmentDuplicate = 'stateClass.value += ` flex ${suffix} flex`;';
    const gapJsx = join(directory, 'class-gap.tsx');
    const gapVue = join(directory, 'class-gap.vue');
    const spreadGapJsx = join(directory, 'spread-gap.tsx');
    const templateGapVue = join(directory, 'template-gap.vue');
    const gapExpression = "' h-screen fleex flex ' + suffix + ' flex '";
    const branchedGap = `wide ? ${gapExpression} : 'block'`;
    const gapJsxLine = `export const demo = <div className={${branchedGap}} />;`;
    const gapVueLine = `const stateClass = ${gapExpression};`;
    const spreadGapLine = `export const demo = <div {...{className: ${gapExpression}}} />;`;
    const templateGapLine = `<div :class="${branchedGap}" />`;
    const gapAssignment = `stateClass.value = ${gapExpression};`;
    const branchExpressions = [
      "(wide ? 'h-' : 'min-h-') + 'screen'",
      "(wide ? 'fle' : 'fl') + 'ex'",
      "'flex ' + (wide ? 'flex' : 'grid')",
      "(wide ? 'fl' : 'gr') + (wide ? 'ex' : 'id')",
    ];
    const wrappers = [
      (expression: string) => expression,
      (expression: string) => `cn(${expression})`,
      (expression: string) => `cn([${expression}])`,
      (expression: string) => `cn([...[[${expression}]]])`,
      (expression: string) => `cn(wide ? [[${expression}]] : ['block'])`,
      (expression: string) => `cn(wide && [[${expression}]])`,
      (expression: string) => `cn((wide && [${expression}]) || ['block'])`,
      (expression: string) => `cn((wide ? [${expression}] : null) ?? ['block'])`,
      (expression: string) => `[${expression}].join(' ')`,
    ];
    const joinedBranches = `[${branchExpressions.slice(0, 3).join(', ')}].join(' ')`;
    const emptySeparatorBranches =
      "[wide ? 'h-' : 'min-h-', 'screen ', wide ? 'fle' : 'fl', 'ex flex ', wide ? 'flex' : 'grid'].join('')";
    const exclusiveJoin = "[(wide && 'flex') || '', (!wide && 'flex') || ''].join(' ')";
    const cases = [
      ...wrappers.flatMap((wrap) => branchExpressions.map(wrap)),
      joinedBranches,
      emptySeparatorBranches,
      exclusiveJoin,
    ];
    const branchJsx = cases.map(
      (expression, index) => `export const branch${index} = <div className={${expression}} />;`,
    );
    const branchTemplate = cases.map((expression) => `<div :class="${expression}" />`);
    const branchAssignments = cases.map((expression) => `stateClass.value = ${expression};`);
    writeFileSync(gapJsx, [gapJsxLine, ...branchJsx].join('\n'));
    writeFileSync(spreadGapJsx, spreadGapLine);
    writeFileSync(
      templateGapVue,
      ['<template>', templateGapLine, ...branchTemplate, '</template>'].join('\n'),
    );
    writeFileSync(
      gapVue,
      [
        '<script setup>',
        gapVueLine,
        gapAssignment,
        ...branchAssignments,
        '</script>',
        '<template><div :class="stateClass" /></template>',
      ].join('\n'),
    );
    const appendJoin = join(directory, 'append-join.vue');
    const joinViolation = `stateClass.value += [' ${slop}', suffix, 'block '].join(' ');`;
    const spreadJoinViolation = `stateClass.value += [' ${slop}', ...suffix, 'block '].join(' ');`;
    const crossJoinDuplicate = "stateClass.value += [' flex', suffix, 'flex '].join(' ');";
    writeFileSync(
      appendJoin,
      [
        '<script setup lang="ts">',
        "const stateClass = ref('');",
        joinViolation,
        crossJoinDuplicate,
        spreadJoinViolation,
        "stateClass.value += [' h-screen fleex flex', ...suffix, 'flex '].join(' ');",
        "stateClass.value += `${wide ? ' flex ' : ''}${!wide ? ' flex ' : ''}`;",
        "stateClass.value += `${wide ? ' flex ' : ''}${(wide ? ' ' : '') || ' flex '}`;",
        "stateClass.value += `${wide ? ' flex ' : ''}${!wide && ' flex '}`;",
        "stateClass.value += `${wide ? ' flex ' : ''}${wide ? '' : ' flex '}`;",
        "stateClass.value += [wide ? ' flex ' : '', wide ? '' : ' flex '].join(' ');",
        '</script>',
      ].join('\n'),
    );
    const validScriptProbes = [
      "stateClass.value += prefix + (wide ? ' flex ' : ' flex ') + suffix;",
      "stateClass.value += ' items-center';",
      "stateClass.value += 'center items-center';",
      "stateClass.value += prefix + 'center items-center';",
      "stateClass.value += ' items-center text-' + suffix;",
      'stateClass.value += ` items-center text-${suffix}`;',
      'stateClass.value += `${prefix}center items-center`;',
      "stateClass.value += condition ? 'center items-center' : ' block';",
      `stateClass.value += false && ' ${slop}';`,
      "stateClass.value = runtimePrefix; stateClass.value += 'center';",
      "stateClass['val' + 'ue'] = 'flex';",
      "metadata.value += 'not-a-style';",
      "stateClass['meta' + 'data'] = 'not-a-style';",
      "stateClass.value = 'flex items-center';",
      "stateClass.metadata = 'not-a-style';",
      "metadata.value = 'not-a-style';",
      "const validInterpolationClass = `fl${'ex'} items-${'center'}`;",
      String.raw`const valid = cn('flex\nitems-center');`,
      `const validJoinedClass = 'items-' + 'center';`,
      String.raw`iconClass = 'flex\nitems-center';`,
      String.raw`let validIconClass = 'flex\nitems-center';`,
      'iconClass = `flex\\nitems-center`;',
      'const validTemplateClass = `flex\\nitems-center`;',
    ];
    const concatenationProbes = [
      ['  <div :class="`h-${\'screen\'}`" />', 'h-', 'no-restricted-classes'],
      [`  <div :class="cn('h-' + 'screen')" />`, 'h-', 'no-restricted-classes'],
      [`  <div :class="cn('fl' + 'eex')" />`, 'fl', 'no-unknown-classes'],
      [`  <div :class="'h-' + 'screen'" />`, 'h-', 'no-restricted-classes'],
      [String.raw`  <div :class="'h-' + 'scre\u0065n'" />`, 'h-', 'no-restricted-classes'],
      [`  <div :class="ready ? 'h-' + 'screen' : 'block'" />`, 'h-', 'no-restricted-classes'],
      [`  <div :class="'fl' + 'eex'" />`, 'fl', 'no-unknown-classes'],
      [`  <div v-bind="true ? { class: 'h-' + 'screen' } : {}" />`, 'h-', 'no-restricted-classes'],
      [`  <div v-bind="true ? { class: 'fl' + 'eex' } : {}" />`, 'fl', 'no-unknown-classes'],
      [String.raw`  <div :class="'flex\nfleex'" />`, 'fleex', 'no-unknown-classes'],
    ] as const;
    const unquotedKeyProbe = `  <div :class="{ fleex: true }" />`;
    const unknownKeyBinding = `  <div :[key]="'${slop}'" />`;
    const nonDuplicateBindings = [
      `  <div :class="['flex', false ? 'flex' : 'items-center'].join(' ')" />`,
      String.raw`  <div :class="'flex\nitems-center'" />`,
      '  <div :class="`flex\\nitems-center`" />',
      `  <div class="flex" v-bind="{ class: 'flex', ...attrs }" />`,
      `  <div class="flex" v-bind="{ ...{ class: 'flex' }, class: 'block' }" />`,
      `  <div :class="[flag ? 'flex' : 'flex', ...runtime]" />`,
      `  <div class="flex" :class="{ flex: false }" />`,
      `  <div class="flex" :class="{ flex: 0 }" />`,
      `  <div class="flex" :class="{ flex: -0 }" />`,
      `  <div class="flex" :class="{ flex: -runtime }" />`,
      `  <div class="flex" :class="{ flex: '' }" />`,
      `  <div class="flex" :class="{ flex: \`\` }" />`,
      `  <div class="flex" :class="{ flex: null }" />`,
      `  <div class="flex" :class="{ flex: !1 }" />`,
      `  <div class="flex" :class="{ flex: !runtime }" />`,
      `  <div class="flex" :class="{ flex: runtime }" />`,
      `  <div class="flex" :class="{ ...{ flex: true }, flex: false }" />`,
      `  <div class="flex" :class="{ flex: true, ...attrs }" />`,
    ];
    writeFileSync(
      jsx,
      [
        jsxLine,
        jsxFallback,
        jsxCallFallback,
        jsxFallbackArgument,
        jsxSpread,
        jsxNestedSpread,
        jsxJoin,
        jsxJoinArgument,
        scriptJoin,
        `export const explicit = <div className="transition-[opacity,transform] duration-150" title={${joined}} />;`,
        ...duplicateJsx,
        assertedJsx,
        templateKeyJsx,
        escapedJsx,
        validJsx,
        ...jsxConcatenationProbes,
        ...validJsxConcatenations,
      ].join('\n'),
    );
    const widthsProbe = `export const widths = { 1: '${slop}' };`;
    const linesProbe = `export const lines = { dashed: '${slop}' };`;
    const recipeProbe = `const bodyClass = '${slop}';`;
    const variantProbe = `const axis = defineVariants({ natural: '${slop}' }, 'natural');`;
    const recipeConcat = `export const sample = cn(${badConcat});`;
    const recipeValidConcat = `export const validSample = cn('fl' + 'ex');`;
    writeFileSync(
      recipe,
      [
        "export const styles = { body: 'p-2 flex' };",
        widthsProbe,
        linesProbe,
        recipeProbe,
        variantProbe,
        recipeConcat,
        recipeValidConcat,
      ].join('\n'),
    );
    writeFileSync(
      component,
      [
        '<script setup lang="ts">',
        scriptLine,
        prefixProbeLine,
        reassignmentProbeLine,
        refProbeLine,
        computedProbeLine,
        objectProbeLine,
        destructuredLine,
        fallbackDeclaration,
        fallbackAssignment,
        fallbackCall,
        "const message = 'sign-in failed';",
        "const classifyMode = 'not-a-style';",
        '</script>',
        '<template>',
        staticLine,
        boundLine,
        directLine,
        bindingLine,
        spreadLine,
        assertionLine,
        fallbackBinding,
        '  <div :class="cn(&quot;motion-safe:animate-spin&quot;)" />',
        '</template>',
        '<script lang="ts">',
        nestedFallbackCall,
        branchedRef,
        branchedComputed,
        functionDefault,
        arrowDefault,
        methodDefault,
        scriptJoin,
        ...duplicateScript,
        assertedScript,
        ...escapedScriptProbes,
        ...scriptConcatenationProbes.map(([source]) => source),
        ...compoundAssignmentProbes,
        crossFragmentDuplicate,
        ...validScriptProbes,
        '</script>',
      ].join('\n'),
    );
    writeFileSync(
      scriptless,
      [
        '<template>',
        scriptlessLine,
        templateJoin,
        ...duplicateTemplate,
        assertedTemplate,
        ...staticKeyBindings,
        unquotedKeyProbe,
        ...concatenationProbes.map(([source]) => source),
        unknownKeyBinding,
        ...nonDuplicateBindings,
        '</template>',
        '<style scoped>',
        ':is(.local-class) { color: red; }',
        '</style>',
      ].join('\n'),
    );
    try {
      const diagnostics = lint(
        appendJoin,
        gapJsx,
        gapVue,
        spreadGapJsx,
        templateGapVue,
        jsx,
        recipe,
        component,
        scriptless,
        joinedJsx,
        joinedVue,
        joinedTemplate,
        modalJsx,
        modalVue,
        headerJsx,
      );
      assertRules(diagnostics, headerJsx, 1, headerDeclaration);
      assertRules(diagnostics, modalJsx, 1, modalDeclaration);
      assertRules(diagnostics, modalVue, 2, modalDeclaration);
      for (const [file, firstLine, sources] of [
        [joinedJsx, 1, jsxSeparatorLines],
        [joinedVue, 2, vueSeparatorLines],
        [joinedTemplate, 2, templateSeparatorLines],
      ] as const) {
        const joinDiagnostics = diagnostics.filter(({ filename }) => filename === file);
        for (const [index, source] of sources.entries()) {
          const line = firstLine + index;
          for (const [rule, column] of [
            ['no-restricted-classes', source.indexOf('h-screen') + 1],
            ['no-unknown-classes', source.indexOf('fleex') + 1],
            ['no-duplicate-classes', source.lastIndexOf('flex') + 1],
          ] as const) {
            assert.equal(
              joinDiagnostics.filter(
                ({ code, labels }) =>
                  code.includes(rule) &&
                  labels.some(({ span }) => span.line === line && span.column === column),
              ).length,
              1,
              `${file}:${line}:${column} expected ${rule}`,
            );
          }
        }
        assert.ok(
          !joinDiagnostics.some(({ labels }) =>
            labels.some(({ span }) => span.line >= firstLine + sources.length),
          ),
        );
      }
      assertRules(diagnostics, jsx, 11 + duplicateJsx.length, assertedJsx);
      assertRules(diagnostics, jsx, 12 + duplicateJsx.length, templateKeyJsx);
      const escapedLine = 13 + duplicateJsx.length;
      const jsxEscapeDiagnostics = diagnostics.filter(
        ({ filename, labels }) =>
          filename === jsx &&
          labels.some(({ span }) => span.line === escapedLine || span.line === escapedLine + 1),
      );
      assert.equal(jsxEscapeDiagnostics.length, 1);
      assert.ok(jsxEscapeDiagnostics[0]?.code.includes('no-duplicate-classes'));
      assert.ok(
        jsxEscapeDiagnostics[0]?.labels.some(
          ({ span }) =>
            span.line === escapedLine && span.column === escapedJsx.lastIndexOf('flex') + 1,
        ),
      );
      assertRules(diagnostics, component, 33 + duplicateScript.length, assertedScript);
      for (const [file, line, source] of [
        [gapJsx, 1, gapJsxLine],
        [gapVue, 2, gapVueLine],
        [gapVue, 3, gapAssignment],
        [spreadGapJsx, 1, spreadGapLine],
        [templateGapVue, 2, templateGapLine],
      ] as const) {
        for (const [rule, token] of [
          ['no-restricted-classes', 'h-screen'],
          ['no-unknown-classes', 'fleex'],
          ['no-duplicate-classes', 'flex'],
        ] as const) {
          assert.equal(
            diagnostics.filter(
              ({ filename, code, labels }) =>
                filename === file &&
                code.includes(rule) &&
                labels.some(
                  ({ span }) => span.line === line && span.column === source.lastIndexOf(token) + 1,
                ),
            ).length,
            1,
            `${file}: ${rule}`,
          );
        }
      }
      for (const [file, firstLine, sources] of [
        [gapJsx, 2, branchJsx],
        [templateGapVue, 3, branchTemplate],
        [gapVue, 4, branchAssignments],
      ] as const) {
        const byLine = (line: number) =>
          diagnostics.filter(
            ({ filename, labels }) =>
              filename === file && labels.some(({ span }) => span.line === line),
          );
        for (const [wrapper] of wrappers.entries()) {
          const start = wrapper * branchExpressions.length;
          for (const [index, rule, token, last] of [
            [0, 'no-restricted-classes', 'h-', false],
            [0, 'no-restricted-classes', 'min-h-', false],
            [1, 'no-unknown-classes', 'fle', false],
            [2, 'no-duplicate-classes', 'flex', true],
          ] as const) {
            const source = sources[start + index] ?? '';
            const line = firstLine + start + index;
            const column = (last ? source.lastIndexOf(token) : source.indexOf(token)) + 1;
            assert.equal(
              byLine(line).filter(
                ({ code, labels }) =>
                  code.includes(rule) &&
                  labels.some(({ span }) => span.line === line && span.column === column),
              ).length,
              wrapper >= 4 && wrapper <= 7 && token === 'min-h-' ? 0 : 1,
              `${file}:${line}:${column} ${rule} for ${token}: ${JSON.stringify(byLine(line))}`,
            );
          }
          assert.deepEqual(byLine(firstLine + start + 3), [], `${file}: valid correlated branches`);
        }
      }
      for (const [file, firstLine, sources] of [
        [gapJsx, 2, branchJsx],
        [templateGapVue, 3, branchTemplate],
        [gapVue, 4, branchAssignments],
      ] as const) {
        for (const offset of [-3, -2]) {
          const source = sources.at(offset) ?? '';
          const line = firstLine + sources.length + offset;
          for (const [rule, column] of [
            ['no-restricted-classes', source.indexOf('h-') + 1],
            ['no-restricted-classes', source.indexOf('min-h-') + 1],
            ['no-unknown-classes', source.indexOf('fle') + 1],
            ['no-duplicate-classes', source.lastIndexOf('flex') + 1],
          ] as const) {
            assert.equal(
              diagnostics.filter(
                ({ filename, code, labels }) =>
                  filename === file &&
                  code.includes(rule) &&
                  labels.some(({ span }) => span.line === line && span.column === column),
              ).length,
              1,
              `${file}:${line}:${column} ${rule}`,
            );
          }
        }
        const validLine = firstLine + sources.length - 1;
        assert.deepEqual(
          diagnostics.filter(
            ({ filename, labels }) =>
              filename === file && labels.some(({ span }) => span.line === validLine),
          ),
          [],
          `${file}:${validLine}: mutually exclusive join elements`,
        );
      }
      assertRules(diagnostics, appendJoin, 3, joinViolation);
      assertRules(diagnostics, appendJoin, 5, spreadJoinViolation);
      const joinDiagnostics = diagnostics.filter(
        ({ filename, code }) => filename === appendJoin && code.startsWith('vue-classes('),
      );
      assert.equal(
        joinDiagnostics.filter(
          ({ code, labels }) =>
            code.includes('no-duplicate-classes') &&
            labels.some(
              ({ span }) =>
                span.line === 4 && span.column === crossJoinDuplicate.lastIndexOf('flex') + 1,
            ),
        ).length,
        1,
      );
      const spreadDiagnostics = joinDiagnostics.filter(({ labels }) =>
        labels.some(({ span }) => span.line === 6),
      );
      for (const rule of ['no-restricted-classes', 'no-unknown-classes', 'no-duplicate-classes']) {
        assert.equal(spreadDiagnostics.filter(({ code }) => code.includes(rule)).length, 1);
      }
      assert.ok(!joinDiagnostics.some(({ labels }) => labels.some(({ span }) => span.line >= 7)));
      const concatenatedLine = escapedLine + 2;
      const jsxConcatDiagnostics = diagnostics.filter(
        ({ filename, labels }) =>
          filename === jsx && labels.some(({ span }) => span.line >= concatenatedLine),
      );
      assert.ok(
        !jsxConcatDiagnostics.some(({ labels }) =>
          labels.some(({ span }) => span.line >= concatenatedLine + jsxConcatenationProbes.length),
        ),
        'A valid concatenated JSX class must not produce any diagnostics',
      );
      for (const [index, concatenatedJsx] of jsxConcatenationProbes.entries())
        for (const [rule, offset] of [
          ['no-restricted-classes', concatenatedJsx.indexOf('h-')],
          ['no-unknown-classes', concatenatedJsx.indexOf('fl')],
          ['no-duplicate-classes', concatenatedJsx.lastIndexOf('fl')],
        ] as const) {
          assert.equal(
            jsxConcatDiagnostics.filter(
              ({ code, labels }) =>
                code.includes(rule) &&
                labels.some(
                  ({ span }) =>
                    span.line === concatenatedLine + index && span.column === offset + 1,
                ),
            ).length,
            1,
            `Expected ${rule} at JSX ${concatenatedLine + index}:${offset + 1}`,
          );
        }
      const assignmentLine = 34 + duplicateScript.length;
      const assignmentDiagnostics = diagnostics.filter(
        ({ filename, labels }) =>
          filename === component && labels.some(({ span }) => span.line >= assignmentLine),
      );
      const compoundLine =
        assignmentLine + escapedScriptProbes.length + scriptConcatenationProbes.length;
      assert.equal(
        assignmentDiagnostics.filter(({ labels }) =>
          labels.some(({ span }) => span.line < compoundLine),
        ).length,
        escapedScriptProbes.length + scriptConcatenationProbes.length,
      );
      for (const [index, source] of compoundAssignmentProbes.entries()) {
        assertRules(assignmentDiagnostics, component, compoundLine + index, source);
      }
      const crossFragmentLine = compoundLine + compoundAssignmentProbes.length;
      const crossFragmentColumn = crossFragmentDuplicate.lastIndexOf('flex') + 1;
      assert.equal(
        assignmentDiagnostics.filter(
          ({ code, labels }) =>
            code.includes('no-duplicate-classes') &&
            labels.some(
              ({ span }) => span.line === crossFragmentLine && span.column === crossFragmentColumn,
            ),
        ).length,
        1,
      );
      assert.deepEqual(
        assignmentDiagnostics
          .filter(
            ({ code, labels }) =>
              /(?:vue-classes|better-tailwindcss)\(/u.test(code) &&
              labels.some(({ span }) => span.line > crossFragmentLine),
          )
          .map(({ code, message, labels }) => ({ code, message, labels })),
        [],
      );
      for (const [index, [source, token, rule]] of scriptConcatenationProbes.entries()) {
        const line = assignmentLine + escapedScriptProbes.length + index;
        const column = source.indexOf(token) + 1;
        assert.equal(
          assignmentDiagnostics.filter(
            ({ code, labels }) =>
              code.includes(rule) &&
              labels.some(({ span }) => span.line === line && span.column === column),
          ).length,
          1,
          `Expected ${rule} at Vue script ${line}:${column}`,
        );
      }
      for (const [index, source] of escapedScriptProbes.entries()) {
        const line = assignmentLine + index;
        const column = source.lastIndexOf('flex') + 1;
        assert.equal(
          assignmentDiagnostics.filter(
            ({ code, labels }) =>
              code.includes('no-duplicate-classes') &&
              labels.some(({ span }) => span.line === line && span.column === column),
          ).length,
          1,
          `Expected a duplicate at Vue script ${line}:${column}`,
        );
      }
      assertRules(diagnostics, scriptless, 4 + duplicateTemplate.length, assertedTemplate);
      for (const [file, firstLine, sources] of [
        [jsx, 11, duplicateJsx],
        [component, 33, duplicateScript],
        [scriptless, 4, duplicateTemplate],
      ] as const)
        for (const [index, source] of sources.entries()) {
          const line = firstLine + index;
          const column =
            Math.max(
              source.lastIndexOf('flex'),
              source.lastIndexOf("fl' + 'ex"),
              source.lastIndexOf(String.raw`fl\u0065x`),
            ) + 1;
          assert.equal(
            diagnostics.filter(
              ({ filename, code, labels }) =>
                filename === file &&
                code.includes('no-duplicate-classes') &&
                labels.some(({ span }) => span.line === line && span.column === column),
            ).length,
            1,
            `${file}:${line}:${column}: expected a duplicate at the second occurrence`,
          );
          assert.ok(
            !diagnostics.some(
              ({ filename, code, labels }) =>
                filename === file &&
                code.includes('no-unknown-classes') &&
                labels.some(({ span }) => span.line === line),
            ),
            `${file}:${line}: expected no unknown class in the duplicate probe`,
          );
        }
      assertRules(diagnostics, jsx, 1, jsxLine);
      assertRules(diagnostics, jsx, 2, jsxFallback);
      assertRules(diagnostics, jsx, 3, jsxCallFallback);
      assertRules(diagnostics, jsx, 4, jsxFallbackArgument);
      assertRules(diagnostics, jsx, 5, jsxSpread);
      assertRules(diagnostics, jsx, 6, jsxNestedSpread);
      assertRules(diagnostics, jsx, 7, jsxJoin);
      assertRules(diagnostics, jsx, 8, jsxJoinArgument);
      assertRules(diagnostics, jsx, 9, scriptJoin);
      assert.ok(
        !diagnostics.some(
          ({ filename, labels }) => filename === jsx && labels.some(({ span }) => span.line === 10),
        ),
      );
      assertRules(diagnostics, recipe, 2, widthsProbe);
      assertRules(diagnostics, recipe, 3, linesProbe);
      assertRules(diagnostics, recipe, 4, recipeProbe);
      assertRules(diagnostics, recipe, 5, variantProbe);
      const recipeConcatDiagnostics = diagnostics.filter(
        ({ filename, labels }) => filename === recipe && labels.some(({ span }) => span.line >= 6),
      );
      for (const [rule, offset] of [
        ['no-restricted-classes', recipeConcat.indexOf('h-')],
        ['no-unknown-classes', recipeConcat.indexOf('fl')],
        ['no-duplicate-classes', recipeConcat.lastIndexOf('fl')],
      ] as const) {
        assert.equal(
          recipeConcatDiagnostics.filter(
            ({ code, labels }) =>
              code.includes(rule) &&
              labels.some(({ span }) => span.line === 6 && span.column === offset + 1),
          ).length,
          1,
        );
      }
      assert.ok(
        !recipeConcatDiagnostics.some(({ labels }) => labels.some(({ span }) => span.line === 7)),
      );
      assert.ok(
        !diagnostics.some(({ message }) => message.includes('Unknown class detected: natural')),
      );
      assert.ok(
        diagnostics.some(
          ({ code, filename, labels }) =>
            filename === recipe &&
            code.includes('enforce-consistent-class-order') &&
            labels[0]?.span.line === 1,
        ),
      );
      const vue = diagnostics.filter((diagnostic) => diagnostic.filename === component);
      assertRules(vue, component, 2, scriptLine);
      assertRules(vue, component, 3, prefixProbeLine);
      assertRules(vue, component, 4, reassignmentProbeLine);
      assertRules(vue, component, 5, refProbeLine);
      assertRules(vue, component, 6, computedProbeLine);
      assertRules(vue, component, 7, objectProbeLine);
      assertRules(vue, component, 8, destructuredLine);
      assertRules(vue, component, 9, fallbackDeclaration);
      assertRules(vue, component, 10, fallbackAssignment);
      assertRules(vue, component, 11, fallbackCall);
      assertRules(vue, component, 16, staticLine);
      assertRules(vue, component, 17, boundLine);
      assertRules(vue, component, 18, directLine);
      assertRules(vue, component, 19, bindingLine);
      assertRules(vue, component, 20, spreadLine);
      assertRules(vue, component, 21, assertionLine);
      assertRules(vue, component, 22, fallbackBinding);
      assertRules(vue, component, 26, nestedFallbackCall);
      assertRules(vue, component, 27, branchedRef);
      assertRules(vue, component, 28, branchedComputed);
      assertRules(vue, component, 29, functionDefault);
      assertRules(vue, component, 30, arrowDefault);
      assertRules(vue, component, 31, methodDefault);
      assertRules(vue, component, 32, scriptJoin);
      assert.ok(vue.some(({ message }) => message.includes('animate-ping')));
      assert.ok(
        vue.some(
          ({ message, labels }) =>
            message.includes('motion-safe:animate-spin') && labels[0]?.span.line === 23,
        ),
      );
      assert.ok(!vue.some(({ message }) => /sign-in|not-a-style/.test(message)));
      const template = diagnostics.filter((diagnostic) => diagnostic.filename === scriptless);
      assertRules(template, scriptless, 2, scriptlessLine);
      assertRules(template, scriptless, 3, templateJoin);
      const firstKeyLine = 5 + duplicateTemplate.length;
      for (const [index, source] of staticKeyBindings.entries())
        assertRules(template, scriptless, firstKeyLine + index, source);
      const unquotedLine = firstKeyLine + staticKeyBindings.length;
      assert.equal(
        template.filter(
          ({ code, labels }) =>
            code.includes('no-unknown-classes') &&
            labels.some(
              ({ span }) =>
                span.line === unquotedLine && span.column === unquotedKeyProbe.indexOf('fleex') + 1,
            ),
        ).length,
        1,
      );
      for (const [index, [source, token, rule]] of concatenationProbes.entries()) {
        const line = unquotedLine + index + 1;
        const column = source.indexOf(token) + 1;
        assert.equal(
          template.filter(
            ({ code, labels }) =>
              code.includes(rule) &&
              labels.some(({ span }) => span.line === line && span.column === column),
          ).length,
          1,
          `${rule} at ${line}:${column}`,
        );
      }
      assert.ok(
        !template.some(({ labels }) =>
          labels.some(({ span }) => span.line > unquotedLine + concatenationProbes.length),
        ),
      );
      assert.ok(
        !template.some(
          ({ code, message }) =>
            code.includes('no-unknown-classes') && message.includes('local-class'),
        ),
      );
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  },
);
