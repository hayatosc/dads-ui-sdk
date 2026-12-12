import assert from 'node:assert/strict';
import { test } from 'node:test';
import { defaultRegistry } from '../../packages/cli/src/config';
import { buildRegistry } from '../../scripts/registry';
import { buildShadcnRegistry, shadcnItemUrl } from '../../scripts/registry-shadcn';
import { siteUrl } from '../../scripts/site';

await test('the CLI defaults to the registry the docs site serves', () => {
  assert.equal(defaultRegistry, `${siteUrl}/r`);
});

for (const framework of ['react', 'vue'] as const) {
  await test(`the ${framework} shadcn registry mirrors the dads registry without contract tests`, () => {
    const origin = 'https://registry.test';
    const { index, items } = buildShadcnRegistry(framework, origin);
    const dads = buildRegistry(framework).items;
    const names = new Set(items.map((item) => item.name));
    assert.deepEqual(
      [...names].sort(),
      dads
        .map((item) => item.name)
        .filter((name) => name !== 'dads-testing')
        .sort(),
    );
    assert.deepEqual(
      index.items.map((item) => item.name),
      items.map((item) => item.name),
    );

    for (const item of items) {
      for (const file of item.files) {
        assert.equal(file.target, `components/dads/${file.path}`, `${item.name}: ${file.path}`);
        assert.ok(file.path.startsWith(`${item.name}/`), `${item.name}: ${file.path}`);
        assert.doesNotMatch(file.path, /\.(test|fixture)\./, `${item.name} ships ${file.path}`);
        assert.doesNotMatch(file.content ?? '', /dads-testing/, `${item.name}: ${file.path}`);
      }
      for (const url of item.registryDependencies ?? []) {
        const name = url.slice(`${origin}/r/shadcn/${framework}/`.length, -'.json'.length);
        assert.equal(url, shadcnItemUrl(framework, name, origin));
        assert.ok(names.has(name), `${item.name} depends on missing ${url}`);
      }
    }

    const theme = items.find((item) => item.name === 'dads-theme');
    assert.ok(
      Object.keys(theme?.css ?? {}).includes(
        '@import "./components/dads/dads-theme/dads-theme.css"',
      ),
    );
    // shadcn-vue writes a layer statement after the imports, where it would invert the order.
    assert.equal(
      Object.keys(theme?.css ?? {}).some((rule) => rule.startsWith('@layer')),
      framework === 'react',
    );
    const button = items.find((item) => item.name === 'button');
    assert.equal(button?.type, 'registry:ui');
    assert.ok(
      button?.registryDependencies?.includes(shadcnItemUrl(framework, 'dads-theme', origin)),
    );
  });
}
