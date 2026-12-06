import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const official = readFileSync(
  createRequire(import.meta.url).resolve('@digital-go-jp/design-tokens/dist/tokens.css'),
  'utf8',
);
const rootBlock = /^\/\*[\s\S]*?\*\/\s*:root \{\n([^{}]*)\}\s*$/.exec(official)?.[1];
if (rootBlock === undefined) throw Error('Unexpected @digital-go-jp/design-tokens stylesheet');

/** The official DADS design tokens: custom property name without `--` → value. */
export const designTokens: Record<string, string> = Object.fromEntries(
  rootBlock
    .split('\n')
    .filter((line) => line.trim())
    .map((line) => {
      const [, name, value] = /^ {2}--([\w-]+): ([^;]+);$/.exec(line) ?? [];
      if (!name || !value) throw Error(`Unexpected DADS token declaration: ${line}`);
      return [name, value];
    }),
);

function cssBlock(selector: string, variables: Record<string, string>) {
  const declarations = Object.entries(variables).map(([name, value]) => `  --${name}: ${value};`);
  return `${selector} {\n${declarations.join('\n')}\n}\n`;
}

export const theme: Record<string, string> = Object.fromEntries(
  Object.keys(designTokens)
    .filter((name) => name.startsWith('color-'))
    .map((name) => [
      name.replace(/^color-(?:primitive-|neutral-(?:solid-)?|semantic-)?/, 'color-dads-'),
      `var(--${name})`,
    ]),
);
theme['font-dads'] = 'var(--font-family-sans)';
// The official scales under DADS-owned names, so components never read an app's own --text-*,
// --leading-*, --radius-* or --shadow-* values.
const scales: [official: string, namespace: string][] = [
  ['font-size-', 'text-dads-'],
  ['line-height-', 'leading-dads-'],
  ['border-radius-', 'radius-dads-'],
  ['elevation-', 'shadow-dads-'],
];
for (const name of Object.keys(designTokens))
  for (const [official, namespace] of scales)
    if (name.startsWith(official)) theme[name.replace(official, namespace)] = `var(--${name})`;

export const tokensCss = cssBlock(':root', designTokens);
export const tailwindCss = cssBlock('@theme inline', theme);

if (import.meta.main)
  writeFileSync(new URL('../packages/styles/tailwind.css', import.meta.url), tailwindCss);
