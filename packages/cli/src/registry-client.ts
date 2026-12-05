import { readFile } from 'node:fs/promises';
import { isAbsolute, resolve } from 'node:path';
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

export function registryClient(base: string, framework: Framework, cwd: string): RegistryClient {
  const remote = /^https?:\/\//.test(base);
  const root = base.replace(/\/+$/, '');
  async function load(file: string): Promise<unknown> {
    if (remote) {
      const url = `${root}/${framework}/${file}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`${url}: ${response.status} ${response.statusText}`);
      return response.json();
    }
    const dir = isAbsolute(root) ? root : resolve(cwd, root);
    const path = resolve(dir, framework, file);
    return JSON.parse(await readFile(path, 'utf8'));
  }
  return {
    async index() {
      const index = parseRegistryIndex(await load('registry.json'));
      if (index.framework !== framework)
        throw new Error(`The registry serves ${index.framework}, not ${framework}`);
      return index;
    },
    async item(name) {
      const item = parseRegistryItem(await load(`${name}.json`), name);
      if (item.name !== name || item.framework !== framework)
        throw new Error(
          `The registry returned ${item.framework}/${item.name} for ${framework}/${name}`,
        );
      return item;
    },
  };
}

/** Requested items first, then their dependencies in breadth-first order. */
export async function resolveItems(client: RegistryClient, names: readonly string[]) {
  const items = new Map<string, RegistryItem>();
  const queue = [...names];
  while (queue.length) {
    const name = queue.shift();
    if (name === undefined || items.has(name)) continue;
    const item = await client.item(name);
    items.set(name, item);
    queue.push(...item.registryDependencies);
  }
  return [...items.values()];
}
