import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { frameworks, type Framework } from './schema.ts';

export const configFile = 'dads.json';
export const defaultRegistry = 'https://dads-ui.example.com/r';
export const defaultComponentsDir = 'src/components/dads';

export interface DadsConfig {
  framework: Framework;
  /** Registry base URL or local directory holding `<framework>/<item>.json`. */
  registry: string;
  /** Directory, relative to the project root, that receives one directory per item. */
  components: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseConfig(value: unknown): DadsConfig {
  if (!isRecord(value)) throw new Error(`${configFile} must contain an object`);
  const framework = frameworks.find((option) => option === value.framework);
  if (!framework)
    throw new Error(`${configFile}: framework must be one of ${frameworks.join(', ')}`);
  const { registry = defaultRegistry, components = defaultComponentsDir } = value;
  if (typeof registry !== 'string' || !registry)
    throw new Error(`${configFile}: registry must be a string`);
  if (typeof components !== 'string' || !components || components.startsWith('/'))
    throw new Error(`${configFile}: components must be a relative directory`);
  return { framework, registry, components };
}

export function readConfig(cwd: string): DadsConfig {
  const path = join(cwd, configFile);
  if (!existsSync(path)) throw new Error(`${configFile} not found. Run \`dads init\` first.`);
  const parsed: unknown = JSON.parse(readFileSync(path, 'utf8'));
  return parseConfig(parsed);
}

export function writeConfig(cwd: string, config: DadsConfig) {
  writeFileSync(join(cwd, configFile), `${JSON.stringify(config, null, 2)}\n`);
}
