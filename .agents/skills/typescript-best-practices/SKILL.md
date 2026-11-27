---
name: typescript-best-practices
description: Implement or review TypeScript in this registry with safe narrowing, precise public API types, and strict compiler and type-aware lint checks. Skip styling-only changes.
---

# TypeScript best practices

1. Identify the public contract, input boundaries and the active `tsconfig.json` before making a change. Prefer inference locally, precise props at the React adapter boundary, and discriminated unions for states that cannot coexist. Brand identifiers only when mixing them is a real domain risk.
2. Narrow external data from `unknown`. Use type guards, exhaustive branches and `satisfies`, not `any`, unchecked assertions, or non-null assertions that conceal missing runtime checks. Document non-obvious invariants rather than restating code.
3. Keep ESM imports type-only where appropriate. Preserve `strict`, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess` and `useUnknownInCatchVariables`. A new adapter must not introduce React types into shared contracts.
4. Run `nr typecheck` and `nr lint` from the root. `tsrs --fast --noEmit` checks the whole program; Oxlint automatically discovers `tsrs-lint` from the same pinned Oxc `tsrs` package for `--type-aware`. A lint-scoped type check is not a replacement for program checking. Use the pinned upstream `tsc --noEmit -p tsconfig.json` to investigate checker differences across beta upgrades. Fix root causes; do not mute diagnostics or weaken the configuration.

Run `node scripts/verify-toolchain.mjs` after a toolchain change to check known-bad and corrected programs and compare the pinned compilers on the same repository. Recorded timings are observations, not performance guarantees.

See [type safety patterns](references/type-safety-patterns.md) for narrowing, public APIs and state modeling. Use the checked-in compiler/linter configurations as the source of truth for this project.
