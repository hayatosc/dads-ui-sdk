# AGENTS.md

Unofficial source-owned DADS component registry for React and Vue (Tailwind CSS 4, pnpm workspace, Bun runtime).

## Structure

- `packages/tokens` — DADS design tokens (`tokens.json`; regenerate with `nr tokens`)
- `packages/styles` — Tailwind recipes (framework-agnostic)
- `packages/core` — DADS catalog, contracts, and portable logic (framework-agnostic)
- `packages/react` / `packages/vue` — Framework components
- `apps/docs` — Official catalogue, documentation site, and embedded React/Vue previews (TanStack Start, Fumadocs Core/MDX, Cloudflare Workers)

## Commands

- `nr dev` — Start the unified documentation and preview server (`apps/docs`)
- `nr build` — Build the SSG catalogue, embedded previews, and registries for Cloudflare Workers
- `nr fmt` — Format files with oxfmt
- `nr check` — Type-check and lint
- `nr test` — Run unit and component tests
- `nr test:e2e` — Run Playwright E2E tests

## Conventions

- Keep `packages/tokens`, `packages/styles`, and `packages/core` free of React and Vue dependencies.
- Never add workspace-only dependencies to installed registry source.
- Do not weaken or suppress type/lint checks.
- Write repository documentation and code comments in English.
