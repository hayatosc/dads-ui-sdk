# AGENTS.md

Unofficial source-owned DADS component registry for React and Vue (Tailwind CSS 4, pnpm workspace, Bun runtime).

## Structure

- `packages/styles` — Tailwind recipes (framework-agnostic) and the theme. Design tokens come from the official `@digital-go-jp/design-tokens`; `nr tokens` regenerates `tailwind.css`, the official `@digital-go-jp/tailwind-theme-plugin` v4 theme and text styles under their official names, bound to the tokens. `dads-cn` must list the text styles and the scales Tailwind does not name, so that merges keep them apart. Components set their type with these text styles, weights and line heights, not with Tailwind's own scales
- `packages/core` — DADS catalog, contracts, and portable logic (framework-agnostic)
- `packages/react` / `packages/vue` — Framework components, one directory per registry item (`src/<item>/` with an `index.ts` and co-located `*.test.ts(x)` contract tests that ship with the item)
- `packages/testing` — Browser test helpers shipped to consumers as the `dads-testing` item
- `packages/oxlint-config` — `@dads-ui/oxlint-config`: the DADS Tailwind class rules for apps, on the upstream `eslint-plugin-better-tailwindcss` only. This repository's `oxlint.config.ts` reuses the rules with its own Vue plugins in `scripts/tailwind`, which stay out of the package
- `packages/cli` — The `dads` CLI (`init`, `add`) and the registry schema shared with `scripts/registry.ts`
- `apps/docs` — Official catalogue, documentation site, and embedded React/Vue previews (TanStack Start, Fumadocs Core/MDX, Cloudflare Workers)

## Commands

- `nr dev` — Start the unified documentation and preview server (`apps/docs`)
- `nr build` — Build the SSG catalogue, embedded previews, and registries (`/r/<framework>/`) for Cloudflare Workers
- `nr fmt` — Format files with oxfmt
- `nr check` — Type-check and lint
- `nr test` — Run unit and component tests
- `nr test:e2e` — Run Playwright E2E tests

## Conventions

- Keep `packages/styles` and `packages/core` free of React and Vue dependencies.
- Never add workspace-only dependencies to installed registry source.
- Import another item only through its index (`../<item>`). Only contract tests may import `@dads-ui/testing`.
- Shared code in `packages/styles`, `packages/core`, and the adapters' `field-parts`, `typed-attrs`, and `details-state` is bundled into each item that uses it (`scripts/registry-bundle.ts`); keep its modules to plain top-level declarations.
- Do not weaken or suppress type/lint checks.
- Write repository documentation and code comments in English.

## Rules

| Rule                                                                                                                                                                                                                | Enforced by                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| A custom `dads-*-before` / `dads-*-after` variant, or an arbitrary `::before` / `::after` selector, shares its class list with `dads-content-empty` or a Tailwind `before:` / `after:` utility on that same element | `tests/unit/pseudo-content.test.ts` |
