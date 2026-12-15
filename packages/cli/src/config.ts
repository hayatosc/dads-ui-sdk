import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, posix, win32 } from 'node:path';
import { frameworks, type Framework } from './schema.ts';

export const configFile = 'dads.json';
export const defaultRegistry = 'https://dads.hayatosc.dev/r';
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

function insideProject(dir: string) {
  // `C:dir` is relative to drive C's current directory on Windows, not to the project.
  if (!dir || posix.isAbsolute(dir) || win32.isAbsolute(dir) || /^[a-z]:/iu.test(dir)) return false;
  const normalized = posix.normalize(dir.replaceAll('\\', '/'));
  return normalized !== '.' && normalized !== '..' && !normalized.startsWith('../');
}

export function parseConfig(value: unknown): DadsConfig {
  if (!isRecord(value)) throw new Error(`${configFile} must contain an object`);
  const framework = frameworks.find((option) => option === value.framework);
  if (!framework)
    throw new Error(`${configFile}: framework must be one of ${frameworks.join(', ')}`);
  const { registry = defaultRegistry, components = defaultComponentsDir } = value;
  if (typeof registry !== 'string' || !registry)
    throw new Error(`${configFile}: registry must be a string`);
  if (typeof components !== 'string' || !insideProject(components))
    throw new Error(`${configFile}: components must be a relative directory inside the project`);
  return { framework, registry, components };
}

export function readConfig(cwd: string): DadsConfig {
  const path = join(cwd, configFile);
  if (!existsSync(path))
    throw new Error(`${configFile} not found in ${cwd}. Run \`dads init\` first.`);
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    throw new Error(`${configFile} is not valid JSON`, { cause: error });
  }
  return parseConfig(parsed);
}

export function writeConfig(cwd: string, config: DadsConfig) {
  writeFileSync(join(cwd, configFile), `${JSON.stringify(config, null, 2)}\n`);
}
