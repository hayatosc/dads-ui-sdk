import assert from 'node:assert/strict';
import { test } from 'node:test';
import { invalidateApiCache, readComponentApi } from '../../apps/docs/api-reference';
import catalog from '../../packages/core/catalog.json' with { type: 'json' };

await test('the API reference reads exports, defaults and prop types', () => {
  const react = readComponentApi('react', 'button');
  assert.ok(react);
  assert.deepEqual(
    react.exports.filter((entry) => entry.type).map((entry) => entry.name),
    ['ButtonProps'],
  );
  assert.deepEqual(react.components.find((c) => c.name === 'Button')?.defaults, [
    { name: 'variant', value: "'solid-fill'" },
    { name: 'size', value: "'md'" },
    { name: 'type', value: "'button'" },
  ]);
  // Style tables are spelled out, so readers see the allowed values.
  assert.match(react.declarations, /variant\?: 'solid-fill' \| 'outline' \| 'text'/);

  const vue = readComponentApi('vue', 'tab');
  assert.ok(vue);
  assert.match(vue.declarations, /interface ApplicationTabProps/);
  assert.ok(vue.components[0]?.extras.some((extra) => extra.includes("'update:modelValue'")));
});

await test('Vue slots include types referenced only by slot parameters', () => {
  const api = readComponentApi('vue', 'search-box');
  assert.ok(api);
  assert.match(api.declarations, /interface SearchBoxScopeSlotProps\b/);
  assert.match(api.declarations, /initialValue: string \| undefined/);
});

await test('core model changes invalidate the API reference', () => {
  assert.equal(invalidateApiCache('/repo/packages/core/src/file-upload.model.ts'), true);
  assert.equal(invalidateApiCache('/repo/packages/core/catalog.json'), false);
});

await test('upload props include the referenced core model', () => {
  for (const framework of ['react', 'vue'] as const) {
    const api = readComponentApi(framework, 'file-upload');
    assert.ok(api);
    assert.match(api.declarations, /interface ExistingUpload\b/);
    if (framework === 'react') assert.match(api.declarations, /interface FileLimits\b/);
  }
});

await test('list defaults show the shared spacing value in both frameworks', () => {
  for (const framework of ['react', 'vue'] as const) {
    const api = readComponentApi(framework, 'list');
    assert.deepEqual(api?.components.find((c) => c.name === 'List')?.defaults, [
      { name: 'spacing', value: '4' },
    ]);
  }
});

await test('choice groups expose shared props and defaults under their public aliases', () => {
  for (const framework of ['react', 'vue'] as const) {
    for (const [id, name] of [
      ['checkbox', 'CheckboxGroup'],
      ['radio', 'RadioGroup'],
    ] as const) {
      const api = readComponentApi(framework, id);
      assert.ok(api);
      const group = api.components.find((component) => component.name === name);
      assert.ok(group, `${framework} ${name}`);
      assert.deepEqual(group.defaults, [{ name: 'size', value: "'md'" }]);
      assert.ok(api.declarations.includes(`type ${name}Props = FieldGroupProps;`));
      assert.match(api.declarations, /(?:type|interface) FieldGroupProps\b/);
      assert.ok(api.sources.some((path) => path.includes('/field-parts/')));
    }
  }
});

await test('every component has an API reference in both frameworks', () => {
  for (const { id } of catalog.components) {
    for (const framework of ['react', 'vue'] as const) {
      const api = readComponentApi(framework, id);
      assert.ok(api && api.components.length > 0, `${framework} ${id}`);
      assert.ok(api.declarations, `${framework} ${id}`);
      assert.doesNotMatch(api.declarations, /keyof typeof/, `${framework} ${id}`);
    }
  }
});
