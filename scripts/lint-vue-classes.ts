import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';

const roots = process.argv.slice(2);
const files = roots.length > 0 ? roots : vueFiles(['packages/vue/src', 'vue']);

function vueFiles(dirs: string[]): string[] {
  const found: string[] = [];
  for (const dir of dirs) {
    for (const name of readdirSync(dir, { recursive: true, encoding: 'utf8' })) {
      if (name.endsWith('.vue')) found.push(join(dir, name));
    }
  }
  return found.sort();
}

function findTag(source: string, from: number, name: string, closing: boolean): number {
  const needle = `${closing ? '</' : '<'}${name}`;
  let index = from;
  while (index < source.length) {
    const at = source.indexOf(needle, index);
    if (at < 0) return -1;
    const boundary = source[at + needle.length];
    if (
      boundary === undefined ||
      boundary === '>' ||
      boundary === '/' ||
      boundary === ' ' ||
      boundary === '\n' ||
      boundary === '\t' ||
      boundary === '\r'
    ) {
      return at;
    }
    index = at + needle.length;
  }
  return -1;
}

function maskSpan(source: string, start: number, end: number): string {
  let masked = '';
  for (let index = start; index < end; index += 1) {
    masked += source[index] === '\n' ? '\n' : ' ';
  }
  return source.slice(0, start) + masked + source.slice(end);
}

function maskBlocks(source: string, name: string): string {
  let from = 0;
  while (from < source.length) {
    const open = findTag(source, from, name, false);
    if (open < 0) break;
    const openEnd = source.indexOf('>', open);
    if (openEnd < 0) break;
    const close = findTag(source, openEnd + 1, name, true);
    if (close < 0) break;
    const closeEnd = source.indexOf('>', close);
    if (closeEnd < 0) break;
    source = maskSpan(source, open, closeEnd + 1);
    from = closeEnd + 1;
  }
  return source;
}

function blockSpans(source: string, name: string): { start: number; end: number }[] {
  const spans: { start: number; end: number }[] = [];
  let from = 0;
  while (from < source.length) {
    const open = findTag(source, from, name, false);
    if (open < 0) break;
    const openEnd = source.indexOf('>', open);
    if (openEnd < 0) break;
    const close = findTag(source, openEnd + 1, name, true);
    if (close < 0) break;
    spans.push({ start: openEnd + 1, end: close });
    const closeEnd = source.indexOf('>', close);
    from = closeEnd < 0 ? close + 1 : closeEnd + 1;
  }
  return spans;
}

function quotedStrings(
  source: string,
  start: number,
  end: number,
): { line: number; value: string }[] {
  const found: { line: number; value: string }[] = [];
  let index = start;
  while (index < end) {
    const quote = source[index];
    if (quote !== "'" && quote !== '"' && quote !== '`') {
      index += 1;
      continue;
    }
    const close = source.indexOf(quote, index + 1);
    if (close < 0 || close > end) break;
    const value = source.slice(index + 1, close);
    const tokens = value.split(/\s+/).filter(Boolean);
    const classToken = /^(?:[A-Za-z@&[]|[[])[\w:[\]()#%'./\\-]*$/;
    const utility = /^(?:[\w-]+:)*-?[a-z][\w-]*-/;
    if (
      tokens.length > 1 &&
      tokens.every((token) => classToken.test(token)) &&
      tokens.some((token) => utility.test(token))
    ) {
      found.push({ line: source.slice(0, index).split('\n').length, value });
    }
    index = close + 1;
  }
  return found;
}

function classAttributes(source: string): { line: number; value: string }[] {
  const found: { line: number; value: string }[] = [];
  let index = 0;
  while (index < source.length) {
    const at = source.indexOf('class=', index);
    if (at < 0) break;
    const before = source[at - 1];
    const quote = source[at + 'class='.length];
    if (
      (before !== ' ' && before !== '\n' && before !== '\t' && before !== '\r') ||
      (quote !== '"' && quote !== "'")
    ) {
      index = at + 'class='.length;
      continue;
    }
    const end = source.indexOf(quote, at + 'class='.length + 1);
    if (end < 0) break;
    const value = source.slice(at + 'class='.length + 1, end);
    if (value.trim()) {
      found.push({ line: source.slice(0, at).split('\n').length, value });
    }
    index = end + 1;
  }
  return found;
}

function shadowSource(vueSource: string, classes: { line: number; value: string }[]): string {
  const lines = vueSource.split('\n').map(() => '');
  for (const item of classes) {
    lines[item.line - 1] =
      `export const line${item.line} = <div className="${item.value.replaceAll('"', '\\"')}" />;`;
  }
  return lines.join('\n');
}

const directory = mkdtempSync(join(tmpdir(), 'dads-vue-classes-'));
const shadows: { file: string; shadow: string }[] = [];
try {
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    const template = maskBlocks(maskBlocks(source, 'script'), 'style');
    const classes = [
      ...classAttributes(template),
      ...blockSpans(source, 'script').flatMap((span) =>
        quotedStrings(source, span.start, span.end),
      ),
    ];
    if (classes.length === 0) continue;
    const shadow = join(directory, `${relative(process.cwd(), file).replaceAll('/', '__')}.tsx`);
    writeFileSync(shadow, shadowSource(source, classes));
    shadows.push({ file, shadow });
  }
  if (shadows.length === 0) process.exit(0);
  const lint = spawnSync(
    './node_modules/.bin/oxlint',
    ['-c', '.oxlintrc.json', ...shadows.map((item) => item.shadow)],
    { encoding: 'utf8' },
  );
  let output = `${lint.stdout}${lint.stderr}`;
  for (const item of shadows) output = output.replaceAll(item.shadow, item.file);
  if (output) process.stdout.write(output);
  if (lint.status !== 0) process.exit(lint.status ?? 1);
} finally {
  rmSync(directory, { recursive: true, force: true });
}
