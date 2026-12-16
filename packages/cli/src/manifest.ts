import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export interface Manifest {
  data: Record<string, unknown>;
  /** How the file was written, so that a rewrite changes only what dads changes. */
  format: { bom: boolean; indent: string; newline: string };
}

export function readManifest(cwd: string): Manifest {
  const path = join(cwd, 'package.json');
  if (!existsSync(path)) throw new Error('package.json not found; run dads in your app root');
  const text = readFileSync(path, 'utf8');
  // Windows editors may save a byte order mark, which JSON.parse rejects.
  const bom = text.startsWith('﻿');
  let parsed: unknown;
  try {
    parsed = JSON.parse(bom ? text.slice(1) : text);
  } catch (error) {
    throw new Error('package.json is not valid JSON', { cause: error });
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed))
    throw new Error('package.json must contain an object');
  return {
    data: { ...parsed },
    format: {
      bom,
      indent: /^([ \t]+)"/m.exec(text)?.[1] ?? '  ',
      newline: text.includes('\r\n') ? '\r\n' : '\n',
    },
  };
}

export function writeManifest(cwd: string, { data, format }: Manifest) {
  const json = JSON.stringify(data, null, format.indent).replaceAll('\n', format.newline);
  writeFileSync(join(cwd, 'package.json'), `${format.bom ? '﻿' : ''}${json}${format.newline}`);
}
