# AGENTS.md

Unofficial DADS component registry: the `dads` CLI copies each React or Vue component, its Tailwind recipe and its contract tests into a consumer app, which then owns the source.

- `packages/styles` (recipes, theme) and `packages/core` (models) are framework-free; `packages/react` and `packages/vue` hold one directory per registry item. `scripts/registry.ts` builds the registry and bundles shared code into each item that uses it; `packages/cli` and `packages/oxlint-config` are published to npm.
- `*.test.ts(x)` inside `packages/{react,vue}/src/<item>/` ship to consumers as contract tests, and only they may import `@dads-ui/testing`; tests under `tests/` stay in this repository.
- `nr check` type-checks `apps/docs`, which needs the gitignored `.source/` and `src/routeTree.gen.ts`. Generate them as `.github/workflows/ci.yml` does before running it.
- Do not hand-edit `packages/styles/tailwind.css`; change `@digital-go-jp/design-tokens` and run `nr tokens`.
- Write repository documentation and code comments in English. User-facing strings in components are Japanese, following DADS.
- For component changes, check DADS behaviour and accessibility by hand as `.agents/skills/verify-registry/SKILL.md` describes; the automated checks do not cover it.
