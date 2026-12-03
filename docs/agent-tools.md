# An explicit tool for a published part of the UI

The [catalogue example](../app/react/examples/agent-bridge.tsx) binds a **single public tab group** to a [UI SDK tabs controller](https://ui-sdk.dev/docs/components/tabs). The same small tool can run inside the application or be registered with a supported browser's WebMCP API. It reads the controller, not the page text. Nothing is published by importing a component. No model, API key, external connection, SDK-wide snapshot or DOM automation is required.

Add `@dads/agent-bridge` and `@dads/tab` to a React application. The tab item supplies the pinned UI SDK dependencies for the example; the bridge itself is independent of a particular tool-calling library. See the [general UI SDK agent bridge](https://ui-sdk.dev/docs/agents/connect-an-agent) and [browser connection](https://ui-sdk.dev/docs/agents/connect-an-agent/webmcp) for contrast: filtering permitted actions alone does not make a whole-page snapshot private.

## App-integrated AI

Create the bridge **after** the application authorizes access. Bind its callbacks to the same controller that drives the visible tabs. `read` must return a published value or `null` when detached. `select` must refuse disabled/unavailable actions, including an already-selected but disabled value. An already-selected, enabled tab can report success without moving focus. Read dynamic permissions at invocation time, not just when the tool is created. The example demonstrates React cleanup when the controls disappear.

```ts
import { createAgentBridge } from '@/components/ui/dads/agent-bridge';
import type { PublicTabControl } from '@/components/ui/dads/agent-bridge';

type Tab = 'overview' | 'hours';

export function publishGuide(control: Pick<PublicTabControl<Tab>, 'read' | 'select'>) {
  return createAgentBridge<Tab>({
    id: 'public-guide',
    values: ['overview', 'hours'],
    read: () => control.read(),
    select: (value) => control.select(value),
  });
}
```

Hand `bridge.tool.name`, `description`, `inputSchema` and `execute` to your model-independent tool dispatcher **only for the authorized session**. Pass the model's arguments as `unknown` to `execute`, not directly to the controller. A model can propose an action; it does not decide which surface gets published.

| Input to `bridge.tool.execute`                                                  | Result for a mounted, enabled group                                   |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `{ "id": "public-guide", "action": "read" }`                                    | `{ "ok": true, "id": "public-guide", "value": "overview" }` initially |
| `{ "id": "public-guide", "action": "select", "value": "hours" }`                | The visible panel changes; subsequent reads return `hours`.           |
| Another ID, action, value or extra field                                        | `{ "ok": false, "error": "denied" }`, with no mutation.               |
| Valid request after disposal, for a detached group, or selecting a disabled tab | `{ "ok": false, "error": "unavailable" }`.                            |

The tool returns no private input values, arbitrary HTML, component tree, exception text or unrelated SDK snapshots. The demonstration has a private memo so these limits can be exercised. Do not wire `select` to business transactions. For broader capabilities, add a separate narrow schema, explicit permission and appropriate human confirmation at the application boundary.

## Optional browser connection

After a separate opt-in, `await bridge.registerWebMCP()` requests native registration of **that same tool**, `dads_public_tab`, using `document.modelContext.registerTool`. It returns `registered` only after acceptance; `unsupported` when the API is absent; `unavailable` after a refusal or disposal. Registration is not a reason to disable ordinary controls or the in-app tool. Keep one bridge per published tool name at a time. End access by removing it from your app dispatcher and calling `bridge.dispose()`; its abort signal withdraws the browser registration and subsequent retained handles refuse to act.

Try `/?component=agent-bridge`: start the in-app connection, read the current value, select the other tab and inspect its panel. Publish to the browser separately. The [Chromium test](../tests/browser/agent-bridge.spec.ts) calls native discovery and execution, then checks the same state transition, rejects out-of-scope requests and verifies withdrawal. It also starts an actual browser with WebMCP disabled to test the fallback. The browser configuration is a verification environment, not a compatibility promise for every browser or assistant.
