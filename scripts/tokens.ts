import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const official = readFileSync(
  require.resolve('@digital-go-jp/design-tokens/dist/tokens.css'),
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

const pluginCss = readFileSync(require.resolve('@digital-go-jp/tailwind-theme-plugin/v4'), 'utf8');
const themeBlock = /@theme \{([^{}]*)\}/.exec(pluginCss)?.[1];
if (themeBlock === undefined) throw Error('Unexpected @digital-go-jp/tailwind-theme-plugin theme');

/** The official Tailwind theme variables of `@digital-go-jp/tailwind-theme-plugin/v4`. */
export const pluginTheme: Record<string, string> = Object.fromEntries(
  [...themeBlock.matchAll(/^ {2}--([\w-]+): ([^;]+);$/gm)].map(([, name, value]) => [name, value]),
);

/** The official text styles of `@digital-go-jp/tailwind-theme-plugin/v4`: name → declarations. */
export const pluginTextStyles: Record<string, Record<string, string>> = Object.fromEntries(
  [...pluginCss.matchAll(/@utility ([\w-]+) \{([^{}]*)\}/g)].map(([, name, body]) => [
    name,
    Object.fromEntries([...body!.matchAll(/([\w-]+): ([^;]+);/g)].map(([, p, v]) => [p, v])),
  ]),
);

/** A token's value with `var()` references to other tokens resolved. */
const resolved = (value: string): string =>
  value.replaceAll(/var\(--([\w-]+)\)/g, (reference, name: string) =>
    designTokens[name] === undefined ? reference : resolved(designTokens[name]),
  );
const normalize = (value: string) => resolved(value).toLowerCase().replaceAll(/,\s*/g, ',').trim();

// The design token each official theme variable carries, by the plugin's naming.
const tokenNames: [theme: RegExp, token: string][] = [
  [/^color-(white|black)$/, 'color-neutral-$1'],
  [/^color-((?:solid|opacity)-gray-\d+)$/, 'color-neutral-$1'],
  [/^color-((?:success|error|warning-yellow|warning-orange)-\d)$/, 'color-semantic-$1'],
  [/^color-(key-\d+)$/, 'color-$1'],
  [/^color-([a-z-]+-\d+)$/, 'color-primitive-$1'],
  [/^font-(sans|mono)$/, 'font-family-$1'],
  [/^font-weight-(\d+)$/, 'font-weight-$1'],
  [/^leading-(\d+)$/, 'line-height-$1'],
  [/^radius-(\d+|full)$/, 'border-radius-$1'],
  [/^shadow-(\d+)$/, 'elevation-$1'],
];

// The plugin's focus colors have no design token of their own.
const untokenized = /^color-focus-/;

function tokenFor(name: string, value: string) {
  if (untokenized.test(name)) return undefined;
  for (const [pattern, replacement] of tokenNames) {
    if (!pattern.test(name)) continue;
    const token = name.replace(pattern, replacement);
    if (designTokens[token] === undefined) return undefined;
    if (normalize(designTokens[token]) !== normalize(value))
      throw Error(`--${name} (${value}) differs from the design token --${token}`);
    return token;
  }
  throw Error(`No design token naming rule for the official theme variable --${name}`);
}

/** The official theme, bound to the design tokens so that editing tokens.css restyles it. */
export const theme: Record<string, string> = Object.fromEntries(
  Object.entries(pluginTheme).map(([name, value]) => {
    const token = tokenFor(name, value);
    return [name, token === undefined ? value : `var(--${token})`];
  }),
);

const tokenByValue = (prefix: string, value: string) => {
  const matches = Object.keys(designTokens).filter(
    (name) => name.startsWith(prefix) && normalize(designTokens[name]!) === normalize(value),
  );
  if (matches.length !== 1) throw Error(`No single --${prefix}* design token for ${value}`);
  return `var(--${matches[0]})`;
};
const textStyleTokens: Record<string, string> = {
  'font-size': 'font-size-',
  'font-weight': 'font-weight-',
  'line-height': 'line-height-',
};

/** The official text styles, with their sizes, weights and line heights bound to the tokens. */
export const textStyles: Record<string, Record<string, string>> = Object.fromEntries(
  Object.entries(pluginTextStyles).map(([name, declarations]) => [
    name,
    Object.fromEntries(
      Object.entries(declarations).map(([property, value]) => {
        const prefix = textStyleTokens[property];
        return [property, prefix === undefined ? value : tokenByValue(prefix, value)];
      }),
    ),
  ]),
);

function cssBlock(selector: string, variables: Record<string, string>) {
  const declarations = Object.entries(variables).map(([name, value]) => `  --${name}: ${value};`);
  return `${selector} {\n${declarations.join('\n')}\n}\n`;
}

export const tokensCss = cssBlock(':root', designTokens);
const selfNamed = (name: string) => theme[name] === `var(--${name})`;
export const tailwindCss = [
  cssBlock(
    '@theme inline',
    Object.fromEntries(Object.entries(theme).filter(([name]) => !selfNamed(name))),
  ),
  // Variables named like their token must not be emitted, or :root would define them as cycles.
  cssBlock(
    '@theme inline reference',
    Object.fromEntries(Object.entries(theme).filter(([name]) => selfNamed(name))),
  ),
  ...Object.entries(textStyles).map(
    ([name, declarations]) =>
      `@utility ${name} {\n${Object.entries(declarations)
        .map(([property, value]) => `  ${property}: ${value};`)
        .join('\n')}\n}\n`,
  ),
].join('\n');

if (import.meta.main)
  writeFileSync(new URL('../packages/styles/tailwind.css', import.meta.url), tailwindCss);
