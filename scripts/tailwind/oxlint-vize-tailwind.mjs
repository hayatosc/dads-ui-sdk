import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { parse as parsePath, relative, resolve, sep } from 'node:path';
import { NodeTypes, parse as parseHtml } from '@vue/compiler-dom';
import { parse } from '@vue/compiler-sfc';
import { portableUtilityRule, rules } from './rules.mjs';
import { transform } from 'lightningcss';
import { parseSync } from 'oxc-parser';
import {
  boundedStringGroups,
  concatenatedStringRanges,
  isInterpolatedClassString,
  hasBranchingInterpolation,
  classMergerArguments,
  mergeBoundedGroups,
  possibleStringPaths,
  cookedLiteralOffsets,
  definiteClassRanges,
  definitePropValue,
  expressionView,
  staticPropValues,
  staticStringExpression,
} from './tailwind-class-expressions.mjs';
import vize from 'oxlint-plugin-vize';

const templates = new Map();

function location(lines, offset) {
  let left = 0;
  let right = lines.length;
  while (left + 1 < right) {
    const middle = (left + right) >>> 1;
    if (lines[middle] <= offset) left = middle;
    else right = middle;
  }
  return { line: left + 1, column: offset - lines[left] };
}

/** A value as Vue decodes it, with the raw offset of every decoded index. */
function attributeText(raw) {
  let text = '';
  const indices = [0];
  for (const segment of raw.split(/(?=&)/)) {
    const base = indices.at(-1);
    let decoded = segment;
    if (segment.startsWith('&')) {
      const quote = segment.includes('"') ? "'" : '"';
      const [element] = parseHtml(`<i a=${quote}${segment}${quote}/>`).children;
      decoded = element.props[0].value.content;
    }
    // Only the leading reference is decoded; what follows it is copied verbatim.
    let rest = decoded === segment ? segment.length : 0;
    if (!rest)
      while (
        rest < decoded.length - 1 &&
        segment[segment.length - 1 - rest] === decoded[decoded.length - 1 - rest]
      )
        rest++;
    const consumed = segment.length - rest;
    const produced = decoded.length - rest;
    for (let index = 1; index < produced; index++) indices.push(base);
    if (produced) indices.push(base + consumed);
    for (let index = 1; index <= rest; index++) indices.push(base + consumed + index);
    text += decoded;
  }
  return { text, indices };
}

function classAttribute(prop, lines, sourceLoc) {
  const expression = prop.type === NodeTypes.DIRECTIVE && prop.exp;
  const source = prop.type === NodeTypes.ATTRIBUTE ? prop.value?.loc : expression && expression.loc;
  if (!source) return;
  const { text, indices } = attributeText(source.source);
  const getLocFromIndex = (index) => sourceLoc(source.start.offset + indices[index]);
  const loc = (start, end) => ({ start: getLocFromIndex(start), end: getLocFromIndex(end) });
  const virtualLocations = [];
  const virtualText = new Map();
  const sourceCode = {
    lines,
    getLocFromIndex: (index) =>
      index <= text.length ? getLocFromIndex(index) : virtualLocations[index - text.length - 1],
    getText: ({ range }) => virtualText.get(range[0]) ?? text.slice(...range),
  };
  const tag = { attributes: [] };
  const range = [0, text.length];
  const callExpressions = [];
  const mergerArguments = [];
  function definite(ranges) {
    const locations = [];
    let result = '';
    for (const [start, end, cooked] of ranges) {
      const raw = text.slice(start, end);
      result += cooked ?? raw;
      const offsets = cookedLiteralOffsets(raw, cooked);
      for (const offset of offsets.slice(0, -1)) locations.push(getLocFromIndex(start + offset));
    }
    locations.push(getLocFromIndex(ranges.at(-1)[1]));
    return { text: result, location: (index) => locations[index] };
  }
  if (!expression) {
    const attr = {
      type: 'VAttribute',
      key: { type: 'VIdentifier', name: prop.name, rawName: prop.name },
      parent: tag,
      range,
    };
    attr.value = { type: 'VLiteral', range, loc: loc(...range), parent: attr };
    tag.attributes.push(attr);
    const quoted = source.source.startsWith('"') || source.source.startsWith("'");
    const delimiter = quoted ? 1 : 0;
    return {
      tag,
      sourceCode,
      callExpressions,
      definite: [definite([[delimiter, text.length - delimiter]])],
    };
  }
  const parsed = parseSync('expression.ts', `(${text})`, { range: true, preserveParens: false });
  if (parsed.errors.length > 0)
    throw new Error(parsed.errors.map(({ message }) => message).join('\n'));
  const statement = parsed.program.body[0];
  if (statement?.type !== 'ExpressionStatement')
    throw new Error('Expected a Vue class expression.');

  const classes = prop.arg
    ? [statement.expression]
    : Array.from(staticPropValues(statement.expression, 'class'));
  for (const node of classes) {
    const attr = {
      type: 'VAttribute',
      directive: true,
      parent: tag,
      range,
      key: {
        type: 'VDirectiveKey',
        name: { name: 'bind' },
        argument: { type: 'VIdentifier', name: 'class' },
      },
    };
    const value = { type: 'VExpressionContainer', parent: attr, range, loc: loc(...range) };
    value.expression = expressionView(node, value, (original, copy, fragments) => {
      mergerArguments.push(...classMergerArguments(original));
      const start = original.start - 1;
      const end = original.end - 1;
      copy.range = [start, end];
      copy.loc = loc(start, end);
      if (
        original.type === 'Identifier' &&
        copy.parent.type === 'Property' &&
        !copy.parent.computed &&
        copy.parent.key === original
      ) {
        // The Tailwind matcher recognizes string keys but does not read identifier keys.
        copy.type = 'Literal';
        copy.value = original.name;
        copy.raw = text.slice(start, end);
      }
      if (
        original.type === 'Literal' &&
        typeof original.value === 'string' &&
        original.raw.includes('\\')
      ) {
        // Give the matcher cooked text while mapping its offsets back to the escape spelling.
        const offsets = cookedLiteralOffsets(original.raw.slice(1, -1), original.value);
        const first = text.length + 1 + virtualLocations.length;
        copy.raw = original.raw[0] + original.value + original.raw.at(-1);
        copy.range = [first, first + copy.raw.length];
        virtualText.set(first, copy.raw);
        virtualLocations.push(getLocFromIndex(start));
        for (const index of offsets) virtualLocations.push(getLocFromIndex(start + 1 + index));
        virtualLocations.push(getLocFromIndex(end));
      }
      if (original.type === 'TemplateElement' && original.value.raw.includes('\\')) {
        const raw = text.slice(start, end);
        const content = original.value.raw;
        const cooked = original.value.cooked;
        const prefix = raw.startsWith('`') || raw.startsWith('}') ? 1 : 0;
        if (cooked != null && raw.startsWith(content, prefix)) {
          const first = text.length + 1 + virtualLocations.length;
          const suffix = prefix + content.length;
          const rendered = raw.slice(0, prefix) + cooked + raw.slice(suffix);
          copy.range = [first, first + rendered.length];
          copy.value = { raw: cooked, cooked };
          virtualText.set(first, rendered);
          for (let index = 0; index < prefix; index++)
            virtualLocations.push(getLocFromIndex(start + index));
          for (const index of cookedLiteralOffsets(content, cooked).slice(0, -1))
            virtualLocations.push(getLocFromIndex(start + prefix + index));
          for (let index = suffix; index <= raw.length; index++)
            virtualLocations.push(getLocFromIndex(start + index));
        }
      }
      if (
        fragments ||
        (original.type === 'BinaryExpression' && original.operator === '+') ||
        (original.type === 'TemplateLiteral' && original.expressions.length > 0)
      ) {
        const ranges = fragments ?? concatenatedStringRanges(original);
        if (ranges) {
          const part = definite(
            ranges.map(([left, right, cooked]) => [left - 1, right - 1, cooked]),
          );
          const first = text.length + 1 + virtualLocations.length;
          if (!fragments) copy.type = 'Literal';
          const quasi = copy.type === 'TemplateElement';
          const quote = quasi ? '`' : "'";
          copy.value = quasi ? { raw: part.text, cooked: part.text } : part.text;
          copy.raw = quote + part.text + quote;
          copy.range = [first, first + copy.raw.length];
          virtualText.set(first, copy.raw);
          virtualLocations.push(getLocFromIndex(start));
          for (let index = 0; index <= part.text.length; index++)
            virtualLocations.push(part.location(index));
          virtualLocations.push(getLocFromIndex(end));
        }
      }
      if (copy.type === 'CallExpression') callExpressions.push(copy);
    });
    attr.value = value;
    tag.attributes.push(attr);
  }
  const values = [...classes, ...mergerArguments];
  const sourceRanges = (ranges) =>
    ranges.map(([start, end, cooked]) => [start - 1, end - 1, cooked]);
  return {
    tag,
    sourceCode,
    callExpressions,
    acrossGaps: values.flatMap((node) => {
      if (!isInterpolatedClassString(node)) return [];
      const parts = [];
      for (const path of possibleStringPaths(node)) {
        const groups = Array.from(boundedStringGroups(path, false));
        if (groups.length > 1) {
          const ranges = mergeBoundedGroups(groups, (start, end) => text.slice(start - 1, end - 1));
          parts.push(definite(sourceRanges(ranges)));
        }
      }
      return parts;
    }),
    branching: values.flatMap((node) => {
      if (!hasBranchingInterpolation(node)) return [];
      return Array.from(possibleStringPaths(node)).flatMap((path) =>
        Array.from(boundedStringGroups(path, false), (group) => {
          const ranges = mergeBoundedGroups([group], (start, end) =>
            text.slice(start - 1, end - 1),
          );
          return definite(sourceRanges(ranges));
        }),
      );
    }),
    concatenated: classes.flatMap((node) =>
      Array.from(definiteClassRanges(node, true))
        .filter((ranges) => ranges.length > 1)
        .map((ranges) => definite(sourceRanges(ranges))),
    ),
    definite: Array.from(
      definiteClassRanges(
        prop.arg ? statement.expression : definitePropValue(statement.expression, 'class'),
      ),
      (ranges) => definite(sourceRanges(ranges)),
    ),
  };
}

function combinedClassAttribute(parts, lines) {
  const locations = [];
  const text = parts
    .map((part) => {
      for (let index = 0; index <= part.text.length; index++) locations.push(part.location(index));
      return part.text;
    })
    .join(' ');
  const range = [0, text.length];
  const tag = { attributes: [] };
  const attr = {
    type: 'VAttribute',
    key: { type: 'VIdentifier', name: 'class', rawName: 'class' },
    parent: tag,
    range,
  };
  attr.value = {
    type: 'VLiteral',
    range,
    parent: attr,
    loc: { start: locations[0], end: locations.at(-1) },
  };
  tag.attributes.push(attr);
  return {
    tag,
    sourceCode: { lines, getLocFromIndex: (index) => locations[index], getText: () => text },
    callExpressions: [],
  };
}

function isClassArgument(arg) {
  if (arg.isStatic) return arg.content.toLowerCase() === 'class';
  const parsed = parseSync('expression.ts', `(${arg.content})`, { preserveParens: false });
  const statement = parsed.program.body[0];
  if (parsed.errors.length || statement?.type !== 'ExpressionStatement') return false;
  return staticStringExpression(statement.expression) === 'class';
}

function parseTemplate(filename, bridge) {
  if (templates.has(filename)) return templates.get(filename);
  const source = readFileSync(filename, 'utf8');
  if (bridge !== `${source.replace(/[^\r\n]/g, ' ')}/*vize-location-bridge*/`) {
    throw new Error(`Invalid oxlint-vize location bridge for ${filename}`);
  }
  const { descriptor, errors } = parse(source, { filename });
  if (errors.length > 0) throw new Error(`${filename}: ${errors.join('\n')}`);
  const lines = source.split('\n');
  const starts = [0];
  for (const line of lines) starts.push(starts.at(-1) + line.length + 1);
  const getLocFromIndex = (offset) => location(starts, offset);
  const attributes = [];
  const combinedAttributes = [];
  const concatenatedAttributes = [];
  function walk(node) {
    if (node.type === NodeTypes.ELEMENT) {
      const definite = [];
      for (const prop of node.props) {
        const hasClasses =
          prop.type === NodeTypes.ATTRIBUTE
            ? prop.name.toLowerCase() === 'class'
            : prop.name === 'bind' && (!prop.arg || isClassArgument(prop.arg));
        if (!hasClasses) continue;
        const attr = classAttribute(prop, lines, getLocFromIndex);
        if (!attr) continue;
        attributes.push(attr);
        definite.push(...attr.definite);
        for (const part of attr.acrossGaps ?? [])
          combinedAttributes.push(combinedClassAttribute([part], lines));
        for (const part of [...(attr.concatenated ?? []), ...(attr.branching ?? [])])
          concatenatedAttributes.push(combinedClassAttribute([part], lines));
      }
      if (definite.length > 1) combinedAttributes.push(combinedClassAttribute(definite, lines));
    }
    for (const child of node.children ?? []) walk(child);
  }
  if (descriptor.template?.ast) walk(descriptor.template.ast);
  const localClasses = new Set();
  function collectSelector(parts) {
    for (const part of parts) {
      if (part.type === 'class') localClasses.add(part.name);
      for (const nested of part.selectors ?? []) collectSelector(nested);
    }
  }
  for (const style of descriptor.styles) {
    if (!style.scoped) continue;
    transform({
      filename,
      code: Buffer.from(style.content),
      visitor: {
        Selector: collectSelector,
      },
    });
  }
  const result = { attributes, combinedAttributes, concatenatedAttributes, localClasses };
  templates.set(filename, result);
  return result;
}

// Node 22, which runs oxlint's JS plugins, has no RegExp.escape.
function escapeRegExp(value) {
  return value.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&');
}

function templateRule(name, rule) {
  return {
    meta: { ...rule.meta, fixable: undefined },
    create(context) {
      return {
        Program() {
          if (!context.filename.endsWith('.vue')) return;
          const [transport, scope, ...parts] = relative(tmpdir(), context.physicalFilename).split(
            sep,
          );
          if (
            !transport?.startsWith('oxlint-vize-') ||
            (scope !== 'inside' && scope !== 'outside')
          ) {
            throw new Error('Vue template Tailwind rules require the oxlint-vize location bridge.');
          }
          const root = scope === 'inside' ? context.cwd : parsePath(context.cwd).root;
          const filename = resolve(root, ...parts);
          const { attributes, combinedAttributes, concatenatedAttributes, localClasses } =
            parseTemplate(filename, context.sourceCode.text);
          const inputs =
            name === 'no-duplicate-classes'
              ? [...attributes, ...concatenatedAttributes, ...combinedAttributes]
              : [...attributes, ...concatenatedAttributes];
          const [options = {}] = context.options;
          const ignore =
            name === 'no-unknown-classes' || name === portableUtilityRule
              ? [...localClasses].map((value) => `^${escapeRegExp(value)}$`)
              : [];
          const reported = new Set();
          for (const { tag, sourceCode, callExpressions } of inputs) {
            const listeners = rule.create({
              id: context.id,
              cwd: context.cwd,
              settings: context.settings,
              sourceCode,
              options:
                ignore.length === 0
                  ? context.options
                  : [{ ...options, ignore: [...(options.ignore ?? []), ...ignore] }],
              report: ({ data, message, loc }) => {
                const key = JSON.stringify([data, message, loc]);
                if (reported.has(key)) return;
                reported.add(key);
                context.report({ data, message, loc });
              },
            });
            listeners.VStartTag(tag);
            for (const call of callExpressions) listeners.CallExpression(call);
          }
        },
      };
    },
  };
}

// The Vize CLI sends vize/* rules to its original-coordinate Vue pass.
export default {
  ...vize,
  rules: {
    ...vize.rules,
    ...Object.fromEntries(
      Object.entries(rules).map(([name, rule]) => [`tailwind/${name}`, templateRule(name, rule)]),
    ),
  },
};
