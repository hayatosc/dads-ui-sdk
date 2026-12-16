import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve, sep } from 'node:path';
import { isSafeItemPath, type RegistryItem } from './schema.ts';

export type FileState = 'create' | 'unchanged' | 'conflict';

export interface PlannedFile {
  item: string;
  /** Path relative to the project root, with `/` separators. */
  path: string;
  absolute: string;
  content: string;
  state: FileState;
  /** Whether the file belongs to an item the user asked for, rather than a dependency. */
  requested: boolean;
}

// Git for Windows checks out with CRLF by default (core.autocrlf=true).
const sameText = (a: string, b: string) =>
  a.replaceAll('\r\n', '\n') === b.replaceAll('\r\n', '\n');

export function planInstall(
  cwd: string,
  componentsDir: string,
  items: readonly RegistryItem[],
  requested: ReadonlySet<string>,
): PlannedFile[] {
  const root = resolve(cwd, componentsDir);
  return items.flatMap((item) =>
    item.files.map((file) => {
      if (!isSafeItemPath(file.path)) throw new Error(`Unsafe path ${item.name}/${file.path}`);
      const absolute = resolve(root, item.name, file.path);
      if (!absolute.startsWith(root + sep))
        throw new Error(`${item.name}/${file.path} leaves ${componentsDir}`);
      const current = existsSync(absolute) ? readFileSync(absolute, 'utf8') : undefined;
      return {
        item: item.name,
        path: relative(cwd, absolute).split(sep).join('/'),
        absolute,
        content: file.content,
        state:
          current === undefined
            ? 'create'
            : sameText(current, file.content)
              ? 'unchanged'
              : 'conflict',
        requested: requested.has(item.name),
      } satisfies PlannedFile;
    }),
  );
}

export interface WriteResult {
  written: PlannedFile[];
  kept: PlannedFile[];
}

/**
 * Writes every planned file or none of them. Conflicting files of requested items are
 * replaced only when `overwrite` is set; a dependency's edited files only when
 * `overwriteDependencies` is, which `--overwrite` sets and a confirmation does not.
 */
export function writePlan(
  plan: readonly PlannedFile[],
  overwrite: boolean,
  overwriteDependencies = overwrite,
): WriteResult {
  const blocked = plan.filter((file) => file.state === 'conflict' && file.requested && !overwrite);
  if (blocked.length)
    throw new Error(
      `These files differ from the registry; rerun with --overwrite to replace them:\n${blocked
        .map((file) => `  ${file.path}`)
        .join('\n')}`,
    );
  const kept = plan.filter(
    (file) => file.state === 'conflict' && !file.requested && !overwriteDependencies,
  );
  const pending = plan.filter(
    (file) => file.state === 'create' || (file.state === 'conflict' && !kept.includes(file)),
  );
  const undo: (() => void)[] = [];
  try {
    for (const file of pending) {
      const previous = existsSync(file.absolute) ? readFileSync(file.absolute) : undefined;
      const createdDirs: string[] = [];
      for (let dir = dirname(file.absolute); !existsSync(dir); dir = dirname(dir))
        createdDirs.unshift(dir);
      mkdirSync(dirname(file.absolute), { recursive: true });
      writeFileSync(file.absolute, file.content);
      undo.push(() => {
        if (previous === undefined) rmSync(file.absolute, { force: true });
        else writeFileSync(file.absolute, previous);
        for (const dir of createdDirs.reverse()) rmSync(dir, { recursive: true, force: true });
      });
    }
  } catch (error) {
    for (const restore of undo.reverse()) restore();
    throw error;
  }
  return { written: pending, kept };
}
