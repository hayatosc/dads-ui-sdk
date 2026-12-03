import { visitorKeys } from 'oxc-parser';

function unwrapTypeExpression(node) {
  while (
    ['TSAsExpression', 'TSSatisfiesExpression', 'TSTypeAssertion', 'TSNonNullExpression'].includes(
      node.type,
    )
  ) {
    node = node.expression;
  }
  return node;
}

export function staticStringValue(node) {
  node = unwrapTypeExpression(node);
  if (node.type === 'Literal' && typeof node.value === 'string') return node.value;
  if (node.type === 'TemplateLiteral' && node.expressions.length === 0)
    return node.quasis[0].value.cooked;
}

function propertyName(prop) {
  if (!prop.computed && prop.key.type === 'Identifier') return prop.key.name;
  return staticStringExpression(prop.key);
}

// Undefined means absent; null means the property may be set to an unknown value.
export function definitePropValue(node, name) {
  node = unwrapTypeExpression(node);
  const selected = selectedBranch(node);
  if (selected) return definitePropValue(selected, name);
  for (const prop of objectPropertiesInReverse(node)) {
    if (!prop) return null;
    const key = propertyName(prop);
    if (key === name) return prop.kind === 'init' && !prop.method ? prop.value : null;
    if (prop.computed && key === undefined && prop.key.type !== 'Literal') return null;
  }
}

export function* staticPropValues(node, name) {
  node = unwrapTypeExpression(node);
  if (node.type === 'ConditionalExpression') {
    yield* staticPropValues(node.consequent, name);
    yield* staticPropValues(node.alternate, name);
  } else if (node.type === 'LogicalExpression') {
    if (node.operator !== '&&') yield* staticPropValues(node.left, name);
    yield* staticPropValues(node.right, name);
  } else if (node.type === 'ObjectExpression') {
    for (const prop of node.properties) {
      if (prop.type === 'SpreadElement') yield* staticPropValues(prop.argument, name);
      else if (prop.kind === 'init' && !prop.method && propertyName(prop) === name)
        yield prop.value;
    }
  }
}

export function returnsEitherOperand(node) {
  return node.type === 'LogicalExpression' && (node.operator === '||' || node.operator === '??');
}

export function reactiveArgument(node) {
  if (node.type !== 'CallExpression' || node.callee.type !== 'Identifier') return;
  if (node.callee.name === 'ref' || node.callee.name === 'computed') return node.arguments[0];
}

function isVoidExpression(node) {
  if (!node) return false;
  const expression = unwrapTypeExpression(node);
  return expression.type === 'UnaryExpression' && expression.operator === 'void';
}

export function classArrayJoin(node) {
  if (node.type === 'ChainExpression') node = node.expression;
  if (node.type !== 'CallExpression' || node.arguments.length > 1) return;
  const [argument] = node.arguments;
  const separator =
    !argument || isVoidExpression(argument) ? ',' : staticStringExpression(argument);
  if (separator === undefined) return;
  const member = node.callee;
  if (member.type !== 'MemberExpression') return;
  const array = unwrapTypeExpression(member.object);
  if (array.type !== 'ArrayExpression') return;
  const property = member.property;
  if (
    (!member.computed && property.type === 'Identifier' && property.name === 'join') ||
    (member.computed && staticStringExpression(property) === 'join')
  ) {
    const elements = Array.from(arrayElements(array));
    const ranges = elements.map((item) => {
      if (!item) return [];
      const element = unwrapTypeExpression(item);
      if (isVoidExpression(element) || (element.type === 'Literal' && element.value === null))
        return [[element.start, element.start, '']];
      return concatenatedStringRanges(element);
    });
    return { array, elements, ranges, separator };
  }
}

function* arrayElements(array) {
  for (const item of array.elements) {
    if (item?.type === 'SpreadElement') {
      const operand = unwrapTypeExpression(item.argument);
      if (operand.type === 'ArrayExpression') {
        yield* arrayElements(operand);
        continue;
      }
    }
    yield item;
  }
}

function* objectPropertiesInReverse(node) {
  const object = unwrapTypeExpression(node);
  if (object.type !== 'ObjectExpression') {
    yield null;
    return;
  }
  for (let index = object.properties.length - 1; index >= 0; index--) {
    const prop = object.properties[index];
    if (prop.type === 'SpreadElement') yield* objectPropertiesInReverse(prop.argument);
    else if (
      prop.computed ||
      prop.shorthand ||
      prop.method ||
      prop.kind !== 'init' ||
      propertyName(prop) !== '__proto__'
    )
      yield prop;
  }
}

function staticTruthiness(node) {
  node = unwrapTypeExpression(node);
  switch (node.type) {
    case 'Literal':
      return Boolean(node.value);
    case 'TemplateLiteral':
      if (node.quasis.some(({ value }) => value.cooked)) return true;
      if (node.expressions.length === 0) return false;
      break;
    case 'ArrayExpression':
    case 'ObjectExpression':
    case 'FunctionExpression':
    case 'ArrowFunctionExpression':
      return true;
    case 'LogicalExpression':
    case 'ConditionalExpression': {
      const selected = selectedBranch(node);
      if (selected) return staticTruthiness(selected);
      break;
    }
    case 'UnaryExpression':
      if (node.operator === 'void') return false;
      if (node.operator === 'typeof') return true;
      if (node.operator === '+' || node.operator === '-' || node.operator === '~') {
        const operand = unwrapTypeExpression(node.argument);
        if (operand.type === 'Literal') {
          const value = operand.value;
          if (typeof value === 'bigint') {
            if (node.operator === '-') return value !== 0n;
            if (node.operator === '~') return value !== -1n;
          } else if (value === null || ['string', 'number', 'boolean'].includes(typeof value)) {
            const number = Number(value);
            return Boolean(node.operator === '~' ? ~number : number);
          }
        }
      }
      if (node.operator === '!') {
        const truthy = staticTruthiness(node.argument);
        if (truthy !== undefined) return !truthy;
      }
      break;
  }
}

function* combineStringPaths(parts, index = 0, prefix = []) {
  if (index === parts.length) {
    yield prefix;
    return;
  }
  for (const fragments of parts[index]()) {
    yield* combineStringPaths(parts, index + 1, [...prefix, ...fragments]);
  }
}

export function* possibleStringPaths(node) {
  yield* stringPaths(node, new Map());
}

function identifierTest(node) {
  let test = unwrapTypeExpression(node);
  let negated = false;
  while (test.type === 'UnaryExpression' && test.operator === '!') {
    negated = !negated;
    test = unwrapTypeExpression(test.argument);
  }
  if (test.type === 'Identifier') return { key: test.name, negated };
  return { key: undefined, negated: false };
}

function* stringPaths(node, conditions) {
  node = unwrapTypeExpression(node);
  const selected = selectedBranch(node);
  if (selected) {
    yield* stringPaths(selected, conditions);
    return;
  }
  const ranges = concatenatedStringRanges(node);
  if (ranges) yield ranges;
  else if (node.type === 'ConditionalExpression') {
    const { key, negated } = identifierTest(node.test);
    const known = conditions.get(key);
    if (known !== undefined) {
      yield* stringPaths(known !== negated ? node.consequent : node.alternate, conditions);
    } else {
      const previous = new Map(conditions);
      try {
        for (const truthy of [true, false]) {
          restoreConditions(conditions, key === undefined ? [] : previous);
          if (key !== undefined) conditions.set(key, truthy !== negated);
          yield* stringPaths(truthy ? node.consequent : node.alternate, conditions);
        }
      } finally {
        restoreConditions(conditions, previous);
      }
    }
  } else if (node.type === 'LogicalExpression') {
    const left = unwrapTypeExpression(node.left);
    if (node.operator === '||' && left.type === 'LogicalExpression' && left.operator === '&&') {
      yield* stringPaths(
        guardedClassValue(
          { test: left.left },
          { type: 'LogicalExpression', operator: '||', left: left.right, right: node.right },
          node.right,
        ),
        conditions,
      );
      return;
    }
    const { key, negated } = identifierTest(node.left);
    const known = conditions.get(key);
    if (known !== undefined && node.operator !== '??') {
      if ((known !== negated) === (node.operator === '&&'))
        yield* stringPaths(node.right, conditions);
      else yield [null];
      return;
    }
    for (const path of stringPaths(node.left, conditions)) {
      const isKnownString = path.every(Boolean);
      const truthy = isKnownString ? path.some(([, , value]) => value.length > 0) : undefined;
      const takeRight =
        node.operator === '??'
          ? isKnownString
            ? false
            : undefined
          : truthy === undefined
            ? undefined
            : node.operator === '&&'
              ? truthy
              : !truthy;
      if (takeRight !== true) yield path;
      if (takeRight !== false) yield* stringPaths(node.right, conditions);
    }
  } else if (node.type === 'BinaryExpression' && node.operator === '+') {
    yield* combineStringPaths([
      () => stringPaths(node.left, conditions),
      () => stringPaths(node.right, conditions),
    ]);
  } else if (node.type === 'TemplateLiteral') {
    const parts = [];
    for (const [index, quasi] of node.quasis.entries()) {
      const { cooked } = quasi.value;
      const range =
        cooked == null ? null : [quasi.start + 1, quasi.end - (quasi.tail ? 1 : 2), cooked];
      parts.push(function* () {
        yield [range];
      });
      if (!quasi.tail) parts.push(() => stringPaths(node.expressions[index], conditions));
    }
    yield* combineStringPaths(parts);
  } else {
    const joined = classArrayJoin(node);
    if (!joined) {
      yield* unknownStringPath(node, conditions);
      return;
    }
    const parts = [];
    for (const [index, element] of joined.elements.entries()) {
      if (index > 0) {
        const anchor =
          element?.start ?? element?.range?.[0] ?? (joined.array.end ?? joined.array.range[1]) - 1;
        parts.push(function* () {
          yield [[anchor, anchor, joined.separator]];
        });
      }
      const ranges = joined.ranges[index];
      if (ranges)
        parts.push(function* () {
          yield ranges;
        });
      else parts.push(() => stringPaths(element, conditions));
    }
    yield* combineStringPaths(parts);
  }
}

export function classMergerArguments(node) {
  if (
    node.type !== 'CallExpression' ||
    node.callee.type !== 'Identifier' ||
    node.callee.name !== 'cn'
  )
    return [];
  return node.arguments.flatMap(classMergerValues);
}

function classMergerValues(node) {
  if (!node) return [];
  node = unwrapTypeExpression(node);
  if (node.type === 'SpreadElement') {
    const argument = unwrapTypeExpression(node.argument);
    return argument.type === 'ArrayExpression' ? classMergerValues(argument) : [];
  }
  if (node.type === 'ArrayExpression') return node.elements.flatMap(classMergerValues);
  if (node.type === 'ConditionalExpression') {
    const missing = { type: 'Literal', value: null };
    return [
      ...classMergerValues(node.consequent).map((value) => guardedClassValue(node, value, missing)),
      ...classMergerValues(node.alternate).map((value) => guardedClassValue(node, missing, value)),
    ];
  }
  if (node.type === 'LogicalExpression') {
    const guard = { test: node.left, loc: node.loc, range: node.range };
    const missing = { type: 'Literal', value: null };
    if (node.operator === '&&') {
      return classMergerValues(node.right).map((right) => guardedClassValue(guard, right, missing));
    }
    const left = unwrapTypeExpression(node.left);
    const fallback = (left) => ({
      type: 'LogicalExpression',
      operator: node.operator,
      left,
      right: node.right,
      loc: node.loc,
      range: node.range,
    });
    if (node.operator === '??') {
      if (left.type === 'ArrayExpression' || left.type === 'ObjectExpression')
        return classMergerValues(left);
      if (left.type === 'Literal' || isVoidExpression(left))
        return classMergerValues(left.value == null ? node.right : left);
      if (left.type !== 'ConditionalExpression')
        return [...classMergerValues(left), ...classMergerValues(node.right)];
    }
    if (left.type === 'ConditionalExpression')
      return classMergerValues(
        guardedClassValue(left, fallback(left.consequent), fallback(left.alternate)),
      );
    if (node.operator === '||') {
      if (left.type === 'LogicalExpression' && left.operator === '&&')
        return classMergerValues(
          guardedClassValue({ ...guard, test: left.left }, fallback(left.right), node.right),
        );
      const truthy = staticTruthiness(left);
      if (left.type === 'ArrayExpression' || truthy === true) return classMergerValues(left);
      if (truthy === false) return classMergerValues(node.right);
      return [
        ...classMergerValues(left),
        ...classMergerValues(node.right).map((right) => guardedClassValue(guard, missing, right)),
      ];
    }
  }
  return [node];
}

function guardedClassValue(node, consequent, alternate) {
  return {
    type: 'ConditionalExpression',
    test: node.test,
    loc: node.loc,
    range: node.range,
    consequent,
    alternate,
  };
}

export function hasBranchingInterpolation(node) {
  node = unwrapTypeExpression(node);
  if (node.type === 'ConditionalExpression')
    return hasBranchingInterpolation(node.consequent) || hasBranchingInterpolation(node.alternate);
  if (node.type === 'LogicalExpression')
    return (
      (returnsEitherOperand(node) && hasBranchingInterpolation(node.left)) ||
      hasBranchingInterpolation(node.right)
    );
  if (node.type === 'BinaryExpression' && node.operator === '+')
    return containsBranch(node.left) || containsBranch(node.right);
  if (node.type === 'TemplateLiteral') return node.expressions.some(containsBranch);
  const joined = classArrayJoin(node);
  return Boolean(joined && hasJoinedBranches(joined));
}

function containsBranch(node) {
  node = unwrapTypeExpression(node);
  return (
    node.type === 'ConditionalExpression' ||
    node.type === 'LogicalExpression' ||
    hasBranchingInterpolation(node)
  );
}

export function isInterpolatedClassString(node) {
  node = unwrapTypeExpression(node);
  if (node.type === 'ConditionalExpression')
    return isInterpolatedClassString(node.consequent) || isInterpolatedClassString(node.alternate);
  if (node.type === 'LogicalExpression')
    return (
      (returnsEitherOperand(node) && isInterpolatedClassString(node.left)) ||
      isInterpolatedClassString(node.right)
    );
  return (
    (node.type === 'BinaryExpression' && node.operator === '+') ||
    (node.type === 'TemplateLiteral' && node.expressions.length > 0) ||
    Boolean(classArrayJoin(node))
  );
}

export function* boundedStringGroups(path, append) {
  let ranges = [];
  let afterUnknown = append;
  for (let index = 0; index <= path.length; index++) {
    const fragment = path[index];
    if (fragment) {
      ranges.push(fragment);
      continue;
    }
    if (ranges.length) {
      const value = ranges.map(([, , cooked]) => cooked).join('');
      // Unknown values can extend adjacent tokens up to the first separator.
      const from = afterUnknown
        ? /^\S*\s+/u.exec(value)?.[0].length
        : value.length - value.trimStart().length;
      const boundary = index < path.length ? /\s+\S*$/u.exec(value)?.index : value.length;
      const to = boundary === undefined ? undefined : value.slice(0, boundary).trimEnd().length;
      if (from !== undefined && to !== undefined && from < to) yield { ranges, from, to };
    }
    ranges = [];
    afterUnknown = true;
  }
}

export function mergeBoundedGroups(groups, getText) {
  const combined = [];
  for (const group of groups) {
    const anchor = combined.at(-1)?.[1];
    if (anchor !== undefined) combined.push([anchor, anchor, ' ']);
    combined.push(...clipStringRanges(group, getText));
  }
  return combined;
}

function clipStringRanges({ ranges, from, to }, getText) {
  let offset = 0;
  const clipped = [];
  for (const [start, end, cooked] of ranges) {
    const left = Math.max(0, from - offset);
    const right = Math.min(cooked.length, to - offset);
    offset += cooked.length;
    if (left >= right) continue;
    const positions = cookedLiteralOffsets(getText(start, end), cooked);
    clipped.push([start + positions[left], start + positions[right], cooked.slice(left, right)]);
  }
  return clipped;
}

function restoreConditions(conditions, previous) {
  conditions.clear();
  for (const [key, value] of previous) conditions.set(key, value);
}

function* unknownStringPath(node, conditions) {
  if (node.type === 'Identifier' || node.type === 'Literal') {
    yield [null];
    return;
  }
  const previous = new Map(conditions);
  conditions.clear();
  try {
    yield [null];
  } finally {
    restoreConditions(conditions, previous);
  }
}

function selectedBranch(node) {
  if (node.type === 'ConditionalExpression') {
    const test = staticTruthiness(node.test);
    if (test !== undefined) return test ? node.consequent : node.alternate;
  } else if (node.type === 'LogicalExpression') {
    if (node.operator === '??') {
      const left = unwrapTypeExpression(node.left);
      if (left.type === 'Literal') return left.value === null ? node.right : left;
    } else {
      const left = staticTruthiness(node.left);
      if (left !== undefined) return left === (node.operator === '&&') ? node.right : node.left;
    }
  }
}

function* enabledClassKeys(node) {
  const seen = new Set();
  const enabled = [];
  for (const prop of objectPropertiesInReverse(node)) {
    if (!prop) break;
    const key = propertyName(prop);
    if (key === undefined) {
      if (prop.computed && prop.key.type !== 'Literal') break;
      continue;
    }
    if (seen.has(key)) continue;
    seen.add(key);
    if (prop.kind !== 'init' || prop.method) continue;
    if (staticTruthiness(prop.value)) enabled.push(unwrapTypeExpression(prop.key));
  }
  yield* enabled.reverse();
}

export function cookedLiteralOffsets(raw, cooked) {
  if (raw.length === 0 && cooked) return Array(cooked.length + 1).fill(0);
  if (cooked === undefined || cooked === raw)
    return Array.from({ length: raw.length + 1 }, (_, index) => index);
  const offsets = [];
  for (const { 0: unit, index } of raw.matchAll(
    /\\(?:\r\n|u\{[\da-fA-F]+\}|u[\da-fA-F]{4}|x[\da-fA-F]{2}|[0-3][0-7]{1,2}|[4-7][0-7]|[\s\S])|\r\n|[\s\S]/g,
  )) {
    if (/^\\[\r\n\u2028\u2029]/u.test(unit)) continue;
    offsets.push(index);
    if (unit.startsWith('\\u{') && Number.parseInt(unit.slice(3, -1), 16) > 0xffff)
      offsets.push(index);
  }
  offsets.push(raw.length);
  return offsets;
}

function stringContentRange(node) {
  if (!node) return;
  node = unwrapTypeExpression(node);
  const cooked = staticStringValue(node);
  if (cooked != null) return [node.start + 1, node.end - 1, cooked];
}

export function concatenatedStringRanges(node) {
  if (!node) return;
  node = unwrapTypeExpression(node);
  const selected = selectedBranch(node);
  if (selected) return concatenatedStringRanges(selected);
  const joined = classArrayJoin(node);
  if (joined?.ranges.length && joined.ranges.every((part) => part !== undefined))
    return joinStringRanges(joined);
  if (node.type === 'TemplateLiteral' && node.expressions.length > 0) {
    const ranges = [];
    for (const [index, quasi] of node.quasis.entries()) {
      const { cooked } = quasi.value;
      if (cooked == null) return;
      const start = quasi.start + 1;
      ranges.push([start, quasi.end - (quasi.tail ? 1 : 2), cooked]);
      if (quasi.tail) continue;
      const expression = concatenatedStringRanges(node.expressions[index]);
      if (!expression) return;
      ranges.push(...expression);
    }
    return ranges;
  }
  if (node.type === 'BinaryExpression' && node.operator === '+') {
    const left = concatenatedStringRanges(node.left);
    const right = concatenatedStringRanges(node.right);
    if (left && right) return [...left, ...right];
  } else {
    const range = stringContentRange(node);
    if (range) return [range];
  }
}

export function staticStringExpression(node) {
  return concatenatedStringRanges(node)
    ?.map(([, , cooked]) => cooked)
    .join('');
}

export function* definiteClassRanges(node, includePossible = false) {
  if (!node) return;
  node = unwrapTypeExpression(node);
  const joined = classArrayJoin(node);
  if (node.type === 'ArrayExpression') {
    for (const item of arrayElements(node)) yield* definiteClassRanges(item, includePossible);
  } else if (node.type === 'ConditionalExpression' || node.type === 'LogicalExpression') {
    const selected = selectedBranch(node);
    if (selected) yield* definiteClassRanges(selected, includePossible);
    else if (includePossible) {
      if (node.type === 'ConditionalExpression') {
        yield* definiteClassRanges(node.consequent, true);
        yield* definiteClassRanges(node.alternate, true);
      } else {
        if (node.operator !== '&&') yield* definiteClassRanges(node.left, true);
        yield* definiteClassRanges(node.right, true);
      }
    }
  } else if (node.type === 'ObjectExpression') {
    for (const key of enabledClassKeys(node)) {
      if (key.type === 'Identifier') {
        if (key.end - key.start === key.name.length) yield [[key.start, key.end]];
      } else {
        const ranges = concatenatedStringRanges(key);
        if (ranges) yield ranges;
      }
    }
  } else if (joined) {
    if (!canFlattenJoin(joined)) return;
    const ranges = joinStringRanges(joined);
    if (ranges.length > 0) yield ranges;
  } else {
    const ranges = concatenatedStringRanges(node);
    if (ranges) yield ranges;
  }
}

function joinStringRanges({ array, ranges: parts, separator }) {
  const fragments = [];
  let previous = false;
  for (const ranges of parts) {
    if (!ranges) continue;
    if (separator && previous) {
      const anchor = fragments.at(-1)?.[1] ?? ranges[0]?.[0] ?? array.start;
      fragments.push([anchor, anchor, separator]);
    }
    fragments.push(...ranges);
    previous = true;
  }
  return fragments;
}

function hasJoinedBranches({ elements }) {
  return elements.some((element) => element && containsBranch(element));
}

function canFlattenJoin(joined) {
  return (
    joined.ranges.every((part) => part !== undefined) ||
    (/^\s+$/u.test(joined.separator) && !hasJoinedBranches(joined))
  );
}

function joinedArrayView(node, joined, parent, visit, unwrapReactive) {
  const { loc, range } = joined.array;
  const array = { type: 'ArrayExpression', loc, range, parent, elements: [] };
  visit(node, array);
  if (!canFlattenJoin(joined)) return array;
  for (const [index, item] of joined.elements.entries()) {
    if (!joined.ranges[index])
      array.elements.push(expressionView(item, array, visit, unwrapReactive));
  }
  const fragments = joinStringRanges(joined);
  if (fragments.length > 0) {
    const literal = { type: 'Literal', loc: array.loc, range: array.range, parent: array };
    visit(node, literal, fragments);
    array.elements.unshift(literal);
  }
  return array;
}

export function expressionView(node, parent, visit = () => {}, unwrapReactive = false) {
  if (!node) return node;
  const argument = unwrapReactive && reactiveArgument(node);
  if (argument) {
    visit(node);
    return expressionView(argument, parent, visit, unwrapReactive);
  }
  const joined = classArrayJoin(node);
  if (joined) return joinedArrayView(node, joined, parent, visit, unwrapReactive);
  const copy = {
    ...node,
    type: node.type,
    loc: node.loc,
    range: node.range,
    raw: node.raw,
    parent,
  };
  visit(node, copy);
  if (copy.type !== node.type) return copy;
  if (returnsEitherOperand(node)) {
    // The Tailwind matcher treats every logical left operand as a condition.
    delete copy.left;
    delete copy.right;
    copy.type = 'ConditionalExpression';
    copy.consequent = expressionView(node.left, copy, visit, unwrapReactive);
    copy.alternate = expressionView(node.right, copy, visit, unwrapReactive);
    return copy;
  }
  for (const key of visitorKeys[node.type] ?? []) {
    copy[key] = Array.isArray(node[key])
      ? node[key].map((child) => expressionView(child, copy, visit, unwrapReactive))
      : expressionView(node[key], copy, visit, unwrapReactive);
  }
  return copy;
}
