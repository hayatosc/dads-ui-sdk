import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { readConfig } from './config.ts';
import { planInstall } from './install.ts';
import { assertKnownItems, registryClient } from './registry-client.ts';

export interface DiffOptions {
  cwd: string;
  /** Items to compare; every installed item when empty. */
  names: readonly string[];
  log?: (message: string) => void;
}

export interface ItemDiff {
  name: string;
  /** Files whose content differs from the registry. */
  changed: string[];
  /** Registry files that are not in the project. */
  missing: string[];
}

type Line = { kind: ' ' | '-' | '+'; text: string };

/** A final newline ends the last line rather than starting an empty one; CRLF reads as LF. */
const splitLines = (text: string) => {
  const lf = text.replaceAll('\r\n', '\n');
  return (lf.endsWith('\n') ? lf.slice(0, -1) : lf).split('\n');
};

/** Line diff from a longest common subsequence; item files are small enough for O(n·m). */
export function diffLines(before: string, after: string): Line[] {
  const a = splitLines(before);
  const b = splitLines(after);
  const width = b.length + 1;
  const table = new Uint32Array((a.length + 1) * width);
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      table[i * width + j] =
        a[i] === b[j]
          ? (table[(i + 1) * width + j + 1] ?? 0) + 1
          : Math.max(table[(i + 1) * width + j] ?? 0, table[i * width + j + 1] ?? 0);
  const lines: Line[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      lines.push({ kind: ' ', text: a[i++] ?? '' });
      j++;
    } else if (
      i < a.length &&
      (j >= b.length || (table[(i + 1) * width + j] ?? 0) >= (table[i * width + j + 1] ?? 0))
    )
      lines.push({ kind: '-', text: a[i++] ?? '' });
    else lines.push({ kind: '+', text: b[j++] ?? '' });
  }
  return lines;
}

/** Unified diff of a local file (`-`) against the registry (`+`), with three lines of context. */
export function unifiedDiff(path: string, local: string, registry: string, context = 3) {
  const lines = diffLines(local, registry);
  const changed = lines.flatMap((line, index) => (line.kind === ' ' ? [] : [index]));
  if (!changed.length) return '';
  const hunks: [number, number][] = [];
  for (const index of changed) {
    const start = Math.max(0, index - context);
    const end = Math.min(lines.length, index + context + 1);
    const last = hunks.at(-1);
    if (last && start <= last[1]) last[1] = end;
    else hunks.push([start, end]);
  }
  const out = [`--- ${path} (local)`, `+++ ${path} (registry)`];
  for (const [start, end] of hunks) {
    const before = lines.slice(0, start);
    const oldStart = before.filter((line) => line.kind !== '+').length + 1;
    const newStart = before.filter((line) => line.kind !== '-').length + 1;
    const body = lines.slice(start, end);
    const oldCount = body.filter((line) => line.kind !== '+').length;
    const newCount = body.filter((line) => line.kind !== '-').length;
    out.push(`@@ -${oldStart},${oldCount} +${newStart},${newCount} @@`);
    for (const line of body) out.push(`${line.kind}${line.text}`);
  }
  return out.join('\n');
}

/**
 * Compares installed items with the registry. Named items print a unified diff; without names
 * every installed item is summarised, so an app can see which components have updates.
 */
export async function diff({ cwd, names, log = console.log }: DiffOptions) {
  const config = readConfig(cwd);
  const client = registryClient(config.registry, config.framework, cwd);
  const index = await client.index();
  assertKnownItems(index, names);
  const targets = names.length
    ? [...new Set(names)]
    : index.items
        .map((item) => item.name)
        .filter((name) => existsSync(resolve(cwd, config.components, name)));
  if (!targets.length) {
    log(`No DADS items are installed in ${config.components}.`);
    return [];
  }
  const items = await Promise.all(targets.map((name) => client.item(name)));
  const plan = planInstall(cwd, config.components, items, new Set());
  const results: ItemDiff[] = targets.map((name) => {
    const files = plan.filter((file) => file.item === name);
    return {
      name,
      changed: files.filter((file) => file.state === 'conflict').map((file) => file.path),
      missing: files.filter((file) => file.state === 'create').map((file) => file.path),
    };
  });

  const differing = results.filter((result) => result.changed.length || result.missing.length);
  if (names.length) {
    for (const file of plan.filter((entry) => entry.state === 'conflict'))
      log(unifiedDiff(file.path, readFileSync(file.absolute, 'utf8'), file.content));
    for (const file of plan.filter((entry) => entry.state === 'create'))
      log(`Only in the registry: ${file.path}`);
  } else
    for (const result of differing) {
      log(`${result.name}:`);
      for (const path of result.changed) log(`  changed  ${path}`);
      for (const path of result.missing) log(`  missing  ${path}`);
    }
  if (!differing.length) log('All compared items match the registry.');
  else
    log(
      `\n${differing.length} of ${results.length} items differ from the registry. Show a diff with \`dads diff <name>\`; take the registry version with \`dads add <name> --overwrite\`.`,
    );
  return results;
}
