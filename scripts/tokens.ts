import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { parse } from 'postcss';

/** The official DADS design tokens: custom property name without `--` → value. */
export const designTokens: Record<string, string> = {};
parse(
  readFileSync(
    createRequire(import.meta.url).resolve('@digital-go-jp/design-tokens/dist/tokens.css'),
    'utf8',
  ),
).walkDecls((declaration) => {
  if (!declaration.prop.startsWith('--') || declaration.parent?.type !== 'rule')
    throw Error(`Unexpected DADS token declaration: ${declaration.toString()}`);
  if (declaration.parent.selector !== ':root')
    throw Error(`Unexpected DADS token selector: ${declaration.parent.selector}`);
  designTokens[declaration.prop.slice(2)] = declaration.value;
});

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

export const tokensCss = cssBlock(':root', designTokens);
export const tailwindCss = cssBlock('@theme inline', theme);

if (import.meta.main)
  writeFileSync(new URL('../packages/styles/tailwind.css', import.meta.url), tailwindCss);
