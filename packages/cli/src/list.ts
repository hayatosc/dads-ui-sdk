import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { readConfig } from './config.ts';
import { registryClient } from './registry-client.ts';
import type { RegistryIndexItem } from './schema.ts';

export interface ListOptions {
  cwd: string;
  /** Prints the entries as JSON instead of a table. */
  json?: boolean;
  log?: (message: string) => void;
}

export interface ListedItem {
  name: string;
  title: string;
  description: string;
  installed: boolean;
}

/** Installed means the item's directory exists, so a component whose files were edited counts. */
function isInstalled(cwd: string, components: string, item: RegistryIndexItem) {
  return existsSync(resolve(cwd, components, item.name));
}

export async function list({ cwd, json = false, log = console.log }: ListOptions) {
  const config = readConfig(cwd);
  const index = await registryClient(config.registry, config.framework, cwd).index();
  const items: ListedItem[] = index.items
    .filter((item) => item.kind === 'component')
    .map((item) => ({
      name: item.name,
      title: item.title,
      description: item.description,
      installed: isInstalled(cwd, config.components, item),
    }));
  if (json) {
    log(JSON.stringify(items, null, 2));
    return items;
  }
  const width = Math.max(...items.map((item) => item.name.length));
  for (const item of items)
    log(`${item.installed ? '✓' : ' '} ${item.name.padEnd(width)}  ${item.title}`);
  const installed = items.filter((item) => item.installed).length;
  log(
    `\n${items.length} ${config.framework} components, ${installed} installed in ${config.components}. Add one with \`dads add <name>\`.`,
  );
  return items;
}
