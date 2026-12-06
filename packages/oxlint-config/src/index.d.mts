import type { OxlintConfig } from 'oxlint';

export interface Restriction {
  pattern: string;
  message?: string;
}

/** Guardrails every DADS component source keeps: tokens only, logical directions, no raw px. */
export const restrictions: Restriction[];
/** `restrictions` plus the DADS Foundations rules for application code. */
export const foundationsRestrictions: Restriction[];

export type TailwindRuleSetting = ['error', Record<string, unknown>];

export type TailwindRuleName =
  | 'no-unknown-classes'
  | 'no-duplicate-classes'
  | 'no-conflicting-classes'
  | 'no-deprecated-classes'
  | 'no-unnecessary-whitespace'
  | 'enforce-shorthand-classes'
  | 'enforce-canonical-classes'
  | 'enforce-consistent-class-order'
  | 'no-restricted-classes';

/** better-tailwindcss rule settings, by rule name, for the DADS theme at `entryPoint`. */
export function tailwindRules(options: {
  /** Stylesheet that imports Tailwind CSS and the DADS theme, relative to the lint root. */
  entryPoint: string;
  /** Class restrictions to enforce (default: `foundationsRestrictions`). */
  restrict?: Restriction[];
}): Record<TailwindRuleName, TailwindRuleSetting>;

export interface DadsLintOptions {
  /** Stylesheet that imports Tailwind CSS and the DADS theme, relative to the lint root. */
  entryPoint: string;
  /** Directory of the installed DADS components, which keep only `restrictions` (default: `src/components/dads`). */
  components?: string;
}

/**
 * eslint-plugin-better-tailwindcss with the DADS rules: unknown, conflicting and off-token classes
 * are errors, and application code also follows the DADS Foundations.
 */
export default function dads(options: DadsLintOptions): OxlintConfig;
