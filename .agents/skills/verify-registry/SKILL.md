---
name: verify-registry
description: Verify this DADS catalogue, shadcn installations, browser interactions and opt-in agent tools against actual output. Use after changing components, examples, tokens, registry packaging or tool permissions.
---

# Verify the DADS registry

Run from the repository root. Use `ni --frozen-lockfile`, then `na playwright install chromium` once for the locked Playwright version. If installed Chromium cannot start on Linux, install its required system libraries. An optional `CHROME_PATH` must point to a compatible real browser; a browser without WebMCP cannot satisfy the native integration contract.

```sh
node scripts/verify.mjs doctor
node scripts/verify.mjs start
node scripts/verify.mjs exercise --id button --width 320
node scripts/verify.mjs capture
node scripts/verify.mjs stop
```

`start` builds the actual registry and production catalogue and serves both on loopback port 4328 (`DADS_PREVIEW_PORT` overrides). Do not point it at a public service. `exercise` checks the served registry item, loaded example, horizontal overflow, uncaught browser errors and automated axe findings. `capture` also saves the rendered page. Without filters the driver checks the index, all 49 documented items and the opt-in bridge at 320px and 1280px. Expect 102 inspections, no failures. Stop the owned preview after use; restart to pick up local code changes.

| Boundary | Drive it | Evidence |
|---|---|---|
| Complete contract, no-React consumer, dependency closure | `nr build:registry && nr test:node` | `public/r/` and test output |
| Strict TypeScript and type-aware lint | `nr typecheck && nr lint` | Compiler/lint exit codes; see [local TS skill](../typescript-best-practices/SKILL.md) |
| Isolated props, names, computed styles and local interactions | `nr test:browser` or `nr test:browser textarea` (Vitest Browser Mode) | `.artifacts/components/results.json` and failure screenshots under `.artifacts/components/attachments/` |
| Page navigation, cross-component flows, responsive pages and allowed/denied tools | `nr test:e2e` or `nr test:e2e agent-bridge.spec.ts` (Playwright) | `.artifacts/browser/results.json`, traces/screenshots under `test-results/` on failure |
| Mobile/desktop presentation and automated accessibility | `node scripts/verify.mjs capture` with preview started | `.artifacts/catalogue/all.json`, per-route PNGs |
| Install into a clean app; check the `cn` dependency, caller utilities and local TSX/token edits in both production builds | `node scripts/consumer-proof.mjs` | `.artifacts/consumer/{results.json,install-and-build.log,standard.png,local.png}` |
| Compare date picker popup boundaries, partial year/month drafts and input-only layouts | `DADS_HTML_DIR=/path/to/pinned/html node scripts/date-picker-witness.mjs` | `.artifacts/date-picker-witness/{official,adapter}.json` and paired screenshots |
| Compare attachment validation and window drops | `DADS_HTML_DIR=/path/to/pinned/html node scripts/file-upload-witness.mjs` | `.artifacts/file-upload-witness/{official,adapter}.json` and paired screenshots |
| Compare fractional progress, stroke and announcements | `DADS_HTML_DIR=/path/to/pinned/html node scripts/progress-witness.mjs` | `.artifacts/progress-witness/report.json` |
| Compare with the official snippets, including three tab modes | `DADS_HTML_DIR=/path/to/pinned/html node scripts/compare-upstream.mjs` | `.artifacts/comparison/results.json` and paired screenshots; [details](../../../docs/reference-comparisons.md) |

After **unfiltered** `nr test:browser`, `nr test:e2e` and a full catalogue capture, run `node scripts/verification-matrix.mjs`. The [per-component matrix](../../../docs/verification-matrix.md) lists the contract, links each passing scenario to its assertions and includes the expected and observed native form readings from the report. Filtered runs overwrite their runner's JSON report; rerun the full suite before generating release evidence.

When a check fails, inspect the route and the user's path before changing an assertion: visit `/?component=<id>`, compare `core/catalog.json` and the pinned official source, and reproduce in the browser. A missing example, missing dependency, DOM error, name mismatch or absent native WebMCP is not a pass. Keep logs local and use non-sensitive fixture data. For local branding, repeat keyboard/focus, contrast, accessible-name and narrow layout checks on the actual edited application. An automated scan of initial states is not a screen-reader audit or a WCAG certification.
