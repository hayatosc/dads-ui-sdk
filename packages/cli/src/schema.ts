export const frameworks = ['react', 'vue'] as const;
export type Framework = (typeof frameworks)[number];

export const fileRoles = ['source', 'test', 'fixture'] as const;
export type FileRole = (typeof fileRoles)[number];

export const itemKinds = ['component', 'lib'] as const;
export type ItemKind = (typeof itemKinds)[number];

export interface RegistryFile {
  /** Path inside the item directory, using `/` separators. */
  path: string;
  role: FileRole;
  content: string;
}

export interface RegistryItem {
  name: string;
  framework: Framework;
  kind: ItemKind;
  title: string;
  description: string;
  /** Names of items that must be installed next to this one. */
  registryDependencies: string[];
  /** Pinned runtime packages, as `name@version`. */
  dependencies: string[];
  /** Pinned packages needed only by the item's tests, as `name@version`. */
  devDependencies: string[];
  files: RegistryFile[];
}

export type RegistryIndexItem = Omit<RegistryItem, 'files'> & {
  files: Omit<RegistryFile, 'content'>[];
};

export interface RegistryIndex {
  name: string;
  framework: Framework;
  /** Pinned packages that run the installed tests, as `name@version`. */
  devDependencies: string[];
  items: RegistryIndexItem[];
}

const itemName = /^[a-z][a-z0-9-]*$/;
// Exact semver only: the specs are passed to package managers (through cmd.exe on Windows), so
// ranges, tags, `file:`/`npm:`/URL sources and shell metacharacters must not get through.
const pinnedPackage =
  /^(?:@[a-z0-9][a-z0-9._~-]*\/)?[a-z0-9][a-z0-9._~-]*@(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const pathSegment = /^[\w.-]+$/;

function fail(where: string, message: string): never {
  throw new Error(`Invalid registry ${where}: ${message}`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function record(value: unknown, where: string): Record<string, unknown> {
  if (!isRecord(value)) fail(where, 'expected an object');
  return value;
}

function string(value: unknown, where: string): string {
  if (typeof value !== 'string') fail(where, 'expected a string');
  return value;
}

function oneOf<T extends string>(value: unknown, options: readonly T[], where: string): T {
  const match = options.find((option) => option === value);
  if (match === undefined) fail(where, `expected one of ${options.join(', ')}`);
  return match;
}

function strings(value: unknown, where: string, pattern: RegExp): string[] {
  if (!Array.isArray(value)) fail(where, 'expected an array');
  return value.map((entry, index) => {
    const text = string(entry, `${where}[${index}]`);
    if (!pattern.test(text)) fail(`${where}[${index}]`, `unexpected value ${JSON.stringify(text)}`);
    return text;
  });
}

/** Rejects absolute paths, `..` segments and anything that could leave the item directory. */
export function isSafeItemPath(path: string): boolean {
  const segments = path.split('/');
  return segments.every(
    (segment) => pathSegment.test(segment) && segment !== '.' && segment !== '..',
  );
}

function itemFields(value: unknown, where: string) {
  const item = record(value, where);
  const name = string(item.name, `${where}.name`);
  if (!itemName.test(name)) fail(`${where}.name`, `unexpected value ${JSON.stringify(name)}`);
  return {
    item,
    fields: {
      name,
      framework: oneOf(item.framework, frameworks, `${where}.framework`),
      kind: oneOf(item.kind, itemKinds, `${where}.kind`),
      title: string(item.title, `${where}.title`),
      description: string(item.description, `${where}.description`),
      registryDependencies: strings(
        item.registryDependencies,
        `${where}.registryDependencies`,
        itemName,
      ),
      dependencies: strings(item.dependencies, `${where}.dependencies`, pinnedPackage),
      devDependencies: strings(item.devDependencies, `${where}.devDependencies`, pinnedPackage),
    },
  };
}

function fileFields(value: unknown, where: string) {
  const file = record(value, where);
  const path = string(file.path, `${where}.path`);
  if (!isSafeItemPath(path)) fail(`${where}.path`, `unsafe path ${JSON.stringify(path)}`);
  return { file, path, role: oneOf(file.role, fileRoles, `${where}.role`) };
}

function uniquePaths(paths: string[], where: string) {
  const seen = new Set<string>();
  for (const path of paths) {
    if (seen.has(path)) fail(where, `duplicate file ${path}`);
    seen.add(path);
  }
}

export function parseRegistryItem(value: unknown, where = 'item'): RegistryItem {
  const { item, fields } = itemFields(value, where);
  if (!Array.isArray(item.files)) fail(`${where}.files`, 'expected an array');
  const files = item.files.map((entry, index) => {
    const at = `${where}.files[${index}]`;
    const { file, path, role } = fileFields(entry, at);
    return { path, role, content: string(file.content, `${at}.content`) };
  });
  uniquePaths(
    files.map((file) => file.path),
    `${where}.files`,
  );
  return { ...fields, files };
}

export function parseRegistryIndex(value: unknown): RegistryIndex {
  const index = record(value, 'index');
  const framework = oneOf(index.framework, frameworks, 'index.framework');
  if (!Array.isArray(index.items)) fail('index.items', 'expected an array');
  const items = index.items.map((entry, position) => {
    const where = `index.items[${position}]`;
    const { item, fields } = itemFields(entry, where);
    if (fields.framework !== framework) fail(`${where}.framework`, `expected ${framework}`);
    if (!Array.isArray(item.files)) fail(`${where}.files`, 'expected an array');
    const files = item.files.map((file, fileIndex) => {
      const { path, role } = fileFields(file, `${where}.files[${fileIndex}]`);
      return { path, role };
    });
    uniquePaths(
      files.map((file) => file.path),
      `${where}.files`,
    );
    return { ...fields, files };
  });
  return {
    name: string(index.name, 'index.name'),
    framework,
    devDependencies: strings(index.devDependencies, 'index.devDependencies', pinnedPackage),
    items,
  };
}
