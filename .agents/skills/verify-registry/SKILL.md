---
name: verify-registry
description: Check a DADS component, token or registry-packaging change beyond the automated suite - DADS spec alignment, manual accessibility, and a clean install into outside React and Vue apps. Use before finishing a component, token or packaging change, or when auditing DADS compliance.
---

# Verify DADS Registry

First run what `.github/workflows/ci.yml` runs, then `nr test:e2e`. The steps below cover what those checks cannot.

## DADS and accessibility, by hand

For a change to component behaviour, markup, styling or tokens:

1. Compare against the item's `behavior` and `verify` entries in `packages/core/catalog.json`, the pinned upstream reference in `packages/core/sources.json`, and the DADS guide (`https://design.digital.go.jp/dads/components/`).
2. Keyboard: Tab order is logical and hidden content is out of it; Enter, Space, arrows and Escape follow the DADS pattern (native controls keep browser defaults); focus enters overlays predictably and returns to the trigger.
3. Semantics: native landmarks and controls rather than clickable `div`s; hints and errors linked with `aria-describedby` / `aria-invalid`.
4. State is not conveyed by colour alone; contrast and hit areas hold in every state, in forced-colours mode, and after token overrides; Japanese labels wrap at 320px without clipping.

## Clean install outside the workspace

After changing `scripts/registry*.ts`, shared code, tokens or dependencies (workspace imports can pass while the packaged items break):

1. `bun run --cwd packages/cli build` and `bun scripts/registry.ts <dir>`.
2. In fresh Vite React and Vue apps outside the repository, `dads init --registry <dir>`, then `dads add button`, then `npm run test:dads` passes. Only `cn` is added, no `@ui-sdk/*`.
3. Add an SDK-backed item (`tab`, `combobox`); the app type-checks, builds and works in a browser.
4. Edit an installed `.styles.ts`; the rebuilt app shows the change.
5. `npm run lint:dads` passes on the installed items and fails on an app file using `text-xs`.
6. No `@dads-ui/*` package in the app's `package.json`; the notices from `licenses/` are installed.

Report the commands run with pass/fail, what you skipped and why, and which manual checks still need a person or a screen reader.
