# DADS UI Registry

Unofficial source-owned Tailwind CSS 4 component registry for the [Digital Agency Design System (DADS)](https://design.digital.go.jp/dads/), for React and Vue. The `dads` CLI copies each component into your app together with browser tests that check its DADS and accessibility contract.

**Docs and previews: <https://dads.hayatosc.dev>** · [llms.txt](https://dads.hayatosc.dev/llms.txt)

This is an unofficial project; the Digital Agency does not provide it.

## Quick start

In a Vite app with Tailwind CSS 4 (React 19 or Vue 3):

```sh
npx @dads-ui/cli@latest init
npx playwright install chromium
npx @dads-ui/cli@latest add button
npm run test:dads
```

Then `import { Button } from '@/components/dads/button'` (with the `@` alias mapped to `src`, as shadcn setups do; otherwise import by relative path). Other commands: `dads add --all`, `dads list`, `dads diff [name]` ([CLI reference](https://dads.hayatosc.dev/docs/cli), [updating](https://dads.hayatosc.dev/docs/updating)).

Apps that already use shadcn/ui or shadcn-vue can add the same components without the contract tests ([guide](https://dads.hayatosc.dev/docs/shadcn)):

```sh
npx shadcn@latest add https://dads.hayatosc.dev/r/shadcn/react/button.json
npx shadcn-vue@latest add https://dads.hayatosc.dev/r/shadcn/vue/button.json
```

## Details

The theme uses the names of the official [`@digital-go-jp/tailwind-theme-plugin`](https://github.com/digital-go-jp/tailwind-theme-plugin) v4 theme, bound to the tokens in `tokens.css`: colours (`bg-key-900`, `text-solid-gray-800`), text styles that each set size, weight, line height and letter spacing (`text-std-16N-170`, `text-dns-16B-130`, `text-oln-16B-100` and the rest), weights (`font-700`), line heights (`leading-170`), radii (`rounded-8`) and elevation (`shadow-1`). The components use these names for their type instead of Tailwind's `text-base`, `font-bold` or `leading-normal`, so an app's own scales do not change them. In your app, the official colours replace Tailwind's palettes of the same names (`blue-500` and the rest); Tailwind's other palettes and its `950` shades stay. DADS has no spacing token: the components scope `--spacing` to their own default, which an app's `--spacing` declared with `@theme inline` still overrides. The components merge caller classes with a `cn` that knows these names; when your own code merges them with `cn` or `tailwind-merge`, register them as `dads-cn.ts` does, since otherwise `text-std-16N-170` and `shadow-1` are read as colours. `eslint-plugin-better-tailwindcss` reports the official `*-opacity-gray-*` colours as the removed `bg-opacity-*` utilities, so the components write those colours as `black/…`.

`init` detects the framework, writes `dads.json`, installs the theme, wires it into your global stylesheet after `@import 'tailwindcss';` with the cascade order `@layer ui-sdk, theme, base, components, utilities;`, and adds a browser-mode `vitest.config.ts` plus a `test:dads` script. When it finds the global stylesheet, it also writes an `oxlint.config.ts` that extends [`@dads-ui/oxlint-config`](packages/oxlint-config) and a `lint:dads` script; if the app already has an Oxlint config, extend `dads()` from that package yourself. It writes `dads.json` last, so a setup interrupted by a network or install failure can simply run again; pass `--force` to set up again over an existing `dads.json`, which keeps its values and your edited theme files.

`add` copies each component into its own directory under `src/components/dads/`, with its contract test, and installs dependencies at exact versions. Styles and logic that several components share in this repository are bundled into each component's directory, trimmed to what it uses, so editing that code in one component leaves the others unchanged. The theme lands in `dads-theme/`: edit `tokens.css` to restyle every component, or override its custom properties in your own stylesheet. If a requested component's files were edited locally, nothing is written unless you confirm or pass `--overwrite`; edited files of dependencies are kept, except with `--overwrite`, which replaces them too. `--dry-run` lists the files and packages without changing anything. Unknown names fail before any download, with close names suggested. When a package install fails, the files stay in place and the error names the install commands left to run.

`lint:dads` runs Oxlint with `eslint-plugin-better-tailwindcss` and the DADS class rules: unknown, conflicting or misordered Tailwind classes, colours outside the DADS tokens, and radii, shadows, font sizes or line heights outside the DADS scales fail everywhere, and application code also follows the DADS Foundations (14px minimum text, weights 400 and 700, contrast-safe greys, DADS radii and elevation). The installed components set their type only with the DADS text styles, weights and line heights, and skip the remaining Foundations rules, since some of their parts are sized by the component specs. Oxlint does not lint Vue templates yet, so in `.vue` files only classes in `<script>` are checked.

The registry serves only the latest version. Run `bun scripts/registry.ts <dir>` to write it to a local directory, which `--registry` also accepts.

## Development

Requires pnpm and Bun (versions in `mise.toml`).

```sh
ni --frozen-lockfile
nr dev
```

The docs run at `http://127.0.0.1:4322/`, with the registries at `/r/react/registry.json`, `/r/vue/registry.json` and the shadcn format at `/r/shadcn/<framework>/registry.json`. `nr build` writes the site, the registries, `llms.txt`, `llms-full.txt`, a Markdown copy of each page and `sitemap.xml` to `apps/docs/dist/`. The production URL lives in `scripts/site.ts` and the CLI's `defaultRegistry`; a unit test keeps them equal.

## Deploy and release

- **Docs and registry**: Cloudflare Workers Builds deploys every push to `main` (build `pnpm install --frozen-lockfile && pnpm run build`, deploy `cd apps/docs && pnpm exec wrangler deploy`; tool versions in its `NODE_VERSION`, `BUN_VERSION` and `PNPM_VERSION` build variables). Manage it with `cf builds workers get <tag>` or in the dashboard under the `dads-ui-docs` Worker > Settings > Builds. `wrangler.jsonc` binds the Worker to the custom domain `dads.hayatosc.dev`. To deploy by hand: `nr build && cd apps/docs && bunx wrangler deploy`.
- **npm packages**: bump `version` in `packages/cli/package.json` or `packages/oxlint-config/package.json`, merge, and push a `v<version>` tag. `.github/workflows/release.yml` publishes each package whose version is not on npm yet with npm trusted publishing (each package trusts `hayatosc/dads-ui-sdk`, workflow `release.yml`, environment `npm`; see `npm trust list <package>`).

## Scripts

| Command       | Description                  |
| ------------- | ---------------------------- |
| `nr fmt`      | Format files with oxfmt      |
| `nr check`    | Run type checks and lint     |
| `nr test`     | Run unit and component tests |
| `nr test:e2e` | Run Playwright E2E tests     |

## License

[MIT](LICENSE) · [Upstream licenses and notices](licenses/NOTICE.md)
