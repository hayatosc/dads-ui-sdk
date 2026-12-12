# @dads-ui/oxlint-config

[Oxlint](https://oxc.rs/docs/guide/usage/linter) rules that keep Tailwind CSS classes within the [Digital Agency Design System (DADS)](https://design.digital.go.jp/dads/), built on [`eslint-plugin-better-tailwindcss`](https://github.com/schoero/eslint-plugin-better-tailwindcss).

This is an unofficial project. Documentation: <https://dads.hayatosc.dev/docs/installation>

`npx @dads-ui/cli init` sets this up for you. To add it to an existing Oxlint config:

```sh
npm install -D -E @dads-ui/oxlint-config oxlint
```

```ts
// oxlint.config.ts
import dads from '@dads-ui/oxlint-config';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [dads({ entryPoint: 'src/index.css', components: 'src/components/dads' })],
});
```

- `entryPoint`: the stylesheet that imports Tailwind CSS and the DADS theme
- `components`: the directory of the installed DADS components (default `src/components/dads`)

Unknown, conflicting or misordered classes, colours outside the DADS tokens, and radii, shadows, font sizes or line heights outside the DADS scales are errors everywhere. Application code also follows the DADS Foundations: 14px minimum text, weights 400 and 700, contrast-safe greys, DADS radii and elevation.

The rule lists are exported (`restrictions`, `componentRestrictions`, `foundationsRestrictions`, `tailwindRules`) for custom setups.

Oxlint does not lint Vue templates yet, so in `.vue` files only classes in `<script>` are checked.

## License

MIT
