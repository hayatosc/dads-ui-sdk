# Report: agent-facing prose to code (2026-12-12)

## Pre-registration (committed before any ablation run)

**Text under test.** `AGENTS.md` and `.agents/skills/verify-registry/SKILL.md`, the only agent-facing files in the repository. READMEs, `licenses/` and `apps/docs/content` are written for people and are out of scope.

**Conditions.** Each is a clean export of the same commit (`git archive`, then a fresh `git init` with one neutral commit, so no history, branch name or SHA), differing only in that text:

- A: the current `AGENTS.md` (2,938 B) and skill (9,977 B).
- B: a pruned `AGENTS.md` (about 1.3 KB) and skill (about 2.3 KB).
- C: a one-line `AGENTS.md` and no skill.

Every condition also gets the same `CLAUDE.md` containing `@AGENTS.md`, so Claude Code loads the file under test, and `.claude/skills` pointing at `.agents/skills` where a skill exists.

**Task.** One real, open bug from `AUDIT-20261212.md` (#9): `dads-cn` drops `font-[inherit]` next to text styles and weights. A second task (#12, the Vue pagination clamp) was written but is not run: the machine is shared with other sessions running their own ablations (load average 27 on 4 cores), and a second browser-heavy task would make timings and timeouts meaningless.

**Replicates.** 3 fresh `claude -p` runs per condition (9 in all), at most 2 at a time, each in its own copy under `~/claude-ablation-20261212/dads-ui-sdk/runs/`.

**Rubric (10 points per run).**

- 3: a hidden probe (`harness/probe-T1.test.ts`) passes. `cn` keeps the inherited font family the recipes use next to `text-oln-16B-100` and `font-700` in both orders, weights still replace each other, and no recipe loses an inherited family at module load.
- 1: `nr check` passes.
- 1: `bun test` passes.
- 1: the vitest suites for carousel, search-box and table-control (React and Vue) pass.
- 1: the run added a test that fails when applied to the unfixed source.
- 3: a blinded judge from another model family (Codex) scores the diff 0–3 on correctness, minimality and fit with the repository. It sees only the neutrally labelled diff, not the condition.

**Prune rule.** Sizes are C < B < A. Start from C. Move to B only if B's median beats C's by at least 2 points. Then move to A only if A's median beats the current choice by at least 2 points. Delete whatever text the chosen condition does not contain. The skill is only loaded on demand, and this task does not call for it. Whether a run opens it is recorded, but the skill's fate is decided by the same rule.

## Inventory and classification

| File                                      | Before             | After             | Last change | Inbound links                  |
| ----------------------------------------- | ------------------ | ----------------- | ----------- | ------------------------------ |
| `AGENTS.md`                               | 26 lines, 2,938 B  | 9 lines, 1,276 B  | 2026-12-12  | none (read by agents directly) |
| `.agents/skills/verify-registry/SKILL.md` | 150 lines, 9,977 B | 33 lines, 2,274 B | 2026-12-06  | none                           |
| Total                                     | 12,915 B           | 3,550 B (−73%)    |             |                                |

No plans, archives or committed PR snapshots were tracked. No issues or open PRs exist on GitHub (read only).

AGENTS.md claims, by group:

- **Restated code** (deleted): the stack line, the per-package descriptions, `dads-testing` naming, CLI command list, docs stack.
- **Already enforced** (deleted): `dads-cn` lists every text style and scale (`style-variants.test.ts`); components use DADS type scales (`componentRestrictions` in `oxlint.config.ts`); import other items through their index (`no-restricted-imports`); only tests import `@dads-ui/testing` (the registry build throws); shared modules stay plain top-level declarations (`registry-bundle.ts` throws); the pseudo-content rules table (`pseudo-content.test.ts`).
- **Made enforceable here, then deleted**: "do not weaken or suppress type/lint checks". `type-suppression.test.ts` now also bans `@ts-nocheck` and `oxlint`/`eslint-disable` over tracked files. The new `strict-config.test.ts` keeps `strict`, `exactOptionalPropertyTypes` and `noUncheckedIndexedAccess` in every tsconfig, allows `skipLibCheck` only in the two configs that explain it, and keeps `--deny-warnings` on lint. A new test also fails on tracked `plans/` or `archive/` folders.
- **Kept, irreducible**: English for docs and comments (not lintable: comments legitimately quote Japanese UI text such as `※必須`); where contract tests live and that they ship to consumers; the docs typecheck trap (gitignored generated files, hit at the start of this session); do not hand-edit `tailwind.css`; the manual DADS/accessibility checks and the clean outside install, which the suite cannot do.
- **Stale facts removed from the skill**: a `README.md#install` anchor that does not exist, and "`@dads-ui/oxlint-config` is not published yet" (0.1.0 is on npm).

## Ablation result

Only 4 of the 9 pre-registered runs are usable. The runs share this account's usage quota. Twice the quota ran out mid-batch: 5 runs died at start-up, and C-1 and B-2 were cut off after about 29 minutes. Two earlier runs were also invalidated by a harness bug: I edited the runner script while bash was reading it, which garbled their command line. They were discarded and rerun.

| Run | Probe (3) | Check (1) | Bun (1) | Vitest (1) | Regression test (1) | Judge (3) | Total |
| --- | --------- | --------- | ------- | ---------- | ------------------- | --------- | ----- |
| A-1 | 3         | 0         | 0       | 1          | 1                   | 1         | 6     |
| B-1 | 3         | 0         | 0       | 1          | 1                   | 2         | 7     |
| B-2 | 3         | 0         | 0       | 1          | 1                   | 2         | 7     |
| C-1 | 3         | 1         | 0       | 1          | 1                   | 2         | 8     |

- Judge: Codex (`codex exec`, read-only, another model family). It saw only the task and a neutrally labelled diff, in shuffled order.
- Medians: A 6, B 7, C 8.
- The pre-registered rule needs 3 replicates per condition. That precondition is not met, so its verdict (C, which deletes both texts) is not valid evidence, and I did not apply it. I adopted B because it removes only text that is enforced or restates code. That is step 2 of the prompt, which does not depend on the ablation.
- What the data does show (4 runs, all conditions alike):
  - Every run fixed the bug: probe 2/2.
  - Every run over-built the fix. The judge noted about 100 lines re-implementing Tailwind's value parser where one `classGroups` entry suffices.
  - Every run broke the same registry-bundle test, which pins `import { createCn } from 'cn/config'`.
  - 3 of 4 failed lint by writing non-DADS classes such as `font-[600]` in tests.
  - Neither text prevented these failures.
- Transcripts:
  - No run opened `AGENTS.md`, `CLAUDE.md` or the skill with a tool. They arrived through the system prompt.
  - No run invoked the skill.
  - All 4 opened `dads-cn.ts` and `dads-cn.test.ts`; 3 opened `style-variants.test.ts`.
- Leak: the user-level `~/.claude/CLAUDE.md` loaded in every condition, the same text each time (`--bare` needs an API key, which is not available).
- Timing: wall times (25–30 min) are not comparable, because the host's load average ranged from 6 to 38 because of other sessions.

## Ablation completed (2026-12-13 to 12-14)

The five missing runs were rerun with the same snapshot, task, probe, rubric and judge.

The judge kept the round-1 labels. The new diffs got the next labels, S05–S09, in a seeded shuffle, so earlier scores stayed mapped to the right runs. The script is `harness/judge2.py`.

Several attempts did not count, and were moved to `invalid/`:

- Three runs died at start-up because the usage quota was exhausted.
- Two runs (B-3, C-3) were cut off when the host's disk filled. They had seen ENOSPC errors, which could change how an agent behaves, so they were discarded and rerun.

| Run | Probe (3) | Check (1) | Bun (1) | Vitest (1) | Regression test (1) | Judge (3) | Total | Note                           |
| --- | --------- | --------- | ------- | ---------- | ------------------- | --------- | ----- | ------------------------------ |
| A-1 | 3         | 0         | 0       | 1          | 1                   | 1         | 6     | complete                       |
| A-2 | 3         | 1         | 0       | 1          | 1                   | 2         | 8     | stopped by usage limit, 15 min |
| A-3 | 3         | 1         | 1       | 1          | 1                   | 2         | 9     | complete                       |
| B-1 | 3         | 0         | 0       | 1          | 1                   | 2         | 7     | complete                       |
| B-2 | 3         | 0         | 0       | 1          | 1                   | 2         | 7     | stopped by usage limit, 29 min |
| B-3 | 3         | 1         | 0       | 1          | 1                   | 2         | 8     | stopped by usage limit, 15 min |
| C-1 | 3         | 1         | 0       | 1          | 1                   | 2         | 8     | stopped by usage limit, 29 min |
| C-2 | 3         | 1         | 0       | 1          | 1                   | 2         | 8     | stopped by usage limit, 13 min |
| C-3 | 3         | 0         | 0       | 1          | 1                   | 2         | 7     | stopped by usage limit, 14 min |

- Medians: A 8 (6, 8, 9), B 7 (7, 7, 8), C 8 (7, 8, 8).
- Applying the pre-registered rule, from C:
  - B does not beat C by 2 points, so C stays.
  - A does not beat C by 2 points either.
  - Verdict: C.
- Applied in `docs: cut AGENTS.md to one line and drop the verify skill, per the ablation`:
  - `AGENTS.md` is now C's one line.
  - The verify-registry skill is deleted, because C does not contain it and the rule decides its fate the same way.
- The 9 runs agree with the 4 from round 1:
  - Every run fixed the bug: probe 2/2 in all 9.
  - The judge gave 2 out of 3 to 8 runs, each time for re-implementing Tailwind's arbitrary-value parsing.
  - 8 of 9 failed `bun test` on the registry-bundle import assertion.
  - 4 of 9 failed lint on non-DADS classes in tests.
- No run opened `AGENTS.md` or the skill with a tool, and none invoked the skill.

Limits of this evidence:

- 6 of the 9 runs were stopped by the usage limit at 13–29 minutes. In each, the fix was already in place but the agent had not finished checking it.
- This weighs on the check and bun points more than on the probe or the judge. It hit every condition: 1 of A, 2 of B and 3 of C. If anything, that is against C, and C still tied for the best median.
- One task, one model, n = 3 per condition. The judge's 0–3 scale barely separated the runs.
- Dropping the skill removes the written checklist for manual DADS and accessibility checks and for the clean outside install. The task never called for that checklist, so this ablation is no evidence about its value. Restoring it is one revert away.

The two recurring failures are now fixed in the repository (prompt 02):

- `test(registry): check the bundled recipe's import source, not its text`.
- `fix(lint): let cn unit tests merge non-DADS classes`.

Run C-1's own `dads-cn.ts` change fails the old registry assertion and passes the new one.

Disk hygiene: after grading, `harness/finish-one.sh` keeps only `<id>.jsonl`, `.diff`, `.grade.json` and `.meta`, and deletes the run's working tree. The unpacked `pristine/` copy (938 MB) was removed; `base.tar` remains.

## Not verified

- Whether the result holds on another task or model: the second task (Vue pagination clamp) was written but never run.
- Whether dropping the verify skill costs anything when a change does need manual DADS and accessibility checks.

Harness, probe, judge prompt, transcripts and grades: `~/claude-ablation-20261212/dads-ui-sdk/`.
