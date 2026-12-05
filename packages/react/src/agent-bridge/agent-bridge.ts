'use client';

import '@dads-ui/styles/theme.css';

/** Bind one application-owned tab group, never a document reader or SDK page agent. */
export interface PublicTabControl<Value extends string> {
  readonly id: string;
  readonly values: readonly [Value, ...Value[]];
  /** Return null when unavailable. Only a value from the public list can leave the bridge. */
  read: () => Value | null;
  /** Return true when the enabled, mounted target is selected, including an unchanged selection. */
  select: (value: Value) => boolean;
}

type RegistrationStatus = 'registered' | 'unsupported' | 'unavailable';

type TabReply<Value extends string> =
  | { ok: true; id: string; value: Value }
  | { ok: false; error: 'denied' | 'unavailable' };

function isRecord(input: unknown): input is Record<string, unknown> {
  return (
    typeof input === 'object' &&
    input !== null &&
    (Object.getPrototypeOf(input) === Object.prototype || Object.getPrototypeOf(input) === null)
  );
}

function hasFields(input: Record<string, unknown>, fields: readonly string[]) {
  return (
    Reflect.ownKeys(input).length === fields.length &&
    fields.every((key) => {
      const descriptor = Object.getOwnPropertyDescriptor(input, key);
      return descriptor && descriptor.enumerable && 'value' in descriptor;
    })
  );
}

/** Use tool.execute locally. Call registerWebMCP explicitly to publish the same tool until dispose(). */
export function createAgentBridge<const Value extends string>({
  id,
  values,
  read,
  select,
}: PublicTabControl<Value>) {
  const lifetime = new AbortController();
  const allowed = [...values];
  const publicValue = (raw: unknown) => allowed.find((value) => value === raw);
  let registration: Promise<RegistrationStatus> | undefined;

  function execute(input: unknown): TabReply<Value> {
    try {
      if (lifetime.signal.aborted) return { ok: false, error: 'unavailable' };
      if (!isRecord(input)) return { ok: false, error: 'denied' };
      const isRead = hasFields(input, ['id', 'action']) && input.action === 'read';
      const isSelect = hasFields(input, ['id', 'action', 'value']) && input.action === 'select';
      if ((!isRead && !isSelect) || input.id !== id) return { ok: false, error: 'denied' };
      const target = isSelect ? publicValue(input.value) : undefined;
      if (isSelect && target === undefined) return { ok: false, error: 'denied' };

      const current = publicValue(read());
      if (current === undefined) return { ok: false, error: 'unavailable' };
      if (target === undefined) return { ok: true, id, value: current };
      if (!select(target) || publicValue(read()) !== target)
        return { ok: false, error: 'unavailable' };
      return { ok: true, id, value: target };
    } catch {
      // Never relay controller exceptions, diagnostics, or unchecked reader output.
      return { ok: false, error: 'unavailable' };
    }
  }

  const tool = {
    name: 'dads_public_tab',
    description:
      'Read or select the current tab of the published tab group. Only select takes a value.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['id', 'action'],
      properties: {
        id: { type: 'string', enum: [id] },
        action: { type: 'string', enum: ['read', 'select'] },
        value: { type: 'string', enum: [...allowed] },
      },
      oneOf: [
        { properties: { action: { const: 'read' } }, not: { required: ['value'] } },
        { properties: { action: { const: 'select' } }, required: ['value'] },
      ],
    },
    execute,
  };

  async function register(): Promise<RegistrationStatus> {
    try {
      const context =
        typeof document !== 'undefined' && 'modelContext' in document
          ? document.modelContext
          : undefined;
      if (
        !context ||
        typeof context !== 'object' ||
        !('registerTool' in context) ||
        typeof context.registerTool !== 'function'
      ) {
        return 'unsupported';
      }
      await context.registerTool(tool, { signal: lifetime.signal });
      return 'registered';
    } catch {
      return 'unavailable';
    }
  }

  function registerWebMCP(): Promise<RegistrationStatus> {
    if (lifetime.signal.aborted) return Promise.resolve('unavailable');
    return (registration ??= register().then((status) => {
      if (status !== 'registered') registration = undefined;
      return lifetime.signal.aborted ? 'unavailable' : status;
    }));
  }

  return { tool, registerWebMCP, dispose: () => lifetime.abort() };
}
