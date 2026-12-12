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

## Status (interrupted by the usage limit)

- Done: inventory; AGENTS.md "do not weaken or suppress checks" turned into tests (`type-suppression.test.ts`, `strict-config.test.ts`); CI check against tracked plan/archive folders; pruned text B drafted (AGENTS.md 2,938 → 1,276 B, skill 9,977 → 2,274 B, under `~/claude-ablation-20261212/dads-ui-sdk/text/B`); hidden probe validated (reference fix 2/2, unfixed 0/2).
- Ablation: only 2 of 9 runs finished (T1-A-1, T1-B-1). Both were stopped by SIGTERM after 1,825 s for an unknown reason, then I stopped the rest when the usage limit hit. No grading was done, so the prune rule has not been applied and `AGENTS.md` and the skill are unchanged in the repository.
- Found while auditing: the skill's `README.md#install` anchor does not exist, and its claim that `@dads-ui/oxlint-config` is not published is false (0.1.0 is on npm). PR #5, which fixed the `(?i:)` regexes (audit #2), was closed unmerged.
- Left: rerun the 9 runs (with fewer parallel jobs, and find the cause of the SIGTERM), grade them with `harness/grade-one.sh` and the Codex judge, apply the prune rule, then prompt 02.
