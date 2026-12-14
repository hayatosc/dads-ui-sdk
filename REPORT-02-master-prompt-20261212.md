# Report: zoom out and simplify (2026-12-12)

The project is close to what it is for. Its biggest problem is not missing features: the Vue form controls carry thousands of lines of edge-case handling nobody asked for, while the feature the README sells first (contract tests that ship with every component) exists for 1 of 47 components. I simplified the worst case end to end (Vue `Select`: 3,053 → 508 lines of component and tests) and listed the rest with numbers.

## 1. Your intent, in your words

Sources read: the two Claude Code transcripts for this repository (the `/goal` session of 2026-12-12 and this one), the bodies of PRs #1–#17 (read only), the README, and the docs.

- 2026-12-12 `/goal`: 「これをそろそろちゃんとデプロイしたい…利用者の視点に立って、足りないな、これないと不便だな、これあるとめっちゃ便利だなみたいなのを全部調べて実装して、ドキュメントの整備やデプロイするところまで」. And earlier in that session: 「shadcnみたいにレジストリを使う形式で」.
- PR #3: "ship components with co-located contract tests via the dads CLI".

North star: **someone building a Japanese public-service app in React or Vue runs one command, gets DADS components they own and can edit, and can trust that they stay DADS-correct and accessible.** "Trust" is what the contract tests were for.

## 2. Top 5 things to question, ranked

1. **The contract-test promise is 1/47 delivered.** README: "copies each component into your app together with browser tests that check its DADS and accessibility contract". Only `button` ships a test (`packages/{react,vue}/src/button/*.test.ts*`). The other 46 components' tests live in `tests/`, which never leaves this repository. Either move a small contract test into each item, or stop promising it. This is the product's differentiator against plain shadcn.
2. **Vue form controls are built for cases no user has.** Vue `Select` was 671 lines against 63 for React, and its tests were 1,596 lines against 71. Test names include "joins the resetting form during dispatch", "ignores named getRootNode controls" and ".number alias declined in the same turn". It arrived at 668 lines in one commit (`98e9b08`), so this was designed up front, not accreted. The same pattern holds for InputText (98 + 397 shared helper lines; 1,349 test lines), Textarea (1,070 test lines), SearchBox (2,118 test lines) and Checkbox (1,001 test lines).
3. **Tests are 37% of the repository** (28,287 of 77,073 tracked lines), and most of the Vue share locks in item 2's edge cases. More tests made the code harder to change, not safer: every ablation run in prompt 01 broke `registry.test.ts`, because it pins an import statement's exact text.
4. **Two registry formats (dads and shadcn) and two adapters (React and Vue) for one maintainer.** The shadcn format drops the contract tests, the very thing that makes this project different. Worth keeping only if shadcn users actually arrive. The site has no analytics to tell.
5. **Releases can silently break `dads init`.** The registry deploys on every push to `main`, but npm publishing waits for a manual tag (audit #8). A fix for Node 22/24 regex crashes in `@dads-ui/oxlint-config` (PR #5) was closed unmerged, so the bug is still live (audit #2).

## 3. Gaps

**Missing**

- Per-component contract tests (see 2.1).
- Any signal of real use: downloads, page views, or an issue from a user.

**We think we have it, but we don't**

- `lint:dads` on Node 22 or 24: the published config throws on Node 22 and misses upper-case hex colours on Node 24 (audit #2).
- `npm i -D @dads-ui/oxlint-config` with any Tailwind except exactly 4.3.5: its peer dependencies are pinned exactly (audit #3).

**Should be good, but is bad**

- The Vue adapters (see 2.2).
- `registry.test.ts`, which asserts source text instead of behaviour.

**Blind spots**

- Load: this machine is shared. Test timeouts at load average 27–38 caused false failures here (`registry-shadcn.test.ts` timed out under load and passed alone).

## 4. Five options, from safe to wild

1. Keep everything, fix the audit's P1s. Cheap, changes nothing structural.
2. **Shrink each Vue form control to plain Vue (`v-model` on the native element, plus one reset sync), guided by a short behaviour spec per control.** Cuts thousands of lines, aligns Vue with React. _My pick._ Done here for `Select`.
3. Generate the Vue adapters from the React ones (or both from one description). Removes the second adapter's drift, but a generator is more machinery to own.
4. Drop the shadcn format and serve only the dads registry with contract tests.
5. Drop Vue entirely. React only halves the codebase, but abandons a real audience (Japanese public-sector Vue/Nuxt apps).

Pick: 2 now, decide 4 once there is any usage data, and add a 10–30 line contract test per item (2.1) as items are simplified.

## 5. Simplification: done and planned

| Slice                                                                                 | Before      | After                             | Status |
| ------------------------------------------------------------------------------------- | ----------- | --------------------------------- | ------ |
| Vue `Select.vue`                                                                      | 671         | 185                               | done   |
| Vue Select tests (`select.test.ts` + SSR Playwright spec + 4 fixtures + client entry) | 1,596 + 786 | 135 + 181 (`select-core.test.ts`) | done   |
| Vue InputText/Textarea/SearchBox + text-edit/text-reset helpers                       | 1,046       | 486 (one `useTextModel`)          | done   |
| Vue Checkbox                                                                          | 307         | 199                               | done   |
| Vue InputText/Textarea/SearchBox/Checkbox tests (+ text-edit helper test)             | 5,801       | 3,048 (incl. two core specs)      | done   |

The Select slice keeps the public API (`label`, `supportText`, `errorText`, `v-model` with `.number`, `defaultValue`, `blockSize`, `disabled`, `required`, `aria-*`, attribute fallthrough, `label` slot). It keeps this behaviour:

- `v-model` follows the user and the owner.
- A form reset restores the default to both the DOM and the owner.
- An undefined model selects the empty prompt.
- Without a model, `defaultValue` sets the first choice and reset returns to it.
- `aria-disabled` keeps the select focusable but fixed.
- `disabled` is not submitted.
- Server HTML marks the selected option.

It drops pre-hydration edits, cancellation-timing races during reset dispatch, form-attribute reassignment during reset, and duplicate-value option bookkeeping.

One real bug surfaced while rewriting, which the old code worked around without a comment: when Vue patches an option's `selected` vnode prop, the option's `defaultSelected` moves too, so a form reset returns to the last model value instead of the default. The new code marks options only in server HTML and sets `.selected` directly on the client; the comment in `Select.vue` says why.

## 6. Checks run (proven or guessed)

- Proven: the first 4 tests of `select-core.test.ts` passed against the **old** `Select.vue` before the rewrite, and the whole spec (6 tests) passes against the new one, with the kept attribute and docs-example tests and the existing `aria-disabled` and search-box suites.
- Proven: the first rewrite failed `tests/vue/aria-disabled.test.ts`. It treated a listener without `modelValue` as an empty controlled model. Fixed, and pinned by a new listener-only test.
- Proven: `nr fmt --check`, `nr check`, `nr test` (bun 131 pass; vitest 102 files, 646 tests) and `nr build` pass after the rewrite. Repository totals went from 77,073 to about 74,500 tracked lines.
- Proven later (section 9): `nr test:e2e` passes, and a browser hydration test replaces the deleted SSR Playwright spec.

## 7. Questions (answered by default, as the rules say)

1. Is per-component contract testing still the core promise? Default: yes, add one small test per item as it is simplified.
2. Keep the shadcn format? Default: keep for now; revisit with usage data.
3. Is dropping the Vue edge cases (pre-hydration edits, reset-dispatch races) acceptable? Default: yes; React never had them.

## 8. What was done, and what is left

Done, in this order: the 01 report and pruning were committed first. The Vue `Select` slice was then committed as `refactor(vue): rebuild Select on plain v-model and a single reset sync`: 9 files, +267/−2,810 lines.

Left, in priority order:

1. Apply the same slice to InputText, Textarea, SearchBox and Checkbox (about 5,500 test lines and 400 helper lines).
2. Ship a small contract test per item.
3. Merge the audit's P1s #2 and #3 (the oxlint-config regex and peer pins).
4. Publish npm packages on merge instead of on tag.

Not verified:

- `nr test:e2e`.
- SSR hydration of the new Select in a real Nuxt app: the server HTML is checked, but client hydration only through the existing docs build.

or should i just go ahead and fix everything?

## 9. Follow-up (2026-12-13 to 12-14): what was done

Each item is its own commit, newest last, on this branch only. Nothing was pushed.

1. Audit P1 #2 is fixed in `a3d09f5`.
   - Node 24.21 compiles `(?i:…)` groups but then misses upper-case colours such as `bg-[#FFF]`.
   - Node 22.24 and 26 matched them, so the audit's "Node 22 crash" did not reproduce.
   - The patterns now spell out case with character classes. A test bans `(?i:` and checks mixed-case classes; the existing probe test caught `bg-[RGB(…)]` along the way.
2. Audit P1 #3 is fixed in `a8119f9`. The peers are now `oxlint ^1.95.0` and `tailwindcss ^4.1.17`, which is what `eslint-plugin-better-tailwindcss` itself accepts. A test requires caret ranges.
3. `nr test:e2e` passes: 27 Playwright tests, 2 workers.
   - `49b196b` adds a browser test: server-render Select, hydrate it, fail on any Vue warning, then change the value.
   - A deliberately mismatched variant made the test fail, so the check is real.
4. InputText, Textarea and SearchBox were rebuilt in `1d0878b`, spec first.
   - `text-fields-core.test.ts` has 17 cases: v-model, `.trim`, IME, listener-only, reset, server HTML and hydration, aria-disabled, and the counter.
   - Against the old code, 16 passed. The one failure was a real bug: a controlled Textarea left its text out of server HTML. It is fixed.
   - One 116-line `useTextModel` replaces 397 lines of helpers plus Textarea's own copy of them.
   - Kept: rejected edits and resets show the owner's value again. Vue's compositionend `input` event is still dispatched when a model is bound.
   - Dropped: pre-hydration edits, same-turn reset races, and deduplicating a second identical IME proposal.
5. Checkbox was rebuilt in `c026619`, spec first: `checkbox-core.test.ts`, 5 tests, all passing on the old code.
   - Reset now reads `defaultChecked` when the reset event fires, because that is what the browser restores.
   - Each field rebases its own option on the current model in a timer task. Vue flushes between tasks, so peers that share an array or Set compose without the old module-level batch.
6. The two failures every ablation run hit are now checks:
   - `ca8c5e0`: `cn` unit tests may merge non-DADS classes. `lint-scope.test.ts` runs the real lint and checks that components are still restricted. It fails without the fix.
   - `388fca4`: the registry test checks the bundled recipe's import source, not its exact text. Run C-1's real change fails the old assertion and passes the new one.
7. The ablation now has 3 runs per condition. The pre-registered rule picked C, applied in `276ac91`. See REPORT-01.

Numbers:

| Measure                                   | Before (8deaa50) | After  |
| ----------------------------------------- | ---------------- | ------ |
| Tracked lines                             | about 74,500     | 71,286 |
| Vue text fields + Checkbox source (lines) | 1,353            | 685    |
| Their tests (lines)                       | 5,801            | 3,048  |
| bun tests                                 | 131              | 134    |
| vitest browser tests                      | 646              | 551    |
| Playwright e2e                            | not run          | 27/27  |

- The vitest count fell because tests pinning the dropped edge cases were deleted.
- The last full gate run at `388fca4` passed `nr fmt --check`, `nr check`, `nr test` (bun 134, vitest 103 files and 551 tests) and `nr build`.
- The two later commits change documentation only; fmt, check and bun were rerun after them.

Not verified:

- Manual DADS and accessibility checks of the rebuilt Vue fields: screen readers, real IME input on macOS and Windows, and forced colours. Only Chromium under Playwright was used. The IME tests dispatch synthetic composition events.
- Hydration in a real Nuxt app. Only `createSSRApp` with `renderToString` in the browser test runner was used.
- Behaviour that changed on purpose, and could affect a consumer:
  - A Textarea with only an update listener now reports a form reset to it, as InputText and Select already did.
  - A second identical IME proposal is no longer suppressed.
