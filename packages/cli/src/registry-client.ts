import { readFile } from 'node:fs/promises';
import { isAbsolute, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import manifest from '../package.json' with { type: 'json' };
import {
  parseRegistryIndex,
  parseRegistryItem,
  type Framework,
  type RegistryIndex,
  type RegistryItem,
} from './schema.ts';

export interface RegistryClient {
  index(): Promise<RegistryIndex>;
  item(name: string): Promise<RegistryItem>;
}

const requestTimeout = 30_000;

function describe(error: unknown) {
  if (!(error instanceof Error)) return String(error);
  return error.cause instanceof Error ? `${error.message}: ${error.cause.message}` : error.message;
}

async function fetchJson(url: string): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': `dads/${manifest.version}` },
      signal: AbortSignal.timeout(requestTimeout),
    });
  } catch (error) {
    throw new Error(`Could not reach the registry at ${url} (${describe(error)})`, {
      cause: error,
    });
  }
  if (response.status === 401 || response.status === 403)
    throw new Error(`The registry refused ${url} (${response.status}); check that it is public`);
  if (!response.ok)
    throw new Error(`The registry answered ${response.status} ${response.statusText} for ${url}`);
  try {
    return await response.json();
  } catch (error) {
    throw new Error(`${url} did not return JSON; check \`registry\` in dads.json`, {
      cause: error,
    });
  }
}

async function readJson(path: string): Promise<unknown> {
  let text: string;
  try {
    text = await readFile(path, 'utf8');
  } catch (error) {
    throw new Error(`Could not read the registry file ${path} (${describe(error)})`, {
      cause: error,
    });
  }
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`${path} is not valid JSON (${describe(error)})`, { cause: error });
  }
}

function loader(base: string, framework: Framework, cwd: string) {
  const root = base.replace(/\/+$/, '');
  // A scheme needs two letters, so a Windows drive path such as C:\r stays a path.
  const scheme = /^([a-z][a-z\d+.-]+):/iu.exec(root)?.[1]?.toLowerCase();
  if (scheme === 'http' || scheme === 'https')
    return (file: string) => fetchJson(`${root}/${framework}/${file}`);
  if (scheme === 'file') {
    const dir = fileURLToPath(root);
    return (file: string) => readJson(resolve(dir, framework, file));
  }
  if (scheme !== undefined)
    throw new Error(`Unsupported registry URL ${base}; use https://, http:// or a directory`);
  return (file: string) =>
    readJson(resolve(isAbsolute(root) ? root : resolve(cwd, root), framework, file));
}

export function registryClient(base: string, framework: Framework, cwd: string): RegistryClient {
  const load = loader(base, framework, cwd);
  let index: Promise<RegistryIndex> | undefined;
  const items = new Map<string, Promise<RegistryItem>>();
  return {
    index() {
      index ??= load('registry.json').then((value) => {
        const parsed = parseRegistryIndex(value);
        if (parsed.framework !== framework)
          throw new Error(`The registry serves ${parsed.framework}, not ${framework}`);
        return parsed;
      });
      return index;
    },
    item(name) {
      let item = items.get(name);
      if (!item) {
        item = load(`${name}.json`).then((value) => {
          const parsed = parseRegistryItem(value, name);
          if (parsed.name !== name || parsed.framework !== framework)
            throw new Error(
              `The registry returned ${parsed.framework}/${parsed.name} for ${framework}/${name}`,
            );
          return parsed;
        });
        items.set(name, item);
      }
      return item;
    },
  };
}

function distance(a: string, b: string) {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++)
      current[j] = Math.min(
        (previous[j] ?? 0) + 1,
        (current[j - 1] ?? 0) + 1,
        (previous[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    previous = current;
  }
  return previous[b.length] ?? 0;
}

/** Fails before any download when a name is not in the registry, suggesting close names. */
export function assertKnownItems(index: RegistryIndex, names: readonly string[]) {
  const known = index.items.map((item) => item.name);
  const unknown = names.filter((name) => !known.includes(name));
  if (!unknown.length) return;
  const lines = unknown.map((name) => {
    const close = known
      .map((candidate) => ({ candidate, score: distance(name, candidate) }))
      .filter(({ candidate, score }) => score <= 2 || candidate.startsWith(name))
      .sort((a, b) => a.score - b.score)
      .slice(0, 3)
      .map(({ candidate }) => candidate);
    return `  ${name}${close.length ? ` (did you mean ${close.join(', ')}?)` : ''}`;
  });
  throw new Error(
    `The ${index.framework} registry has no such component:\n${lines.join('\n')}\nAvailable: ${known.join(', ')}`,
  );
}

/** Requested items first, then their dependencies in breadth-first order. */
export async function resolveItems(client: RegistryClient, names: readonly string[]) {
  const items = new Map<string, RegistryItem>();
  let level = [...new Set(names)];
  while (level.length) {
    const fetched = await Promise.all(level.map((name) => client.item(name)));
    for (const item of fetched) items.set(item.name, item);
    level = [...new Set(fetched.flatMap((item) => item.registryDependencies))].filter(
      (name) => !items.has(name),
    );
  }
  return [...items.values()];
}
