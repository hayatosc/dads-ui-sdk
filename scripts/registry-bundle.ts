import { parse as parseSfc } from '@vue/compiler-sfc';
import { parseSync, type ESTree } from 'vite';

export interface ScriptBlock {
  /** Offset of the block in the file. */
  offset: number;
  source: string;
  program: ESTree.Program;
}

/** The script of a TypeScript module, or the `<script>` blocks of a Vue SFC. */
export function scriptBlocks(path: string, content: string): ScriptBlock[] {
  const parse = (filename: string, source: string, offset: number): ScriptBlock => {
    const parsed = parseSync(filename, source, { sourceType: 'module' });
    if (parsed.errors.length)
      throw Error(`${path}: ${parsed.errors.map((error) => error.message).join('; ')}`);
    return { offset, source, program: parsed.program };
  };
  if (!path.endsWith('.vue')) return [parse(path, content, 0)];
  const { descriptor, errors } = parseSfc(content, {
    filename: path,
    templateParseOptions: { prefixIdentifiers: false },
  });
  if (errors.length) throw Error(`${path}: ${errors.join('; ')}`);
  return [descriptor.script, descriptor.scriptSetup]
    .flatMap((block) =>
      block ? [parse(`${path}.${block.lang ?? 'js'}`, block.content, block.loc.start.offset)] : [],
    )
    .sort((a, b) => a.offset - b.offset);
}

export function exportName(name: ESTree.ModuleExportName) {
  return name.type === 'Literal' ? name.value : name.name;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

const keyedNodes = new Set([
  'Property',
  'PropertyDefinition',
  'MethodDefinition',
  'AccessorProperty',
  'TSPropertySignature',
  'TSMethodSignature',
  'TSAbstractPropertyDefinition',
  'TSAbstractMethodDefinition',
  'TSEnumMember',
]);
const skippedFields = new Set(['parent', 'type', 'start', 'end', 'range', 'loc']);

/** Every identifier a node may refer to; over-approximates, so it can only keep extra code. */
function collectReferences(node: unknown, references: Set<string>) {
  if (Array.isArray(node)) {
    for (const child of node) collectReferences(child, references);
    return;
  }
  if (!isRecord(node)) return;
  const { type } = node;
  if ((type === 'Identifier' || type === 'JSXIdentifier') && typeof node.name === 'string')
    references.add(node.name);
  for (const [field, value] of Object.entries(node)) {
    if (skippedFields.has(field)) continue;
    if (node.computed !== true) {
      if (field === 'key' && typeof type === 'string' && keyedNodes.has(type)) continue;
      if (field === 'property' && (type === 'MemberExpression' || type === 'JSXMemberExpression'))
        continue;
    }
    if (field === 'name' && type === 'JSXAttribute') continue;
    if (field === 'right' && type === 'TSQualifiedName') continue;
    collectReferences(value, references);
  }
}

function patternNames(pattern: unknown, names: string[]) {
  if (!isRecord(pattern)) return;
  switch (pattern.type) {
    case 'Identifier':
      if (typeof pattern.name === 'string') names.push(pattern.name);
      return;
    case 'ObjectPattern':
      if (Array.isArray(pattern.properties))
        for (const property of pattern.properties)
          patternNames(
            isRecord(property) && 'value' in property ? property.value : property,
            names,
          );
      return;
    case 'ArrayPattern':
      if (Array.isArray(pattern.elements))
        for (const element of pattern.elements) patternNames(element, names);
      return;
    case 'RestElement':
      patternNames(pattern.argument, names);
      return;
    case 'AssignmentPattern':
      patternNames(pattern.left, names);
  }
}

function declaredNames(declaration: ESTree.Declaration): string[] {
  if (declaration.type === 'VariableDeclaration') {
    const names: string[] = [];
    for (const declarator of declaration.declarations) patternNames(declarator.id, names);
    return names;
  }
  if (declaration.type === 'TSModuleDeclaration') return [];
  return declaration.id ? [declaration.id.name] : [];
}

/** Names bound at the top level of a program, imports included. */
export function topLevelBindings(program: ESTree.Program) {
  const names = new Set<string>();
  for (const statement of program.body) {
    if (statement.type === 'ImportDeclaration')
      for (const specifier of statement.specifiers) names.add(specifier.local.name);
    else if (statement.type === 'ExportNamedDeclaration' && statement.declaration)
      for (const name of declaredNames(statement.declaration)) names.add(name);
    else if (isDeclaration(statement)) for (const name of declaredNames(statement)) names.add(name);
  }
  return names;
}

function isDeclaration(
  statement: ESTree.Statement | ESTree.Directive,
): statement is ESTree.Declaration {
  return (
    statement.type === 'VariableDeclaration' ||
    statement.type === 'FunctionDeclaration' ||
    statement.type === 'ClassDeclaration' ||
    statement.type === 'TSTypeAliasDeclaration' ||
    statement.type === 'TSInterfaceDeclaration' ||
    statement.type === 'TSEnumDeclaration'
  );
}

export interface ImportBinding {
  source: string;
  /** Imported name, `default` or `*`. */
  imported: string;
  type: boolean;
}

interface TopLevelDeclaration {
  /** Source text including leading comments. */
  text: string;
  /** Source text including leading comments, without an `export` keyword. */
  local: string;
  names: string[];
  references: Set<string>;
}

export interface ModuleInfo {
  path: string;
  directives: string[];
  sideEffects: string[];
  imports: Map<string, ImportBinding>;
  declarations: TopLevelDeclaration[];
  /** Exported name → local name. */
  exports: Map<string, string>;
  /** Names exported by an `export` keyword on their declaration. */
  declaredExports: Set<string>;
}

/** Top-level structure of a module whose shared declarations are copied into registry items. */
export function analyzeModule(path: string, content: string): ModuleInfo {
  const [block] = scriptBlocks(path, content);
  if (!block || path.endsWith('.vue')) throw Error(`${path}: only script modules can be bundled`);
  const info: ModuleInfo = {
    path,
    directives: [],
    sideEffects: [],
    imports: new Map(),
    declarations: [],
    exports: new Map(),
    declaredExports: new Set(),
  };
  let previousEnd = 0;
  const leading = (start: number) => content.slice(previousEnd, start).replace(/^\s+/, '');
  for (const statement of block.program.body) {
    const before = leading(statement.start);
    if (statement.type === 'ExpressionStatement' && 'directive' in statement) {
      info.directives.push(content.slice(statement.start, statement.end));
    } else if (statement.type === 'ImportDeclaration') {
      const source = statement.source.value;
      if (!statement.specifiers.length) info.sideEffects.push(source);
      for (const specifier of statement.specifiers)
        info.imports.set(specifier.local.name, {
          source,
          imported:
            specifier.type === 'ImportSpecifier'
              ? exportName(specifier.imported)
              : specifier.type === 'ImportDefaultSpecifier'
                ? 'default'
                : '*',
          type:
            statement.importKind === 'type' ||
            (specifier.type === 'ImportSpecifier' && specifier.importKind === 'type'),
        });
    } else if (statement.type === 'ExportNamedDeclaration' && !statement.source) {
      if (statement.declaration) {
        const names = declaredNames(statement.declaration);
        const references = new Set<string>();
        collectReferences(statement.declaration, references);
        info.declarations.push({
          text: before + content.slice(statement.start, statement.end),
          local: before + content.slice(statement.declaration.start, statement.end),
          names,
          references,
        });
        for (const name of names) {
          info.exports.set(name, name);
          info.declaredExports.add(name);
        }
      }
      for (const specifier of statement.specifiers)
        info.exports.set(exportName(specifier.exported), exportName(specifier.local));
    } else if (isDeclaration(statement)) {
      const references = new Set<string>();
      collectReferences(statement, references);
      const text = before + content.slice(statement.start, statement.end);
      info.declarations.push({ text, local: text, names: declaredNames(statement), references });
    } else {
      throw Error(`${path}: cannot bundle a top-level ${statement.type}`);
    }
    previousEnd = statement.end;
  }
  return info;
}

export interface Closure {
  declarations: TopLevelDeclaration[];
  /** Local name → binding the kept declarations import. */
  imports: Map<string, ImportBinding>;
}

/** The declarations and imports that the requested exports need, in source order. */
export function closure(info: ModuleInfo, requested: Iterable<string>): Closure {
  const byName = new Map<string, TopLevelDeclaration[]>();
  for (const declaration of info.declarations)
    for (const name of declaration.names)
      byName.set(name, [...(byName.get(name) ?? []), declaration]);
  const kept = new Set<TopLevelDeclaration>();
  const imports = new Map<string, ImportBinding>();
  const seen = new Set<string>();
  const visit = (name: string) => {
    if (seen.has(name)) return;
    seen.add(name);
    const declarations = byName.get(name);
    const binding = info.imports.get(name);
    if (declarations) {
      for (const declaration of declarations) {
        if (kept.has(declaration)) continue;
        kept.add(declaration);
        for (const reference of declaration.references) visit(reference);
      }
    } else if (binding) imports.set(name, binding);
  };
  for (const name of requested) {
    const local = info.exports.get(name);
    if (!local) throw Error(`${info.path} does not export ${name}`);
    visit(local);
  }
  return {
    declarations: info.declarations.filter((declaration) => kept.has(declaration)),
    imports: new Map([...info.imports].filter(([local]) => imports.has(local))),
  };
}

const printWidth = 100;

/** Import statements for bindings, grouped by their (already resolved) source. */
export function importStatements(
  bindings: Iterable<[local: string, binding: ImportBinding]>,
  sideEffects: Iterable<string> = [],
) {
  const bySource = new Map<string, [string, ImportBinding][]>();
  for (const entry of bindings)
    bySource.set(entry[1].source, [...(bySource.get(entry[1].source) ?? []), entry]);
  const lines: string[] = [];
  for (const [source, entries] of bySource) {
    const named = entries.filter(
      ([, binding]) => binding.imported !== 'default' && binding.imported !== '*',
    );
    for (const [local, binding] of entries) {
      if (binding.imported === 'default')
        lines.push(`import ${binding.type ? 'type ' : ''}${local} from '${source}';`);
      if (binding.imported === '*')
        lines.push(`import ${binding.type ? 'type ' : ''}* as ${local} from '${source}';`);
    }
    if (!named.length) continue;
    const onlyTypes = named.every(([, binding]) => binding.type);
    const specifiers = named.map(
      ([local, binding]) =>
        `${binding.type && !onlyTypes ? 'type ' : ''}${binding.imported === local ? local : `${binding.imported} as ${local}`}`,
    );
    const keyword = `import ${onlyTypes ? 'type ' : ''}`;
    const line = `${keyword}{ ${specifiers.join(', ')} } from '${source}';`;
    lines.push(
      line.length <= printWidth
        ? line
        : `${keyword}{\n${specifiers.map((specifier) => `  ${specifier},\n`).join('')}} from '${source}';`,
    );
  }
  for (const source of sideEffects) lines.push(`import '${source}';`);
  return lines;
}
