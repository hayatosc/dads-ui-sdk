---
name: verify-registry
description: Validate Digital Agency Design System (DADS) compliance, accessibility, design tokens, and React/Vue registry packaging in this repository. Use whenever verifying or auditing DADS components, tokens, Tailwind recipes, catalogue pages, accessibility (WCAG, keyboard, screen reader, forced colors, responsive reflow), or `dads` CLI registry installs — including before completing component changes or diagnosing DADS validation failures.
---

# Verify DADS Registry

Validate that components, tokens, catalogues, and installable registry outputs conform to the Digital Agency Design System (DADS) contracts and work cleanly in consumer React and Vue applications.

## Scope by Change Type

Run only the layers needed for the change, or all layers for a full audit:

| Change                                    | Required validation layers                                       |
| ----------------------------------------- | ---------------------------------------------------------------- |
| Tokens (`@digital-go-jp/design-tokens`)   | Regenerate (`nr tokens`), then Layers 1–5                        |
| Styles, components, models, or examples   | Layers 1–4                                                       |
| Registry packaging, exports, or shared UI | Layers 1–5 (including clean external installs for React and Vue) |
| Full DADS compliance audit                | All layers (1–5)                                                 |

## Prerequisites

Ensure workspace dependencies and Playwright Chromium are installed:

```sh
ni --frozen-lockfile
na exec playwright install chromium
```

Set `CHROME_PATH` instead of downloading Chromium if a compatible browser executable is already available. If the `@digital-go-jp/design-tokens` version changed, run `nr tokens` first so `packages/styles/tailwind.css` stays in sync.

---

## Layer 1: Static Analysis, Formatting, and Design-System Guardrails

Run formatting and static checks:

```sh
nr fmt --check
nr check
```

What `nr check` validates:

- **Strict TypeScript (`tsrs`)**: workspace-wide type safety.
- **Vue SFC templates (`vue-tsc`)**: strict template type checking in `packages/vue`.
- **Type-aware lint & Tailwind rules (`oxlint-vize`, rules from `@dads-ui/oxlint-config` plus the Vue plugins in `scripts/tailwind`)**: catches literal colors outside DADS tokens, unregistered/invalid Tailwind classes, disallowed class-merging imports, and Vue class binding issues.

Fix root causes directly. Do not weaken rules or silence checks with suppression comments (`@ts-expect-error`, `@vue-ignore`, etc.).

---

## Layer 2: Unit and Mounted Component Tests

Run the unit and browser-mounted component suite:

```sh
nr test
```

To isolate a single mounted Vitest spec during iteration:

```sh
na exec vitest run <pattern>
```

What this layer validates:

- **DADS catalogue & contract coverage (`tests/unit/registry.test.ts`)**:
  - Every non-deprecated entry in [catalog.json](../../../packages/core/catalog.json) has matching [sources.json](../../../packages/core/sources.json) metadata, React and Vue exports, catalogue examples, and component/browser test coverage.
  - Framework-agnostic layers (`packages/styles`, `packages/core`) remain free of React and Vue dependencies.
- **Token and stylesheet integrity**:
  - The installed theme carries every official DADS token with its live CSS custom property alias references, and `packages/styles/tailwind.css` matches its generator.
  - Installed DADS utilities and custom variants coexist with consumer Tailwind definitions without colliding or resetting consumer namespaces.
- **Registry graph & packaging invariants**:
  - Both React and Vue registries form complete, acyclic dependency graphs with matching pinned third-party dependencies, every declaration of the editable recipes/models in both adapters, shared code bundled into each item rather than installed as a shared item, installed items that type-check on their own (`tests/unit/registry-typecheck.test.ts`), verbatim license notices from `licenses/`, and zero workspace-only dependency leaks.
- **Component logic & real-browser rendering**:
  - Portable interaction models (`tests/unit/*.model.test.ts`) and mounted React (`tests/components/`) and Vue (`tests/vue/`) specs run in headless Chromium via Vitest Browser Mode.

---

## Layer 3: Browser E2E, WCAG, and Responsive Checks

Run the Playwright suite:

```sh
nr test:e2e
```

To run a single spec:

```sh
nr test:e2e <spec-file>
```

Playwright builds the production bundle into `.artifacts/browser-site` and serves it automatically — no separate dev server is needed. Failed runs retain traces and screenshots under `test-results/`.

What this layer validates:

- **Automated WCAG scanning (`tests/browser/catalogue.spec.ts`)**: runs `axe-core` with tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, and `best-practice` across the React catalogue, Vue catalogue, and every supported component route.
- **Responsive reflow & overflow**: verifies `documentElement.scrollWidth <= viewportWidth` at both `320px` (WCAG reflow minimum) and `1280px`, under `prefers-reduced-motion: reduce`, with zero uncaught `pageerror`s.
- **DADS visual & typography baseline**: verifies DADS font family (`Noto Sans JP`), focus ring styling, disabled-field color rules, and vertical writing-mode block spacing.
- **Interactive flows (`tests/browser/*.spec.ts`)**: exercises real keyboard navigation, focus movement, form submission, SSR hydration, and opt-in agent-bridge flows.
- **Production registry endpoints**: validates `/r/react/registry.json` and `/r/vue/registry.json` with the parsers in `packages/cli/src/schema.ts`, verifies every listed item resolves, and confirms deprecated DADS items (`bottom-navigation`, `scroll-top-button`) return `404`.

---

## Layer 4: DADS Specification Alignment and Manual Accessibility Audit

Automated checks cannot certify full DADS or WCAG conformance on their own. Whenever changing component behavior, markup, styling, or tokens, verify the following manually:

1. **Contract and upstream specimen comparison**:
   - Check the component's `behavior` and every item in its `verify` list in [catalog.json](../../../packages/core/catalog.json).
   - Compare markup, states, and semantics against the pinned Digital Agency React/HTML upstream reference in [sources.json](../../../packages/core/sources.json) and the official DADS guide (`https://design.digital.go.jp/dads/components/`).
2. **Keyboard and focus behavior**:
   - Verify logical `Tab` / `Shift+Tab` order; confirm collapsed or hidden content stays out of the tab sequence.
   - Verify `Enter`, `Space`, arrow keys, and `Escape` match the DADS interaction model (native controls keep browser defaults; composite widgets follow UI SDK / APG patterns).
   - Verify focus enters overlays/dialogs predictably and returns to the triggering control on close, with a clearly visible DADS focus indicator.
3. **Semantics and assistive technology**:
   - Confirm native landmarks, headings, form labels, and controls are used instead of clickable `div`/`span` elements.
   - Confirm hints and validation errors are programmatically associated (`aria-describedby`, `aria-invalid`, live regions where dynamic announcements are required).
4. **Color, contrast, forced colors, and hit areas**:
   - Confirm state and meaning (required, invalid, selected, disabled, severity) are communicated without relying on color alone.
   - Re-check contrast ratios and minimum hit target sizes for default, hover, focus, active, and disabled states — especially after token or local brand overrides.
   - Inspect in Forced Colors / High Contrast mode to ensure borders, focus rings, icons, and disabled controls remain distinguishable.
   - Confirm Japanese copy and long labels wrap cleanly at `320px` without clipping or overlap.

---

## Layer 5: Clean External App Installation Verification

Workspace imports can pass even when registry packaging breaks for real consumers. After changing packaging (`scripts/registry.ts`, `scripts/registry-bundle.ts`), shared files, tokens, or dependencies, verify the `dads` CLI in fresh React and Vue Vite apps **outside** this workspace:

1. Build the CLI (`bun run --cwd packages/cli build`) and write the registry to a local directory (`bun scripts/registry.ts <dir>`).
2. Follow the install setup in [README.md](../../../README.md#install) inside temporary consumer apps outside the workspace, passing that directory to `init --registry`.
3. **Minimal dependency check**: add `button` in both apps first and run `test:dads`; its contract tests must pass. Confirm `cn` is installed and no `@ui-sdk/*` packages are added unnecessarily.
4. **SDK-backed component check**: add a component that uses UI SDK bindings (for example `tab` or `combobox`), run the consumer app's typecheck and build, and exercise the component in a real browser.
5. **Source-owned editability check**: modify an installed `.styles.ts` recipe inside the consumer app, rebuild, and confirm the rendered output updates without editing this repository.
6. **Lint check**: run `lint:dads` in both apps; it must pass on the installed components and fail on an app file that uses `text-xs`. `@dads-ui/oxlint-config` is not published yet, so install its packed tarball (`pnpm --dir packages/oxlint-config pack`) into the apps before `init`.
7. **Leak and attribution check**: inspect installed files and `package.json` to confirm no private workspace dependency (`@dads-ui/*`) leaked and that all required license notices from `licenses/` were installed.

---

## Reporting Results

When completing a verification pass, report:

- Commands run and their pass/fail status (with failing spec/rule details if any).
- Any skipped layers and why they were not required for the change.
- Manual DADS/accessibility items checked and any follow-up gaps that still require human or screen-reader testing.
