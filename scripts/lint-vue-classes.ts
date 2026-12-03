import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';

const roots = process.argv.slice(2);
const files = roots.length > 0 ? roots : vueFiles(['packages/vue/src', 'app/vue']);

type ClassLiteral = { line: number; value: string };
type Token = { kind: 'string' | 'ident' | 'punct'; value: string; line: number };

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

function lineAt(source: string, offset: number): number {
  let line = 1;
  for (let index = 0; index < offset && index < source.length; index += 1) {
    if (source[index] === '\n') line += 1;
  }
  return line;
}

function isClassName(name: string): boolean {
  return /class/i.test(name) && !/classic|classify/i.test(name);
}

function isIdentStart(value: string | undefined): boolean {
  return value !== undefined && /[A-Za-z_$]/.test(value);
}

function isIdentPart(value: string | undefined): boolean {
  return value !== undefined && /[A-Za-z0-9_$]/.test(value);
}

function decodeString(value: string): string {
  return value.replace(/\\([\\'"nrt])/g, (_, escape: string) => {
    if (escape === 'n') return '\n';
    if (escape === 'r') return '\r';
    if (escape === 't') return '\t';
    return escape;
  });
}

function tokenize(text: string, baseLine: number): Token[] {
  const tokens: Token[] = [];
  let index = 0;
  let line = baseLine;
  const push = (kind: Token['kind'], value: string, tokenLine: number) => {
    tokens.push({ kind, value, line: tokenLine });
  };
  while (index < text.length) {
    const char = text[index];
    if (char === '\n') {
      line += 1;
      index += 1;
      continue;
    }
    if (char === ' ' || char === '\t' || char === '\r') {
      index += 1;
      continue;
    }
    if (char === '/' && text[index + 1] === '/') {
      while (index < text.length && text[index] !== '\n') index += 1;
      continue;
    }
    if (char === '/' && text[index + 1] === '*') {
      index += 2;
      while (index < text.length && !(text[index] === '*' && text[index + 1] === '/')) {
        if (text[index] === '\n') line += 1;
        index += 1;
      }
      index += 2;
      continue;
    }
    if (char === "'" || char === '"') {
      const tokenLine = line;
      const quote = char;
      index += 1;
      let value = '';
      while (index < text.length && text[index] !== quote) {
        if (text[index] === '\\' && index + 1 < text.length) {
          value += text[index] + text[index + 1];
          index += 2;
          continue;
        }
        if (text[index] === '\n') line += 1;
        value += text[index];
        index += 1;
      }
      index += 1;
      push('string', decodeString(value), tokenLine);
      continue;
    }
    if (char === '`') {
      const tokenLine = line;
      index += 1;
      let value = '';
      let dynamic = false;
      while (index < text.length && text[index] !== '`') {
        if (text[index] === '$' && text[index + 1] === '{') dynamic = true;
        if (text[index] === '\n') line += 1;
        value += text[index];
        index += 1;
      }
      index += 1;
      if (!dynamic) push('string', value, tokenLine);
      continue;
    }
    if (isIdentStart(char)) {
      const tokenLine = line;
      const start = index;
      index += 1;
      while (isIdentPart(text[index])) index += 1;
      push('ident', text.slice(start, index), tokenLine);
      continue;
    }
    const tokenLine = line;
    const two = text.slice(index, index + 2);
    if (
      two === '&&' ||
      two === '||' ||
      two === '??' ||
      two === '=>' ||
      two === '==' ||
      two === '!='
    ) {
      const three = text.slice(index, index + 3);
      if (three === '===' || three === '!==') {
        push('punct', three, tokenLine);
        index += 3;
      } else {
        push('punct', two, tokenLine);
        index += 2;
      }
      continue;
    }
    push('punct', char ?? '', tokenLine);
    index += 1;
  }
  return tokens;
}

class ClassParser {
  private index = 0;

  constructor(
    private readonly tokens: Token[],
    private readonly found: ClassLiteral[],
  ) {}

  parseClassExpression(): void {
    this.parseExpr(true);
  }

  finish(): number {
    return this.index;
  }

  private peek(): Token | undefined {
    return this.tokens[this.index];
  }

  private take(): Token | undefined {
    const token = this.tokens[this.index];
    if (token) this.index += 1;
    return token;
  }

  private parseExpr(record: boolean): void {
    const marked = this.index;
    this.parseOr(false);
    if (this.peek()?.value === '?') {
      this.take();
      this.parseExpr(record);
      if (this.peek()?.value === ':') this.take();
      this.parseExpr(record);
      return;
    }
    this.index = marked;
    this.parseOr(record);
  }

  private parseOr(record: boolean): void {
    this.parseAnd(record);
    while (this.peek()?.value === '||' || this.peek()?.value === '??') {
      this.take();
      this.parseAnd(record);
    }
  }

  private parseAnd(record: boolean): void {
    this.parseUnary(record);
    while (this.peek()?.value === '&&') {
      this.take();
      this.parseUnary(record);
    }
  }

  private parseUnary(record: boolean): void {
    if (this.peek()?.value === '!') {
      this.take();
      this.parseUnary(false);
      return;
    }
    this.parsePrimary(record);
  }

  private parsePrimary(record: boolean): void {
    const token = this.peek();
    if (!token) return;
    if (token.kind === 'string') {
      if (record && token.value.trim()) this.found.push({ line: token.line, value: token.value });
      this.take();
      return;
    }
    if (token.value === '(') {
      this.take();
      if (this.peek()?.value === ')') {
        this.take();
        if (this.peek()?.value === '=>') {
          this.take();
          this.parseArrowBody(record);
        }
        return;
      }
      this.parseExpr(record);
      if (this.peek()?.value === ')') this.take();
      if (this.peek()?.value === '=>') {
        this.take();
        this.parseArrowBody(record);
      }
      return;
    }
    if (token.value === '[') {
      this.take();
      while (this.peek() && this.peek()?.value !== ']') {
        this.parseExpr(record);
        if (this.peek()?.value === ',') this.take();
      }
      if (this.peek()?.value === ']') this.take();
      return;
    }
    if (token.value === '{') {
      this.take();
      while (this.peek() && this.peek()?.value !== '}') {
        const key = this.peek();
        if (key?.kind === 'string' && record && key.value.trim()) {
          this.found.push({ line: key.line, value: key.value });
        }
        this.take();
        if (this.peek()?.value === ':') {
          this.take();
          this.parseExpr(record);
        }
        if (this.peek()?.value === ',') this.take();
      }
      if (this.peek()?.value === '}') this.take();
      return;
    }
    if (token.kind === 'ident') {
      this.take();
      if (this.peek()?.value === '=>') {
        this.take();
        this.parseArrowBody(record);
        return;
      }
      if (this.peek()?.value !== '(') return;
      this.take();
      if (record && token.value === 'cn') this.parseArguments(true);
      else if (record && (token.value === 'computed' || token.value === 'ref')) {
        this.parseExpr(true);
        this.skipUntilClose();
      } else this.skipUntilClose();
      if (this.peek()?.value === ')') this.take();
      return;
    }
    this.take();
  }

  private parseArrowBody(record: boolean): void {
    if (this.peek()?.value === '{') {
      this.take();
      let depth = 1;
      while (this.peek() && depth > 0) {
        const token = this.peek();
        if (token?.value === '{') depth += 1;
        if (token?.value === '}') depth -= 1;
        if (depth === 1 && token?.kind === 'ident' && token.value === 'return') {
          this.take();
          this.parseExpr(record);
          continue;
        }
        this.take();
      }
      return;
    }
    this.parseExpr(record);
  }

  private parseArguments(record: boolean): void {
    while (this.peek() && this.peek()?.value !== ')') {
      this.parseExpr(record);
      if (this.peek()?.value === ',') this.take();
    }
  }

  private skipUntilClose(): void {
    let depth = 1;
    while (this.peek() && depth > 0) {
      const token = this.peek();
      if (token?.value === '(') depth += 1;
      if (token?.value === ')') depth -= 1;
      if (depth === 0) return;
      this.take();
    }
  }
}

function literalsIn(text: string, baseLine: number): ClassLiteral[] {
  const found: ClassLiteral[] = [];
  const parser = new ClassParser(tokenize(text, baseLine), found);
  parser.parseClassExpression();
  return found;
}

function scriptClasses(source: string): ClassLiteral[] {
  const found: ClassLiteral[] = [];
  for (const span of blockSpans(source, 'script')) {
    const tokens = tokenize(source.slice(span.start, span.end), lineAt(source, span.start));
    let index = 0;
    while (index < tokens.length) {
      const token = tokens[index];
      const next = tokens[index + 1];
      if (!token) break;
      const previous = tokens[index - 1];
      const startsExpression = previous?.value !== '.';
      if (
        startsExpression &&
        token.kind === 'ident' &&
        isClassName(token.value) &&
        next?.value === '='
      ) {
        const parser = new ClassParser(tokens.slice(index + 2), found);
        parser.parseClassExpression();
        index += 2 + parser.finish();
        continue;
      }
      if (
        startsExpression &&
        token.kind === 'ident' &&
        token.value === 'cn' &&
        next?.value === '('
      ) {
        const parser = new ClassParser(tokens.slice(index), found);
        parser.parseClassExpression();
        index += parser.finish();
        continue;
      }
      index += 1;
    }
  }
  return found;
}

function isSpace(value: string | undefined): boolean {
  return value === ' ' || value === '\n' || value === '\t' || value === '\r';
}

function classAttributes(source: string): ClassLiteral[] {
  const found: ClassLiteral[] = [];
  let index = 0;
  while (index < source.length) {
    const at = source.indexOf('class', index);
    if (at < 0) break;
    const before = source[at - 1];
    const bound = before === ':';
    if (
      at > 0 &&
      before !== ' ' &&
      before !== '\n' &&
      before !== '\t' &&
      before !== '\r' &&
      before !== ':' &&
      before !== '<'
    ) {
      index = at + 'class'.length;
      continue;
    }
    let cursor = at + 'class'.length;
    while (isSpace(source[cursor])) cursor += 1;
    if (source[cursor] !== '=') {
      index = at + 'class'.length;
      continue;
    }
    cursor += 1;
    while (isSpace(source[cursor])) cursor += 1;
    const quote = source[cursor];
    if (quote !== '"' && quote !== "'") {
      index = at + 'class'.length;
      continue;
    }
    const end = source.indexOf(quote, cursor + 1);
    if (end < 0) break;
    const value = source.slice(cursor + 1, end);
    if (bound) found.push(...literalsIn(value, lineAt(source, cursor + 1)));
    else if (value.trim()) found.push({ line: lineAt(source, at), value });
    index = end + 1;
  }
  return found;
}

function unique(classes: ClassLiteral[]): ClassLiteral[] {
  const seen = new Set<string>();
  const result: ClassLiteral[] = [];
  for (const item of classes) {
    const key = `${item.line}\0${item.value}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(item);
  }
  return result;
}

function shadowSource(vueSource: string, classes: ClassLiteral[]): string {
  const lines = vueSource.split('\n').map(() => '');
  const counts = new Map<number, number>();
  for (const item of classes) {
    const index = item.line - 1;
    const current = lines[index];
    if (current === undefined) continue;
    const count = counts.get(item.line) ?? 0;
    counts.set(item.line, count + 1);
    const declaration = `export const line${item.line}_${count} = <div className={${JSON.stringify(item.value)}} />;`;
    lines[index] = current ? `${current} ${declaration}` : declaration;
  }
  return lines.join('\n');
}

function lintVueClasses(paths: string[]): number {
  const directory = mkdtempSync(join(tmpdir(), 'dads-vue-classes-'));
  const shadows: { file: string; shadow: string }[] = [];
  try {
    for (const file of paths) {
      const source = readFileSync(file, 'utf8');
      const template = maskBlocks(maskBlocks(source, 'script'), 'style');
      const classes = unique([...classAttributes(template), ...scriptClasses(source)]);
      if (classes.length === 0) continue;
      const shadow = join(directory, `${relative(process.cwd(), file).replaceAll('/', '__')}.tsx`);
      writeFileSync(shadow, shadowSource(source, classes));
      shadows.push({ file, shadow });
    }
    if (shadows.length === 0) return 0;
    const lint = spawnSync(
      './node_modules/.bin/oxlint',
      ['-c', '.oxlintrc.json', ...shadows.map((item) => item.shadow)],
      { encoding: 'utf8' },
    );
    let output = `${lint.stdout}${lint.stderr}`;
    for (const item of shadows) output = output.replaceAll(item.shadow, item.file);
    if (output) process.stdout.write(output);
    return lint.status ?? 1;
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

const status = lintVueClasses(files);
if (status !== 0) process.exitCode = status;
