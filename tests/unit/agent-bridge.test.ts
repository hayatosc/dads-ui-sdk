import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createAgentBridge } from '@dads-ui/react/agent-bridge';

await test('registration shares an attempt, retries rejection and cannot succeed after disposal', async () => {
  const attempts: { signal: AbortSignal; resolve: () => void; reject: (reason: Error) => void }[] =
    [];
  const modelContext = {
    registerTool: (_tool: unknown, { signal }: { signal: AbortSignal }) =>
      new Promise<void>((resolve, reject) => {
        attempts.push({ signal, resolve, reject });
      }),
  };
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { modelContext } });
  try {
    const bridge = createAgentBridge({
      id: 'guide',
      values: ['hours'],
      read: () => 'hours',
      select: () => true,
    });
    const first = bridge.registerWebMCP();
    assert.equal(bridge.registerWebMCP(), first);
    assert.equal(attempts.length, 1);
    attempts[0]?.reject(new Error('Registration denied'));
    assert.equal(await first, 'unavailable');
    const retry = bridge.registerWebMCP();
    assert.equal(attempts.length, 2);
    bridge.dispose();
    assert.equal(attempts[1]?.signal.aborted, true);
    attempts[1]?.resolve();
    assert.equal(await retry, 'unavailable');
    assert.equal(await bridge.registerWebMCP(), 'unavailable');
    assert.equal(attempts.length, 2);
  } finally {
    Reflect.deleteProperty(globalThis, 'document');
  }
});
