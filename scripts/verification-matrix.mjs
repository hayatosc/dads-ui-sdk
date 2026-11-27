import assert from 'node:assert/strict';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { catalog, root } from './inventory.mjs';

const json = async path => JSON.parse(await readFile(new URL(path, root), 'utf8'));
const components = await json('.artifacts/components/results.json');
const e2e = await json('.artifacts/browser/results.json');
const scan = await json('.artifacts/catalogue/all.json');
const registry = await json('public/r/registry.json');
const byId = new Map();
function record(id, layer, file, title, line, observations = []) {
  assert.ok(Number.isInteger(line) && line > 0, `Missing source line: ${title}`);
  const scenarios = byId.get(id) ?? [];
  scenarios.push({ layer, file, title, line, observations });
  byId.set(id, scenarios);
}
async function requireAllFiles(dir, suffix, reported) {
  const files = (await readdir(new URL(`tests/${dir}/`, root))).filter(f => f.endsWith(suffix));
  assert.deepEqual(new Set(reported), new Set(files), `Run the complete tests/${dir} suite`);
}

assert.equal(components.success, true, 'Vitest Browser Mode failed');
assert.equal(components.numPassedTests, components.numTotalTests);
await requireAllFiles('components', '.test.tsx', components.testResults.map(s => basename(s.name)));
for (const suite of components.testResults) {
  assert.equal(suite.status, 'passed', suite.name);
  assert.ok(suite.assertionResults.length, suite.name);
  const file = basename(suite.name);
  for (const result of suite.assertionResults) {
    assert.equal(result.status, 'passed', result.fullName);
    record(basename(file, '.test.tsx'), 'Component', `tests/components/${file}`, result.fullName, result.location?.line);
  }
}
const e2eFiles = new Set();
function visit(suite) {
  for (const spec of suite.specs ?? []) {
    assert.equal(spec.ok, true, spec.title);
    e2eFiles.add(spec.file);
    for (const test of spec.tests) {
      assert.equal(test.status, 'expected', spec.title);
      assert.equal(test.results.length, 1, spec.title);
      assert.equal(test.results[0].status, 'passed', spec.title);
      const observations = [];
      for (const attachment of test.results[0].attachments.filter(a => a.name === 'browser-observations')) {
        assert.equal(attachment.contentType, 'application/json');
        const rows = JSON.parse(Buffer.from(attachment.body, 'base64').toString('utf8'));
        assert.ok(Array.isArray(rows) && rows.length > 0, spec.title);
        for (const row of rows) {
          assert.equal(typeof row.action, 'string');
          assert.ok(Object.hasOwn(row, 'expected') && Object.hasOwn(row, 'observed'), row.action);
          assert.equal(row.observed, row.expected, row.action);
          observations.push(row);
        }
      }
      record(basename(spec.file, '.spec.ts'), 'E2E', `tests/browser/${spec.file}`, spec.title, spec.line, observations);
    }
  }
  for (const child of suite.suites ?? []) visit(child);
}
assert.deepEqual(e2e.errors, []);
assert.equal(e2e.stats.unexpected + e2e.stats.skipped + e2e.stats.flaky, 0);
for (const suite of e2e.suites) visit(suite);
await requireAllFiles('browser', '.spec.ts', e2eFiles);
const shipped = new Set(registry.items.filter(item => item.type === 'registry:ui').map(item => item.name));
assert.deepEqual(shipped, new Set(catalog.components.map(c => c.id)));
const ids = [...shipped, 'agent-bridge'];
assert.deepEqual(new Set(byId.keys()), new Set(ids));
assert.equal(scan.results.length, 2 * (ids.length + 1));
for (const id of [...ids, 'index']) {
  const pages = scan.results.filter(page => page.name === id);
  assert.deepEqual(pages.map(page => page.width).sort((a, b) => a - b), [320, 1280], id);
  for (const p of pages) {
    assert.deepEqual(p.violations, [], id); assert.deepEqual(p.errors, [], id); assert.ok(p.scrollWidth <= p.width, id);
  }
}
for (const id of ['input-text', 'select', 'textarea']) assert.ok(byId.get(id).some(s => s.observations.length), `Missing native disabled-state evidence for ${id}`);
const entries = [...catalog.components, { id: 'agent-bridge', group: 'optional tool' }];
const lines = ['# Verification by component', '', `DADS β ${catalog.version}. The production catalogue ran in Chromium ${scan.version}, with axe-core ${scan.axe}. ${components.numPassedTests} Vitest Browser Mode tests passed against mounted components in Chromium; ${e2e.stats.expected} Playwright E2E tests passed against the built catalogue and its test-only fixtures. The index, all 49 entries and the optional agent bridge passed the narrow and wide inspections (${scan.results.length} route/width pairs).`, '', 'Each “pass” means the registry item loaded, the example rendered at 320px and 1280px, axe reported no violations in the inspected initial state, and there was no uncaught page error or horizontal page overflow. The linked specs show the states and keyboard paths actually exercised, not just a screenshot. These results describe the tested build, not all applications or all WCAG criteria.', '', '| Item | Group | Browser tests passed | 320px / 1280px | Evidence |', '|---|---|---:|---|---|'];
for (const c of entries) {
  lines.push(`| [${c.id}](../examples/${c.id}.tsx) | ${c.group} | ${byId.get(c.id).length} | pass / pass | [Scenarios](#${c.id}) |`);
}
lines.push('', 'Reproduce with the [verification workflow](../.agents/skills/verify-registry/SKILL.md), then run `node scripts/verification-matrix.mjs`. It reads the registry index, both browser test reports and the catalogue scan. Both reports must pass and contain every spec file.', '');
lines.push('## Scenarios and outcomes', '', 'Each linked scenario below passed in the full run. Where an interaction records individual readings, the expected and observed values are decoded from the Playwright attachment, not transcribed from the implementation. `null` means the attribute or entry was absent; `\\n` preserves a line break.', '');
const format = value => `\`${JSON.stringify(value).replaceAll('|', '\\|')}\``;
for (const { id, verify } of entries) {
  const scenarios = byId.get(id);
  lines.push(`### ${id}`, '');
  if (verify) lines.push('Contract:', ...verify.map(v => `- ${v}`), '');
  lines.push('Passed in Chromium:', ...scenarios.map(s => `- ${s.layer}: [${s.title.replace(/[[\]]/g, '\\$&')}](../${s.file}#L${s.line})`), '');
  const rows = scenarios.flatMap(s => s.observations);
  if (rows.length) {
    lines.push('| Action or reading | Expected | Observed |', '|---|---|---|',
      ...rows.map(r => `| ${r.action} | ${format(r.expected)} | ${format(r.observed)} |`), '');
  }
}
await writeFile(new URL('docs/verification-matrix.md', root), lines.join('\n'));
