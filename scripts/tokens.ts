import { writeFileSync } from 'node:fs';
import tokens from '../packages/tokens/tokens.json' with { type: 'json' };

export function tokenVariables(
  definitions: Record<string, { value: string }>,
): Record<string, string> {
  function resolve(name: string, ancestors: string[]): string {
    const token = Object.hasOwn(definitions, name) ? definitions[name] : undefined;
    if (!token || ancestors.includes(name))
      throw Error(`Invalid token reference: ${[...ancestors, name].join(' -> ')}`);
    return token.value.replace(/\{([^{}]+)\}/g, (_match, ref: string) => {
      resolve(ref, [...ancestors, name]);
      return `var(--${ref})`;
    });
  }
  return Object.fromEntries(Object.keys(definitions).map((name) => [name, resolve(name, [])]));
}

function cssBlock(selector: string, variables: Record<string, string>) {
  const declarations = Object.entries(variables).map(([name, value]) => `  --${name}: ${value};`);
  return `${selector} {\n${declarations.join('\n')}\n}\n`;
}

export const theme: Record<string, string> = Object.fromEntries(
  Object.keys(tokens)
    .filter((name) => name.startsWith('color-'))
    .map((name) => [
      name.replace(/^color-(?:primitive-|neutral-(?:solid-)?|semantic-)?/, 'color-dads-'),
      `var(--${name})`,
    ]),
);
theme['font-dads'] = 'var(--font-family-sans)';

export const variablesCss = cssBlock(':root', tokenVariables(tokens));
export const tailwindCss = cssBlock('@theme inline', theme);

if (import.meta.main) {
  writeFileSync(new URL('../packages/tokens/variables.css', import.meta.url), variablesCss);
  writeFileSync(new URL('../packages/styles/tailwind.css', import.meta.url), tailwindCss);
}
