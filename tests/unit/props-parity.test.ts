import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { test } from 'node:test';
// The root resolves TypeScript 7, whose package has no compiler API.
import type * as TS from '../../packages/vue/node_modules/typescript';
import type * as SFC from '@vue/compiler-sfc';

// The Vue workspace owns the TypeScript JS API and the SFC compiler.
const vueRequire = createRequire(resolve('packages/vue/package.json'));
const ts: typeof TS = vueRequire('typescript');
const sfc: typeof SFC = vueRequire('@vue/compiler-sfc');

/**
 * Differences each framework's idiom explains, by component. Anything else fails, and so does
 * an entry that no longer differs.
 */
const intentional: Record<string, { react?: string[]; vue?: string[] }> = {
  // v-model:page replaces the change callback.
  'page-navigation': { react: ['onPageChange'] },
  // React passes the SDK switch props through; Vue binds the model instead.
  switch: { react: ['style', 'controller', 'debug'] },
  // Vue splits the detail object into props and a slot, and emits the shortcut instead of
  // calling back. size/blockSize is recorded in AUDIT-20261212.md #59.
  'search-box': {
    react: ['size', 'detail'],
    vue: ['blockSize', 'detailLabel', 'resetLabel', 'onSelect-shortcut'],
  },
  // v-model's own true and false values.
  checkbox: { vue: ['trueValue', 'falseValue'] },
  // v-model replaces the controlled value and its callback.
  combobox: { react: ['value', 'onValueChange'] },
};

const components = [
  'toc',
  'file-upload',
  'page-navigation',
  'select',
  'switch',
  'search-box',
  'table',
  'checkbox',
  'input-text',
  'textarea',
  'combobox',
];

const pascal = (id: string) =>
  id
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
// readOnly/readonly and aria-describedby/ariaDescribedby name the same attribute.
const normalize = (name: string) => name.toLowerCase().replace(/[^a-z:]/gu, '');
const ignored = new Set(['classname', 'class', 'children', 'ref', 'key', 'modelvalue']);
const vueModelConvention = (name: string) => /^onupdate:|modifiers$/u.test(name);

const entry = (id: string) => resolve(`packages/react/src/${id}/index.ts`);
const program = ts.createProgram(components.map(entry), {
  jsx: ts.JsxEmit.ReactJSX,
  strict: true,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  target: ts.ScriptTarget.ES2022,
  allowImportingTsExtensions: true,
  noEmit: true,
  skipLibCheck: true,
});
const checker = program.getTypeChecker();

/** Props React declares itself, and every prop it accepts including DOM attributes. */
function reactProps(id: string) {
  const source = program.getSourceFile(entry(id));
  const module = source && checker.getSymbolAtLocation(source);
  assert.ok(module, id);
  const exported = checker.getExportsOfModule(module).find(({ name }) => name === pascal(id));
  assert.ok(exported, id);
  const symbol =
    exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
  const parameter = checker.getTypeOfSymbol(symbol).getCallSignatures()[0]?.parameters[0];
  assert.ok(parameter, id);
  const type = checker.getTypeOfSymbol(parameter);
  const own = new Set<string>();
  const all = new Set<string>();
  for (const part of type.isUnion() ? type.types : [type]) {
    for (const property of checker.getPropertiesOfType(part)) {
      all.add(property.name);
      const file = property.declarations?.[0]?.getSourceFile().fileName ?? '';
      if (!file.includes('@types/react')) own.add(property.name);
    }
  }
  return { own, all };
}

/** Props and emits as the compiler resolves them from the component's types. */
function vueProps(id: string) {
  const file = resolve(`packages/vue/src/${id}/${pascal(id)}.vue`);
  const { descriptor } = sfc.parse(readFileSync(file, 'utf8'), { filename: file });
  const { content } = sfc.compileScript(descriptor, {
    id,
    fs: { fileExists: existsSync, readFile: (path) => readFileSync(path, 'utf8') },
  });
  const start = content.indexOf('props:');
  const props = content.slice(start, content.indexOf('setup(', start)).split('emits:')[0] ?? '';
  const names = new Set(
    [...props.matchAll(/^\s{4}"?([\w:-]+)"?: /gmu)].flatMap(([, n]) => n ?? []),
  );
  for (const [, event] of (content.match(/emits: \[([^\]]*)\]/u)?.[1] ?? '').matchAll(
    /"([^"]+)"/gu,
  ))
    if (event) names.add(`on${event.charAt(0).toUpperCase()}${event.slice(1)}`);
  return names;
}

for (const id of components) {
  await test(`${id} accepts the same props in React and Vue`, () => {
    const react = reactProps(id);
    const vue = vueProps(id);
    assert.ok(react.own.size > 0 && vue.size > 0, id);
    const vueNames = new Set([...vue].map(normalize));
    const reactAccepts = new Set([...react.all].map(normalize));
    const reactOnly = [...react.own].filter((name) => {
      const key = normalize(name);
      return !ignored.has(key) && !vueNames.has(key);
    });
    const vueOnly = [...vue].filter((name) => {
      const key = normalize(name);
      return !ignored.has(key) && !vueModelConvention(key) && !reactAccepts.has(key);
    });
    assert.deepEqual(
      { react: reactOnly.sort(), vue: vueOnly.sort() },
      {
        react: [...(intentional[id]?.react ?? [])].sort(),
        vue: [...(intentional[id]?.vue ?? [])].sort(),
      },
    );
  });
}
