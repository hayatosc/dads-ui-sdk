import type { OxlintConfig } from 'oxlint';

export interface Restriction {
  pattern: string;
  message?: string;
}

/** Guardrails every DADS component source keeps: tokens only, logical directions, no raw px. */
export const restrictions: Restriction[];
/** `restrictions` plus the DADS Foundations rules for application code. */
export const foundationsRestrictions: Restriction[];

/** Enables a better-tailwindcss rule, with its options, under each plugin that checks classes. */
export function tailwindRule(
  name: string,
  options: { entryPoint: string } & Record<string, unknown>,
): NonNullable<OxlintConfig['rules']>;

export interface DadsLintOptions {
  /** Stylesheet that imports Tailwind CSS and the DADS theme, relative to the lint root. */
  entryPoint: string;
  /** Directory of the installed DADS components, which keep only `restrictions` (default: `src/components/dads`). */
  components?: string;
  /** Class restrictions to enforce (default: `foundationsRestrictions`). */
  restrict?: Restriction[];
}

/** Tailwind class rules for DADS: unknown, conflicting and off-token classes are errors. */
export default function dads(options: DadsLintOptions): OxlintConfig;
