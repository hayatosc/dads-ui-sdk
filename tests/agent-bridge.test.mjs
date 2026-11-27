import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';

await test('registration callers share an attempt, retry rejection, and cannot succeed after disposal', async t => {
  // Node loads the same bridge as the browser, without applying its stylesheet.
  const theme = new URL('../registry/react/dads-theme.css', import.meta.url).href;
  const hooks = registerHooks({ load: (url, context, next) => url === theme
    ? { format: 'module', source: '', shortCircuit: true } : next(url, context) });
  t.after(() => hooks.deregister());
  const { createAgentBridge } = await import('../registry/react/agent-bridge.ts');
  const attempts = [];
  globalThis.document = { modelContext: { registerTool(_tool, { signal }) {
    const attempt = Promise.withResolvers();
    attempts.push({ ...attempt, signal });
    return attempt.promise;
  } } };
  t.after(() => { delete globalThis.document; });

  const bridge = createAgentBridge({ id: 'guide', values: ['hours'], read: () => 'hours', select: () => true });
  const first = bridge.registerWebMCP();
  const second = bridge.registerWebMCP();
  assert.equal(attempts.length, 1);
  attempts[0].reject(new Error('Registration denied'));
  assert.deepEqual(await Promise.all([first, second]), ['unavailable', 'unavailable']);

  const retry = bridge.registerWebMCP();
  assert.equal(attempts.length, 2);
  bridge.dispose();
  assert.equal(attempts[1].signal.aborted, true);
  attempts[1].resolve();
  assert.equal(await retry, 'unavailable');
  assert.equal(await bridge.registerWebMCP(), 'unavailable');
  assert.equal(attempts.length, 2);
});
