# DADS UI Registry

Unofficial source-owned Tailwind CSS 4 component registry for the [Digital Agency Design System (DADS)](https://design.digital.go.jp/dads/), supporting React (`shadcn`) and Vue (`shadcn-vue`).

## Development

Requires pnpm and Bun.

```sh
ni --frozen-lockfile
nr dev
```

- React catalogue: `http://127.0.0.1:4321/`
- Vue catalogue: `http://127.0.0.1:4321/vue/`
- Registries: `/r/registry.json` (React), `/r/vue/registry.json` (Vue)

Run `nr build` to output static catalogues and registries to `dist/`.

## Install

### React

Add the registry to your app's `components.json`:

```json
{
  "registries": {
    "@dads": "http://127.0.0.1:4321/r/{name}.json"
  }
}
```

Install components:

```sh
nlx shadcn add @dads/button
```

In your global stylesheet, set the cascade order before importing Tailwind:

```css
@layer ui-sdk, theme, base, components, utilities;
@import 'tailwindcss';
```

### Vue

Add the registry to your app's `components.json`:

```json
{
  "registries": {
    "@dads-vue": "http://127.0.0.1:4321/r/vue/{name}.json"
  }
}
```

Install components:

```sh
nlx shadcn-vue add @dads-vue/button
```

Import Tailwind and the installed theme stylesheet in your global CSS:

```css
@layer ui-sdk, theme, base, components, utilities;
@import 'tailwindcss';
@import './ui/dads-theme.css';
```

## Scripts

| Command       | Description                  |
| ------------- | ---------------------------- |
| `nr fmt`      | Format files with oxfmt      |
| `nr check`    | Run type checks and lint     |
| `nr test`     | Run unit and component tests |
| `nr test:e2e` | Run Playwright E2E tests     |

## License

[MIT](LICENSE) · [Upstream licenses and notices](licenses/NOTICE.md)
