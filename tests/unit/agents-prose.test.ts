import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

function restatements(source: string) {
  const problems: string[] = [];
  if (/^## Commands$/mu.test(source))
    problems.push('Drop the Commands section. The scripts live in package.json.');
  if (source.includes('free of React and Vue dependencies'))
    problems.push(
      'Drop the framework-free sentence. The registry test already fails a React or Vue import in packages/styles or packages/core.',
    );
  if (source.includes('workspace-only dependencies'))
    problems.push(
      'Drop the workspace-dependency sentence. The registry test already rejects workspace: and @dads-ui/ dependencies.',
    );
  return problems;
}

void test('AGENTS.md does not restate package scripts or registry checks', () => {
  assert.deepEqual(restatements(readFileSync('AGENTS.md', 'utf8')), []);
  const historical = [
    '## Commands',
    '',
    '- `nr check` — Type-check and lint',
    '- Keep `packages/styles` and `packages/core` free of React and Vue dependencies.',
    '- Never add workspace-only dependencies to installed registry source.',
  ].join('\n');
  const gaps = restatements(historical);
  assert.equal(gaps.length, 3);
  assert.match(gaps[0] ?? '', /package\.json/);
  assert.match(gaps[1] ?? '', /registry test/);
  assert.match(gaps[2] ?? '', /workspace:/);
});

// Plans and archives go stale in git; the issue tracker and git history hold them.
const planFolder = /(?:^|\/)\.?(?:plans?|archives?)\//iu;

void test('no plan or archive folders are tracked', () => {
  const tracked = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split('\n');
  assert.deepEqual(
    tracked.filter((path) => planFolder.test(path)),
    [],
  );
  assert.ok(planFolder.test('docs/plans/next.md'));
  assert.ok(planFolder.test('.plans/x.md'));
  assert.ok(!planFolder.test('apps/docs/src/explanations.ts'));
});
