# Four layers, two source-owned adapters

The Bun workspace is a development boundary, not an installation requirement. An app uses `shadcn add @dads/button` (React) or `shadcn-vue add @dads-vue/button` (Vue). It gets a native component and a local `button.styles.ts`, not a dependency on a private `@dads-ui/*` package. React covers all 49 DADS IDs; Vue currently covers Button and Combobox.

| Layer | Source of truth | Responsibility |
|---|---|---|
| Tokens | [`@dads-ui/tokens`](../packages/tokens/tokens.json) | Named values for colors, type, space and radii. Style Dictionary generates [plain CSS](../packages/tokens/variables.css) with live `var()` aliases. No framework, Tailwind or runtime JS needed to read it. |
| Styles | [`@dads-ui/styles`](../packages/styles/src/) | Framework-neutral TypeScript recipes for variants and slots, [Tailwind bindings](../packages/styles/tailwind.css), scoped base styles and keyframes. Depends on tokens and `cn`, not on component logic or rendering. |
| Logic and accessibility | [`@dads-ui/core`](../packages/core/) | [Canonical IDs, behavior and verification criteria](../packages/core/catalog.json), [pinned references](../packages/core/sources.json), and [portable models](../packages/core/src/). Uses `@ui-sdk/core` where needed; does not depend on styles, Vue or React. |
| Framework adapters | [`@dads-ui/react`](../packages/react/src/) and [`@dads-ui/vue`](../packages/vue/src/) | Bind the recipes and models to native markup and each framework's UI SDK binding. Each owns its props/events, refs, component lifetime and DOM synchronization. Neither imports the other. |

## Follow two components

- **Button:** [the recipe](../packages/styles/src/button.styles.ts) maps `variant` and `size` to complete Tailwind utility strings. `cn` merges defaults, selected variants and caller classes, in that order. [React](../packages/react/src/button.tsx) renders `children`, [Vue](../packages/vue/src/button.vue) the default slot. Both default to `type="button"` and leave Enter/Space activation to the native element. There is no button state machine.
- **Combobox:** [the model](../packages/core/src/combobox.model.ts) determines whether a draft may commit, whether a selection is still listed, when dismissal returns focus, and what is announced. The SDK implements list navigation and ARIA relationships. [React](../packages/react/src/combobox.tsx) binds `value`/`onValueChange`; [Vue](../packages/vue/src/combobox.vue) binds `v-model` and offers an `option` slot. Each adapter owns its actual input and trigger refs, not a second list-navigation implementation. Both import [the same slots](../packages/styles/src/combobox.styles.ts).

Use native HTML when it already owns the interaction: an actual disabled input is not editable, tabbable or present in `FormData`; an erroneous input stays editable and its error is described. Use `readOnly` when a text value must remain focusable and be submitted. See the [form and keyboard tests](../tests/browser/input-text.spec.ts). More complex DADS rules can also span components: [date validation/bounds](../packages/core/src/date-picker.model.ts) and [upload validation](../packages/core/src/file-upload.model.ts) are independent of rendering; synchronizing a browser `FileList` is [adapter code](../packages/react/src/file-upload.files.ts). Browser-agent publication remains a separate, opt-in React feature.

## What gets installed

The [registry builder](../registry.ts) follows each adapter's source imports, copies only the necessary recipes/models and rewrites workspace imports to sibling paths. A Combobox receives `combobox.styles.ts` and `combobox.model.ts`; a Button receives neither. Composing another component uses a named `registryDependency`, not a second copy of that component. The two registries use distinct namespaces and entry points (`/r/`, `/r/vue/`). React keeps its existing `dads/` destination and CSS-variable bindings. Vue uses its CLI's configured `aliases.ui` directly and imports one local theme from the application's Tailwind stylesheet. Both carry the original attribution and license texts.

Edit [the token JSON](../packages/tokens/tokens.json) and run `nr tokens` when maintaining the library; do not hand-edit the generated CSS. An application can override the resulting variables on a `:root` or service container without running Style Dictionary. Use utilities such as `size-5 md:size-8` directly in recipes instead of inventing a per-component variable for a fixed size. Preserve visible focus, contrast and hit areas when branding. See the [Digital Agency article](https://digital-agency-news.digital.go.jp/articles/2026-11-26) and [notices](../licenses/NOTICE.md).

## Extending support

1. Pick an existing ID in the [catalogue](../packages/core/catalog.json). Read its verification criteria and [pinned examples](../packages/core/sources.json); when neither snippet exists, as with Combobox, use the component guide itself. Do not create a second ID for the same DADS component.
2. Reuse the style recipe and native/SDK behavior. Move any new shared DADS rule into `core`, without framework types, component refs or lifecycle hooks. Expose framework-native props, events and slots in the new adapter.
3. Add the source and package export, a real example and mounted browser tests for keyboard, focus, accessible names, values and forms. Add the adapter to the builder only if it is new. Run `nr build` to generate both registries and `nr test` to verify the workspace boundaries, installed payloads and mounted examples.
4. Exercise the result in an app outside this workspace with the target CLI. Verify the installed sources are editable, the app builds with no private package or other framework, and browser behavior meets the shared contract. Follow the [React and Vue installation steps](../README.md#2-install-into-your-app).
