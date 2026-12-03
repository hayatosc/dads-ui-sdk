import { readdirSync, readFileSync } from 'node:fs';
import { parseSync, Visitor } from 'oxc-parser';

export function recipeHooks(directory: URL): string[] {
  const hooks = new Set<string>();
  const visitor = new Visitor({
    CallExpression(node) {
      if (node.callee.type !== 'Identifier' || node.callee.name !== 'styleHook') return;
      const [hook] = node.arguments;
      if (
        hook?.type !== 'Literal' ||
        typeof hook.value !== 'string' ||
        !/^dads-[a-z0-9_-]+$/u.test(hook.value)
      ) {
        throw new Error('Expected a literal DADS hook in styleHook()');
      }
      hooks.add(hook.value);
    },
  });
  for (const file of readdirSync(directory)) {
    if (!file.endsWith('.styles.ts')) continue;
    const source = readFileSync(new URL(file, directory), 'utf8');
    const { program, errors } = parseSync(file, source);
    if (errors.length) throw new Error(`Cannot inspect style hooks in ${file}`);
    visitor.visit(program);
  }
  return [...hooks].sort().map((hook) => `^${hook}$`);
}
