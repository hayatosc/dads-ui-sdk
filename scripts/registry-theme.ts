import { parse, type ChildNode } from 'postcss';

type RegistryCss = { [key: string]: string | RegistryCss };

function registryCss(nodes: readonly ChildNode[]): RegistryCss {
  const entries = new Map<string, string | RegistryCss>();
  for (const node of nodes) {
    if (node.type === 'comment') continue;
    const key =
      node.type === 'decl'
        ? node.prop
        : node.type === 'rule'
          ? node.selector
          : `@${node.name} ${node.params}`.trimEnd();
    if (entries.has(key)) throw new Error(`Duplicate registry CSS key: ${key}`);
    entries.set(
      key,
      node.type === 'decl'
        ? `${node.value}${node.important ? ' !important' : ''}`
        : registryCss(node.nodes ?? []),
    );
  }
  return Object.fromEntries(entries);
}

export function tailwindDirectives(sheet: string): RegistryCss {
  return registryCss(
    parse(sheet).nodes.filter(
      (node) => node.type === 'atrule' && ['custom-variant', 'utility'].includes(node.name),
    ),
  );
}
