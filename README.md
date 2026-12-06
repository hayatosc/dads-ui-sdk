# DADS UI Registry

Unofficial source-owned Tailwind CSS 4 component registry for the [Digital Agency Design System (DADS)](https://design.digital.go.jp/dads/), for React and Vue. The `dads` CLI copies each component into your app together with browser tests that check its DADS and accessibility contract.

## Development

Requires pnpm and Bun.

```sh
ni --frozen-lockfile
nr dev
```

- React catalogue: `http://127.0.0.1:4321/`
- Vue catalogue: `http://127.0.0.1:4321/vue/`
- Registries: `/r/react/registry.json`, `/r/vue/registry.json`

Run `nr build` to output static catalogues and registries to `dist/`.

## Install

In a Vite app with Tailwind CSS 4 (React 19 or Vue 3):

```sh
nlx @dads-ui/cli init --registry http://127.0.0.1:4321/r
nlx playwright install chromium
nlx @dads-ui/cli add button
nr test:dads
```

`init` detects the framework, writes `dads.json`, installs the theme, wires it into your global stylesheet after `@import 'tailwindcss';` with the cascade order `@layer ui-sdk, theme, base, components, utilities;`, and adds a browser-mode `vitest.config.ts` plus a `test:dads` script. It also writes an `oxlint.config.ts` that extends [`@dads-ui/oxlint-config`](packages/oxlint-config) and a `lint:dads` script; if the app already has an Oxlint config, extend `dads()` from that package yourself. It writes `dads.json` last, so a setup interrupted by a network or install failure can simply run again; pass `--force` to set up again over an existing `dads.json`, which keeps its values and your edited theme files.

`add` copies each component into its own directory under `src/components/dads/`, with its contract test, and installs dependencies at exact versions. Styles and logic that several components share in this repository are bundled into each component's directory, trimmed to what it uses, so editing that code in one component leaves the others unchanged. The theme lands in `dads-theme/`: edit `tokens.css` to restyle every component, or override its custom properties in your own stylesheet. If a requested component's files were edited locally, nothing is written unless you confirm or pass `--overwrite`; edited files of dependencies are kept. `--dry-run` lists the files and packages without changing anything. Unknown names fail before any download, with close names suggested. When a package install fails, the files stay in place and the error names the install commands left to run.

`lint:dads` runs Oxlint with `eslint-plugin-better-tailwindcss` and the DADS class rules: unknown, conflicting or misordered Tailwind classes and colours outside the DADS tokens fail everywhere, and application code also follows the DADS Foundations (14px minimum text, weights 400 and 700, contrast-safe greys, DADS radii and elevation). The installed components keep only the shared guardrails, since some of their parts are sized by the component specs. Oxlint does not lint Vue templates yet, so in `.vue` files only classes in `<script>` are checked.

The registry serves only the latest version. Run `bun scripts/registry.ts <dir>` to write it to a local directory, which `--registry` also accepts.

## Scripts

| Command       | Description                  |
| ------------- | ---------------------------- |
| `nr fmt`      | Format files with oxfmt      |
| `nr check`    | Run type checks and lint     |
| `nr test`     | Run unit and component tests |
| `nr test:e2e` | Run Playwright E2E tests     |

## License

[MIT](LICENSE) · [Upstream licenses and notices](licenses/NOTICE.md)
