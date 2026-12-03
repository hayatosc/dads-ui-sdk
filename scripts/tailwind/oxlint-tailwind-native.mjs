import tailwind from 'eslint-plugin-better-tailwindcss';
import { rules } from './rules.mjs';

export default {
  ...tailwind,
  rules: Object.fromEntries(
    Object.entries(rules).map(([name, rule]) => [
      name,
      {
        ...rule,
        create(context) {
          const listeners = rule.create(context);
          // These listeners are routed through the cooked-text adapter.
          if (/\.(?:vue|[cm]?[jt]s|[jt]sx)$/u.test(context.filename)) {
            const {
              VariableDeclarator: _declaration,
              CallExpression: _call,
              JSXOpeningElement: _opening,
              ...remaining
            } = listeners;
            return remaining;
          }
          return listeners;
        },
      },
    ]),
  ),
};
