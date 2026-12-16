import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { ESTree } from 'vite';
import { exportName, scriptBlocks, type ScriptBlock } from '../../scripts/registry-bundle.ts';
import type { ComponentApi, FrameworkApi } from './src/lib/api-types.ts';

export type { FrameworkApi };

type Node = ESTree.Node;

interface ParsedFile {
  path: string;
  blocks: ScriptBlock[];
}

const repoRoot = resolve(import.meta.dirname, '../..');
const parsedFiles = new Map<string, ParsedFile>();

/** Returns whether the dev server must also invalidate the API virtual module. */
export function invalidateApiCache(filePath: string): boolean {
  if (!/\/packages\/(react|vue|styles|core)\/src\//.test(filePath)) return false;
  parsedFiles.clear();
  return true;
}

function parseFile(path: string): ParsedFile {
  let parsed = parsedFiles.get(path);
  if (!parsed) {
    parsed = { path, blocks: scriptBlocks(path, readFileSync(path, 'utf8')) };
    parsedFiles.set(path, parsed);
  }
  return parsed;
}

function isNode(value: unknown): value is Node {
  return (
    typeof value === 'object' && value !== null && typeof Reflect.get(value, 'type') === 'string'
  );
}

function walk(node: unknown, visit: (node: Node) => void) {
  if (Array.isArray(node)) {
    for (const child of node) walk(child, visit);
    return;
  }
  if (!isNode(node)) return;
  visit(node);
  for (const [key, value] of Object.entries(node)) {
    if (key !== 'parent' && typeof value === 'object') walk(value, visit);
  }
}

function text(block: ScriptBlock, node: Node) {
  return block.source.slice(node.start, node.end);
}

/** Resolves an import specifier within the repository, or returns undefined for packages. */
function resolveImport(from: string, specifier: string): string | undefined {
  let base: string | undefined;
  if (specifier.startsWith('.')) base = resolve(dirname(from), specifier);
  const styles = /^@dads-ui\/styles\/(.+)$/.exec(specifier);
  if (styles) base = resolve(repoRoot, 'packages/styles/src', `${styles[1]}.styles`);
  const core = /^@dads-ui\/core\/(.+)$/.exec(specifier);
  if (core?.[1]) base = resolve(repoRoot, 'packages/core/src', core[1]);
  if (!base) return undefined;
  for (const candidate of [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`]) {
    if (existsSync(candidate) && /\.(ts|tsx|vue)$/.test(candidate)) return candidate;
  }
  return undefined;
}

function unwrapExport(statement: Node): Node {
  return statement.type === 'ExportNamedDeclaration' && statement.declaration
    ? statement.declaration
    : statement;
}

function findTypeDeclaration(file: ParsedFile, name: string) {
  for (const block of file.blocks) {
    for (const statement of block.program.body) {
      const declaration = unwrapExport(statement);
      if (
        (declaration.type === 'TSTypeAliasDeclaration' ||
          declaration.type === 'TSInterfaceDeclaration') &&
        declaration.id.name === name
      )
        return { block, statement, declaration };
    }
  }
  return undefined;
}

function findImport(
  file: ParsedFile,
  name: string,
): { path: string; imported: string } | undefined {
  for (const block of file.blocks) {
    for (const statement of block.program.body) {
      if (statement.type !== 'ImportDeclaration') continue;
      for (const specifier of statement.specifiers) {
        if (specifier.local.name !== name) continue;
        const path = resolveImport(file.path, statement.source.value);
        if (!path) return undefined;
        const imported =
          specifier.type === 'ImportSpecifier' ? exportName(specifier.imported) : 'default';
        return { path, imported };
      }
    }
  }
  return undefined;
}

/** Where a module re-exports `name` from, through `export { name } from` or `export * from`. */
function findReexport(
  file: ParsedFile,
  name: string,
): { path: string; imported: string } | undefined {
  for (const block of file.blocks) {
    for (const statement of block.program.body) {
      if (statement.type === 'ExportNamedDeclaration') {
        for (const specifier of statement.specifiers) {
          if (exportName(specifier.exported) !== name) continue;
          const imported = exportName(specifier.local);
          if (!statement.source) return findImport(file, imported);
          const path = resolveImport(file.path, statement.source.value);
          return path ? { path, imported } : undefined;
        }
      }
      if (statement.type === 'ExportAllDeclaration' && !statement.exported) {
        const path = resolveImport(file.path, statement.source.value);
        if (!path) continue;
        const target = parseFile(path);
        if (findTypeDeclaration(target, name) || findFunction(target, name))
          return { path, imported: name };
      }
    }
  }
  return undefined;
}

function findObject(
  file: ParsedFile,
  name: string,
): { block: ScriptBlock; object: ESTree.ObjectExpression } | undefined {
  const imported = findImport(file, name);
  if (imported) return findObject(parseFile(imported.path), imported.imported);
  for (const block of file.blocks) {
    for (const statement of block.program.body) {
      const declaration = unwrapExport(statement);
      if (declaration.type !== 'VariableDeclaration') continue;
      for (const declarator of declaration.declarations) {
        if (declarator.id.type !== 'Identifier' || declarator.id.name !== name) continue;
        let init = declarator.init;
        while (init && (init.type === 'TSAsExpression' || init.type === 'TSSatisfiesExpression'))
          init = init.expression;
        return init?.type === 'ObjectExpression' ? { block, object: init } : undefined;
      }
    }
  }
  return undefined;
}

/** Top-level `const name = { ... }` keys, to spell out `keyof typeof name`. */
function objectKeys(file: ParsedFile, name: string) {
  return findObject(file, name)?.object.properties.flatMap((property) => {
    if (property.type !== 'Property') return [];
    if (property.key.type === 'Identifier') return [`'${property.key.name}'`];
    if (property.key.type === 'Literal')
      return [
        typeof property.key.value === 'number'
          ? String(property.key.value)
          : `'${String(property.key.value)}'`,
      ];
    return [];
  });
}

function objectDefaults(block: ScriptBlock, object: ESTree.ObjectExpression) {
  return object.properties.flatMap((property) =>
    property.type === 'Property' && !property.computed && property.key.type === 'Identifier'
      ? [{ name: property.key.name, value: text(block, property.value) }]
      : [],
  );
}

class DeclarationCollector {
  readonly texts: string[] = [];
  private readonly seen = new Set<string>();

  /** Adds the declaration `name` visible in `file`, and the local types it references. */
  addType(file: ParsedFile, name: string) {
    const key = `${file.path}#${name}`;
    if (this.seen.has(key)) return;
    this.seen.add(key);
    const found = findTypeDeclaration(file, name);
    if (found) {
      this.texts.push(this.render(file, found.block, found.statement));
      this.addReferences(file, found.declaration);
      return;
    }
    const imported = findImport(file, name) ?? findReexport(file, name);
    if (imported && imported.imported !== 'default')
      this.addType(parseFile(imported.path), imported.imported);
  }

  addReferences(file: ParsedFile, node: Node) {
    walk(node, (child) => {
      if (child.type === 'TSTypeReference' && child.typeName.type === 'Identifier')
        this.addType(file, child.typeName.name);
      else if (child.type === 'TSInterfaceHeritage' && child.expression.type === 'Identifier')
        this.addType(file, child.expression.name);
    });
  }

  render(file: ParsedFile, block: ScriptBlock, node: Node) {
    return text(block, node).replace(/keyof typeof (\w+)/g, (match, name: string) => {
      const keys = objectKeys(file, name);
      return keys?.length ? keys.join(' | ') : match;
    });
  }
}

function defaultValue(file: ParsedFile, block: ScriptBlock, node: Node) {
  if (
    node.type === 'MemberExpression' &&
    !node.computed &&
    node.object.type === 'Identifier' &&
    node.property.type === 'Identifier'
  ) {
    const found = findObject(file, node.object.name);
    const key = node.property.name;
    if (found) {
      const entry = objectDefaults(found.block, found.object).find((entry) => entry.name === key);
      if (entry) return entry.value;
    }
  }
  return text(block, node);
}

function defaultsOf(file: ParsedFile, block: ScriptBlock, pattern: Node | undefined) {
  if (pattern?.type !== 'ObjectPattern') return [];
  return pattern.properties.flatMap((property) => {
    if (
      property.type !== 'Property' ||
      property.key.type !== 'Identifier' ||
      property.value.type !== 'AssignmentPattern' ||
      // An empty class default only spares a merge; it is no API.
      property.key.name === 'className'
    )
      return [];
    return [{ name: property.key.name, value: defaultValue(file, block, property.value.right) }];
  });
}

function isRepoType(file: ParsedFile, name: string): boolean {
  return Boolean(findTypeDeclaration(file, name) ?? findImport(file, name));
}

function isComponentName(name: string) {
  return /^[A-Z]/.test(name);
}

function findFunction(file: ParsedFile, name: string) {
  for (const block of file.blocks) {
    for (const statement of block.program.body) {
      if (statement.type !== 'ExportNamedDeclaration') continue;
      const declaration = statement.declaration;
      if (declaration?.type === 'FunctionDeclaration' && declaration.id?.name === name)
        return { block, declaration };
    }
  }
  return undefined;
}

/** React: exported function components, their prop types and destructuring defaults. */
function reactComponent(
  file: ParsedFile,
  imported: string,
  name: string,
  collector: DeclarationCollector,
) {
  const found = findFunction(file, imported);
  if (!found) return undefined;
  const { block, declaration } = found;
  const [param] = declaration.params;
  const annotation =
    (param?.type === 'ObjectPattern' || param?.type === 'Identifier') && param.typeAnnotation
      ? param.typeAnnotation.typeAnnotation
      : undefined;
  if (annotation) {
    // An inline annotation such as ComponentProps<'blockquote'> has no name to show it under.
    if (
      name !== imported ||
      annotation.type !== 'TSTypeReference' ||
      annotation.typeName.type !== 'Identifier' ||
      !isRepoType(file, annotation.typeName.name)
    )
      collector.texts.push(`type ${name}Props = ${text(block, annotation)};`);
    collector.addReferences(file, annotation);
  }
  return { name, defaults: defaultsOf(file, block, param), extras: [] };
}

function calleeName(node: Node): string | undefined {
  return node.type === 'CallExpression' && node.callee.type === 'Identifier'
    ? node.callee.name
    : undefined;
}

/** Vue: the types given to defineProps, defineEmits, defineSlots and defineModel, and withDefaults. */
function vueComponent(
  file: ParsedFile,
  name: string,
  collector: DeclarationCollector,
  aliased: boolean,
): ComponentApi {
  const api: ComponentApi = { name, defaults: [], extras: [] };
  for (const block of file.blocks) {
    walk(block.program, (node) => {
      const callee = calleeName(node);
      if (node.type !== 'CallExpression' || !callee) return;
      const typeArgument = node.typeArguments?.params[0];
      if (callee === 'withDefaults') {
        const defaults = node.arguments[1];
        if (defaults?.type === 'ObjectExpression') {
          api.defaults.push(...objectDefaults(block, defaults));
        } else if (defaults?.type === 'Identifier') {
          const found = findObject(file, defaults.name);
          if (found) api.defaults.push(...objectDefaults(found.block, found.object));
          else api.defaults.push({ name: '…', value: defaults.name });
        }
      } else if (callee === 'defineProps' && typeArgument) {
        if (aliased || typeArgument.type === 'TSTypeLiteral')
          collector.texts.push(`type ${name}Props = ${text(block, typeArgument)};`);
        collector.addReferences(file, typeArgument);
      } else if (callee === 'defineEmits' && typeArgument) {
        api.extras.push(`type ${name}Emits = ${text(block, typeArgument)};`);
        collector.addReferences(file, typeArgument);
      } else if (callee === 'defineSlots' && typeArgument) {
        api.extras.push(`type ${name}Slots = ${text(block, typeArgument)};`);
        collector.addReferences(file, typeArgument);
      } else if (callee === 'defineModel') {
        api.extras.push(`// v-model: ${text(block, node)}`);
      }
    });
  }
  return api;
}

/** The public API of one registry item, read from its sources. */
export function readComponentApi(framework: 'react' | 'vue', id: string): FrameworkApi | null {
  const indexPath = resolve(repoRoot, 'packages', framework, 'src', id, 'index.ts');
  if (!existsSync(indexPath)) return null;
  const index = parseFile(indexPath);
  const collector = new DeclarationCollector();
  const exports: { name: string; type: boolean }[] = [];
  const components: ComponentApi[] = [];
  const sources = new Set<string>();

  function collect(file: ParsedFile, imported: string, name: string) {
    const seen = new Set<string>();
    let aliased = imported !== 'default' && imported !== name;
    while (!seen.has(file.path)) {
      seen.add(file.path);
      const component =
        file.path.endsWith('.vue') && imported === 'default'
          ? vueComponent(file, name, collector, aliased)
          : reactComponent(file, imported, name, collector);
      if (component) {
        sources.add(file.path);
        components.push(component);
        return;
      }
      const target = findReexport(file, imported);
      if (!target) return;
      file = parseFile(target.path);
      imported = target.imported;
      aliased = true;
    }
  }

  for (const block of index.blocks) {
    for (const statement of block.program.body) {
      if (statement.type === 'ExportAllDeclaration' && !statement.exported) {
        const path = resolveImport(indexPath, statement.source.value);
        if (!path) continue;
        const file = parseFile(path);
        const names = new Set<string>();
        const add = (name: string, type: boolean) => {
          if (names.has(name)) return;
          names.add(name);
          exports.push({ name, type });
          if (!type && isComponentName(name)) collect(file, name, name);
        };
        for (const fileBlock of file.blocks) {
          for (const exported of fileBlock.program.body) {
            if (exported.type !== 'ExportNamedDeclaration') continue;
            const declaration = exported.declaration;
            const isType =
              declaration?.type === 'TSTypeAliasDeclaration' ||
              declaration?.type === 'TSInterfaceDeclaration';
            if (declaration && 'id' in declaration && declaration.id?.type === 'Identifier')
              add(declaration.id.name, isType);
            if (declaration?.type === 'VariableDeclaration')
              for (const declarator of declaration.declarations)
                if (declarator.id.type === 'Identifier') add(declarator.id.name, false);
            for (const specifier of exported.specifiers)
              add(
                exportName(specifier.exported),
                exported.exportKind === 'type' || specifier.exportKind === 'type',
              );
          }
        }
      } else if (statement.type === 'ExportNamedDeclaration' && statement.source) {
        const path = resolveImport(indexPath, statement.source.value);
        for (const specifier of statement.specifiers) {
          const name = exportName(specifier.exported);
          const type = statement.exportKind === 'type' || specifier.exportKind === 'type';
          exports.push({ name, type });
          if (path && !type && isComponentName(name))
            collect(parseFile(path), exportName(specifier.local), name);
        }
      }
    }
  }

  return {
    exports,
    components,
    declarations: collector.texts.join('\n\n'),
    sources: [...sources].map((path) => path.slice(repoRoot.length + 1)),
  };
}
