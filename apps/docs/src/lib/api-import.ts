/** The import lines for an item as the CLI installs it. */
export function importLine(id: string, exports: readonly { name: string; type: boolean }[]) {
  const from = `'@/components/dads/${id}'`;
  const values = exports.filter((entry) => !entry.type).map((entry) => entry.name);
  const types = exports.filter((entry) => entry.type).map((entry) => entry.name);
  return [
    values.length ? `import { ${values.join(', ')} } from ${from};` : '',
    types.length ? `import type { ${types.join(', ')} } from ${from};` : '',
  ]
    .filter(Boolean)
    .join('\n');
}
