# @dads-ui/cli

The `dads` command copies [Digital Agency Design System (DADS)](https://design.digital.go.jp/dads/) components for React 19 and Vue 3 into your app, together with browser tests that check their DADS and accessibility contract. Components are styled with Tailwind CSS 4.

This is an unofficial project. Documentation and previews: <https://dads.hayatosc.dev>

## Quick start

In a Vite app with Tailwind CSS 4:

```sh
npx @dads-ui/cli@latest init
npx playwright install chromium
npx @dads-ui/cli@latest add button
npm run test:dads
```

Use `pnpm dlx`, `bunx` or `yarn dlx` in place of `npx` with other package managers.

## Commands

| Command                       | What it does                                                                                                     |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `dads init`                   | Writes `dads.json`, installs the DADS theme, wires it into your global stylesheet, adds Vitest and Oxlint setups |
| `dads add <name...>`          | Copies components, their dependencies and contract tests into `src/components/dads/`                             |
| `dads add --all`              | Copies every component                                                                                           |
| `dads list`                   | Lists the components in the registry and marks the installed ones (`--json` for scripts)                         |
| `dads diff`                   | Lists installed items whose files differ from the registry                                                       |
| `dads diff <name...>`         | Prints a unified diff between your files and the registry                                                        |
| `dads add <name> --overwrite` | Replaces your copy with the registry version                                                                     |

Common options: `--cwd <dir>` runs in another directory, `--no-install` skips installing npm packages, `add --dry-run` shows the plan without changing anything.

## dads.json

```json
{
  "framework": "react",
  "registry": "https://dads.hayatosc.dev/r",
  "components": "src/components/dads"
}
```

`registry` also accepts a local directory written by `bun scripts/registry.ts <dir>` in the repository, which is useful for private forks.

## License

MIT. Installed components carry the notices of the upstream DADS sources in `src/components/dads/notices/`.
