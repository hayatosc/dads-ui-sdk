---
name: verify-registry
description: Verify this DADS catalogue, shadcn installations, browser interactions and opt-in agent tools against actual output. Use after changing components, examples, tokens, registry packaging or tool permissions.
---

# Verify the registry

1. Install the pnpm workspace from its lockfile (`ni --frozen-lockfile`) and Chromium (`na exec playwright install chromium`). Run `nr check` for strict TypeScript, Vue templates and type-aware lint.
2. Run `nr test` for the [registry and framework boundaries](../../../tests/unit/), [mounted React components](../../../tests/components/) and [Vue forms](../../../tests/vue/). Use `na exec vitest run textarea` to isolate a mounted test.
3. Run `nr test:e2e`. Playwright starts its own local production build. It exercises real keyboard, focus, form and agent-tool flows; the [catalogue checks](../../../tests/browser/catalogue.spec.ts) cover both framework catalogues, the 47 supported React component routes and the opt-in bridge at 320px and 1280px. Failed tests retain traces and screenshots in `test-results/`.
4. After packaging changes, run `nr dev` and follow the [install instructions](../../../README.md#2-install-into-your-app) in fresh React and Vue apps **outside** the workspace. Add the button first: it should add `cn` but no UI SDK. Add a component with SDK behavior, build, and exercise it in a browser. Change an installed recipe, rebuild and confirm the result changes without editing this repository. Verify no private workspace dependency leaked and the license notices were installed.

When a check fails, compare the [contract](../../../packages/core/catalog.json) and [pinned upstream specimen](../../../packages/core/sources.json) with the actual page. An automated scan is not a screen-reader audit. Recheck contrast, keyboard access and focus after local branding.
