import { rules } from './rules.mjs';
import {
  concatenatedStringRanges,
  cookedLiteralOffsets,
  expressionView,
  possibleStringPaths,
  boundedStringGroups,
  mergeBoundedGroups,
  isInterpolatedClassString,
  hasBranchingInterpolation,
  classMergerArguments,
  returnsEitherOperand,
  classArrayJoin,
  staticPropValues,
  staticStringExpression,
} from './tailwind-class-expressions.mjs';

function assignmentRule(name, rule) {
  return {
    meta: { ...rule.meta, fixable: undefined },
    create(context) {
      const vue = context.filename.endsWith('.vue');
      if (!/\.(?:vue|[cm]?[jt]s|[jt]sx)$/u.test(context.filename)) return {};
      const source = context.sourceCode;
      const virtualBase = source.text.length + 1;
      const virtualOffsets = [];
      const virtualText = new Map();
      function cook(node, copy, raw, cooked, prefix, content) {
        const [start] = node.range;
        const suffix = prefix + content.length;
        const rendered = raw.slice(0, prefix) + cooked + raw.slice(suffix);
        const first = virtualBase + virtualOffsets.length;
        copy.range = [first, first + rendered.length];
        virtualText.set(first, rendered);
        for (let index = 0; index < prefix; index++) virtualOffsets.push(start + index);
        for (const index of cookedLiteralOffsets(content, cooked).slice(0, -1))
          virtualOffsets.push(start + prefix + index);
        for (let index = suffix; index <= raw.length; index++) virtualOffsets.push(start + index);
        return rendered;
      }
      function foldConcatenation(
        node,
        copy,
        ranges = concatenatedStringRanges(node),
        from = 0,
        to,
      ) {
        if (!ranges) return;
        const quasi = copy.type === 'TemplateElement';
        const quote = quasi ? '`' : "'";
        const first = virtualBase + virtualOffsets.length;
        let value = '';
        virtualOffsets.push(node.range[0]);
        for (const [start, end, cooked] of ranges) {
          value += cooked;
          const raw = source.text.slice(start, end);
          for (const offset of cookedLiteralOffsets(raw, cooked).slice(0, -1))
            virtualOffsets.push(start + offset);
        }
        const contentStart = first - virtualBase + 1;
        const end =
          to === undefined || to === value.length
            ? ranges.at(-1)[1]
            : virtualOffsets[contentStart + to];
        if (to !== undefined) virtualOffsets.length = contentStart + to;
        if (from > 0) virtualOffsets.splice(contentStart, from);
        value = value.slice(from, to);
        virtualOffsets.push(end, node.range[1]);
        if (!quasi) copy.type = 'Literal';
        copy.value = quasi ? { raw: value, cooked: value } : value;
        copy.raw = quote + value + quote;
        copy.range = [first, first + copy.raw.length];
        virtualText.set(first, copy.raw);
      }
      let assignmentReports;
      const duplicatePositions = name === 'no-duplicate-classes' ? new Set() : undefined;
      const listeners = rule.create({
        id: context.id,
        cwd: context.cwd,
        settings: context.settings,
        sourceCode: {
          lines: source.lines,
          getText: (node) => virtualText.get(node.range?.[0]) ?? source.getText(node),
          getLocFromIndex: (index) =>
            source.getLocFromIndex(
              index < virtualBase ? index : virtualOffsets[index - virtualBase],
            ),
          getIndexFromLoc: (loc) => source.getIndexFromLoc(loc),
        },
        options: context.options,
        report: ({ data, message, loc }) => {
          if (duplicatePositions) {
            const key = `${loc.start.line}:${loc.start.column}`;
            if (duplicatePositions.has(key)) return;
            duplicatePositions.add(key);
          }
          if (assignmentReports) {
            const key = JSON.stringify([message, data, loc]);
            if (assignmentReports.has(key)) return;
            assignmentReports.add(key);
          }
          context.report({ data, message, loc });
        },
      });
      function lintExpression(
        expression,
        parent,
        listener,
        target = expression,
        unwrapReactive = false,
      ) {
        if (!expression) return;
        let view;
        const root = expressionView(
          expression,
          parent,
          (node, copy, ranges) => {
            if (node === target) view = copy;
            if (
              copy?.type === 'Literal' &&
              typeof node.value === 'string' &&
              node.raw.includes('\\')
            ) {
              copy.raw = cook(node, copy, node.raw, node.value, 1, node.raw.slice(1, -1));
            } else if (copy?.type === 'TemplateElement' && node.type === 'TemplateElement') {
              const { raw: content, cooked } = node.value;
              const raw = source.getText(node);
              const prefix = raw.startsWith('`') || raw.startsWith('}') ? 1 : 0;
              if (cooked != null && content !== cooked && raw.startsWith(content, prefix)) {
                cook(node, copy, raw, cooked, prefix, content);
                copy.value = { raw: cooked, cooked };
              }
            }
            if (
              ranges ||
              (copy &&
                ((node.type === 'BinaryExpression' && node.operator === '+') ||
                  (node.type === 'TemplateLiteral' && node.expressions.length > 0)))
            )
              foldConcatenation(node, copy, ranges);
          },
          unwrapReactive,
        );
        try {
          listener(target === expression ? root : view);
        } finally {
          virtualOffsets.length = 0;
          virtualText.clear();
        }
      }
      function lintInitializer(id, init, append = false, supplemental = false) {
        if (!init) return;
        const declaration = { type: 'VariableDeclarator', loc: init.loc, range: init.range };
        declaration.id = { type: 'Identifier', name: id.name, parent: declaration };
        if (append || supplemental) {
          const onlyAcrossGaps = supplemental && !hasBranchingInterpolation(init);
          assignmentReports = new Set();
          try {
            for (const path of possibleStringPaths(init)) {
              const groups = Array.from(boundedStringGroups(path, append));
              if (name === 'no-duplicate-classes') {
                if (groups.length > (onlyAcrossGaps ? 1 : 0)) {
                  const combined = mergeBoundedGroups(groups, (start, end) =>
                    source.text.slice(start, end),
                  );
                  lintAppendRanges(init, declaration, combined);
                }
              } else {
                for (const { ranges, from, to } of groups)
                  lintAppendRanges(init, declaration, ranges, from, to);
              }
            }
          } finally {
            assignmentReports = undefined;
          }
          return;
        }
        lintExpression(
          init,
          declaration,
          (view) => {
            declaration.init = view;
            listeners.VariableDeclarator(declaration);
          },
          init,
          vue,
        );
      }
      function lintAppendRanges(node, declaration, ranges, from, to) {
        const literal = { type: 'Literal', loc: node.loc, range: node.range, parent: declaration };
        foldConcatenation(node, literal, ranges, from, to);
        declaration.init = literal;
        try {
          listeners.VariableDeclarator(declaration);
        } finally {
          virtualOffsets.length = 0;
          virtualText.clear();
        }
      }
      function lintPattern(node) {
        if (!node) return;
        if (node.type === 'AssignmentPattern') {
          if (node.left.type === 'Identifier') {
            lintInitializer(node.left, node.right);
          } else lintPattern(node.left);
        } else if (node.type === 'ObjectPattern') {
          for (const prop of node.properties) {
            if (prop.type === 'Property') lintPattern(prop.value);
          }
        } else if (node.type === 'ArrayPattern') {
          for (const element of node.elements) lintPattern(element);
        }
      }
      function CallExpression(node) {
        if (classArrayJoin(node)) return;
        let root = node;
        for (let child = node; child.parent; child = child.parent) {
          if (returnsEitherOperand(child.parent) && child.parent.left === child)
            root = child.parent;
        }
        lintExpression(root, root.parent, listeners.CallExpression, node);
        for (const argument of classMergerArguments(node))
          lintAcrossGaps({ name: 'className' }, argument);
      }
      function lintParameters(node) {
        for (const parameter of node.params) {
          lintPattern(parameter.type === 'TSParameterProperty' ? parameter.parameter : parameter);
        }
      }
      function lintAcrossGaps(id, value) {
        if (!value) return;
        if (
          hasBranchingInterpolation(value) ||
          (name === 'no-duplicate-classes' && isInterpolatedClassString(value))
        )
          lintInitializer(id, value, false, true);
      }
      function lintDeclaration(node) {
        if (vue && node.id.type !== 'Identifier') lintPattern(node.id);
        lintExpression(node, node.parent, listeners.VariableDeclarator, node, vue);
        if (node.id.type === 'Identifier') lintAcrossGaps(node.id, node.init);
      }
      if (!vue) {
        return {
          CallExpression,
          VariableDeclarator: lintDeclaration,
          JSXOpeningElement(node) {
            lintExpression(node, node.parent, listeners.JSXOpeningElement);
            for (const spread of node.attributes) {
              if (
                spread.type === 'JSXAttribute' &&
                spread.name.type === 'JSXIdentifier' &&
                spread.name.name === 'className' &&
                spread.value?.type === 'JSXExpressionContainer'
              )
                lintAcrossGaps(spread.name, spread.value.expression);
              if (spread.type !== 'JSXSpreadAttribute') continue;
              for (const value of staticPropValues(spread.argument, 'className')) {
                lintAcrossGaps({ name: 'className' }, value);
                const element = { ...node, attributes: [] };
                const attribute = {
                  ...spread,
                  type: 'JSXAttribute',
                  name: { type: 'JSXIdentifier', name: 'className' },
                  parent: element,
                };
                const container = {
                  type: 'JSXExpressionContainer',
                  loc: value.loc,
                  range: value.range,
                  parent: attribute,
                };
                attribute.value = container;
                element.attributes.push(attribute);
                lintExpression(value, container, (view) => {
                  container.expression = view;
                  listeners.JSXOpeningElement(element);
                });
              }
            }
          },
        };
      }
      return {
        CallExpression,
        FunctionDeclaration: lintParameters,
        FunctionExpression: lintParameters,
        ArrowFunctionExpression: lintParameters,
        VariableDeclarator: lintDeclaration,
        AssignmentExpression(node) {
          if (!['=', '+=', '||=', '&&=', '??='].includes(node.operator)) return;
          const { left, right } = node;
          const append = node.operator === '+=';
          if (left.type === 'Identifier') lintAssignment(left);
          else if (
            left.type === 'MemberExpression' &&
            left.object.type === 'Identifier' &&
            (left.computed
              ? staticStringExpression(left.property) === 'value'
              : left.property.type === 'Identifier' && left.property.name === 'value')
          ) {
            lintAssignment(left.object);
          } else if (node.operator === '=') lintPattern(left);

          function lintAssignment(id) {
            lintInitializer(id, right, append);
            if (!append) lintAcrossGaps(id, right);
          }
        },
      };
    },
  };
}

export default {
  meta: { name: 'vue-classes' },
  rules: Object.fromEntries(
    Object.entries(rules).map(([name, rule]) => [name, assignmentRule(name, rule)]),
  ),
};
