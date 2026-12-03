# DADS UI registry

Source-owned Tailwind CSS 4 components for the [Digital Agency Design System (DADS)](https://design.digital.go.jp/dads/). Both React 19 (`shadcn`) and Vue 3.5 (`shadcn-vue`) provide [all 47 non-deprecated guide entries](packages/core/catalog.json). Both copy the relevant component, Tailwind recipe and any shared model into your application. You edit those files directly; the workspace packages are not runtime dependencies of your app.

This is an **unofficial** implementation of DADS β 2.18.3, not a Digital Agency product or an accessibility certification. The [four-layer workspace](docs/architecture.md) keeps tokens, styles and DADS behavior independent of React and Vue. Coordinated interactions use [Vercel UI SDK](https://ui-sdk.dev/docs); native controls retain their browser behavior.

## 1. Serve the registry

Use pnpm 12.16.1 for dependencies and Bun 1.4.5 for the development server, build and tests. The examples use `@antfu/ni`: `ni` installs with pnpm and `nr` runs package scripts. From this checkout:

```sh
ni --frozen-lockfile
nr dev
```

Open the [React catalogue](http://127.0.0.1:4321/) to search all 47 components, or the [Vue catalogue](http://127.0.0.1:4321/vue/) to try the Button and Combobox in a working form and browse the [45 other Vue examples](app/vue/examples/). They are separate HTML entries in the same [Vite project](vite.config.ts), using the official React (Fast Refresh) and Vue (SFC and hot reload) plugins.

The same server provides `/r/registry.json` for React and `/r/vue/registry.json` for Vue. Keep it running while installing components. `nr build` writes both pages and registries to `dist/` for static hosting. Nothing is published automatically.

## 2. Install into your app

### React: `@dads`

Start with a React 19 + TypeScript + Tailwind CSS 4 app configured for shadcn. If it is not already configured, set up the app's CSS, import alias and shadcn `components.json` first (see the [shadcn installation guide](https://ui.shadcn.com/docs/installation)). Keep your existing aliases, adding this namespace to `components.json`:

```json
{
  "registries": { "@dads": "http://127.0.0.1:4321/r/{name}.json" }
}
```

In the **application** (not this checkout):

```sh
nlx shadcn@4.23.1 add @dads/button
```

The CLI copies `button.tsx`, its `button.styles.ts` recipe, the shared `dads-theme.css` and the notices into `dads/` under your configured UI directory. The CLI adds the DADS token bindings, custom variants, and utilities to the Tailwind stylesheet configured in `components.json`; it does not reset your palette. If you are upgrading a recipe that uses older custom variants or utilities, see the [class migration table](docs/tailwind-utility-migration.md). Edit the TSX for markup or the adjacent recipe for Tailwind utilities. For example, if the UI alias is `@/components/ui` and `@` maps to `src`, the destination is `src/components/ui/dads/`. A single button adds just [`cn`](https://github.com/shadcn-ui/cn) to an existing React app, not the UI SDK or other components. `nlx shadcn@4.23.1 add @dads/tab` also installs the matching UI SDK packages. Each item's `registryDependencies` resolves its shared files. The DADS-deprecated Bottom Navigation and Scroll Top Button are not distributed. If you installed them previously, the copied source in your application is not removed automatically.

In the app's global stylesheet, establish the cascade order **before** importing Tailwind. The installed TSX imports the shared tokens. `shadcn add` adds the `@theme inline` bindings to the stylesheet configured in `components.json`, enabling utilities such as `bg-dads-key-900` and `font-dads`. `font-dads` is `"Noto Sans JP", sans-serif`. Load that face in the document; the installed stylesheet names the family and does not download it. The [typography guide](https://design.digital.go.jp/dads/foundations/typography/) uses a variable `Noto Sans JP` stylesheet with `display=swap`. Standard spacing and radius utilities such as `px-4` and `rounded-lg` follow the DADS tokens inside each component. Keep those bindings when editing the file. Import the global stylesheet once from the app entry and keep both the installed component and its `.styles.ts` file within Tailwind's source scan.

```css
@layer ui-sdk, theme, base, components, utilities;
@import 'tailwindcss';
```

```tsx
import { Button } from '@/components/ui/dads/button';

export function SaveDraft({ save }: { save: () => void }) {
  return <Button onClick={save}>下書きを保存</Button>;
}
```

[`@dads/tab`](app/react/examples/tab.tsx) offers three distinct interactions. Omit `mode` for service content: Tab visits each link, and Enter reveals the selected panel and focuses its heading. Use `mode="application"` for an arrow-key tablist inside a tool, and `mode="links"` with `href` values and `currentValue` for navigation between actual pages. Do not use a tablist to imitate page links.

For [`@dads/progress-indicator`](app/react/examples/progress-indicator.tsx), pass `null` for an unknown amount. A numeric `value={99.6}` is still in progress: the printed `100%` is rounded, but assistive technology and the graphic retain `99.6`. For announced work, keep the component mounted and set `active={false}` when the operation actually ends.

[`@dads/date-picker`](app/react/examples/date-picker.tsx) defaults to direct input with no calendar trigger. Set `layout="separated"` for separate boxes or pass `withCalendar` to either layout for a popup. Without explicit limits the grid starts on today's local anniversary one year ago and ends **the day before** the anniversary one year ahead. With year and month typed but day blank, opening the popup shows that month (or the nearest available month). Opening does not choose a day. This default range is not a restriction on typed dates: use explicit `min` and `max` (both inclusive) if the form should enforce a range.

For [fixed-keyword search shortcuts](app/react/examples/search-box.tsx), pass `shortcuts={{ keywords: ['申請書', '手引き'], onSelect: search }}`. In [Vue](app/vue/examples/search-box.vue), pass `:shortcuts="{ keywords: ['申請書', '手引き'] }"` and listen with `@select-shortcut="search"`. Each action passes the selected keyword to your search handler without submitting the form or changing its current draft. Omit `shortcuts` when you do not offer preset searches.

The [React](app/react/examples/table.tsx) and [Vue](app/vue/examples/table.vue) data table examples show row selection, select-all, sorting, and a column menu. Set `selectable` on `Table` to highlight rows with a checked checkbox in the first cell. For a compact selection column, use DADS `Checkbox` as the only content of each first cell, pass `label=""`, and name the input with `aria-label` or `aria-labelledby`. Checkboxes with visible labels retain the regular cell layout. Keep selection state in your application and use `Checkbox`'s `indeterminate` state when only some rows in the current scope are selected.

Import `TableSortHeader` from the table item. Pass `direction` only for the active column and update your data order from `onSort` (React) or `@sort` (Vue). For a column menu, install the `menu-list-box` item and place its `iconOnly` trigger with an icon and a column-specific `label` in `actions` (React) or `#actions` (Vue). The table does not install the menu or manage its commands for you.

For attachments, `nlx shadcn@4.23.1 add @dads/file-upload` installs the native chooser and editable validation/drop behavior. The [working example](app/react/examples/file-upload.tsx) allows five files, at most 5 MiB per file and 10 MiB in total. Good and invalid rows stay together so a user can correct one without reselecting the rest. Window-wide drops require a separate checkbox; set `dropArea="local"` or `dropArea="none"` to omit that option. Validate uploads independently on the server.

See [`app/react/examples/`](app/react/examples/) for an actual React use of every item. In code copied from this checkout, replace `@dads-ui/react/…` with the application's UI alias.

### Vue: `@dads-vue`

Use a Vue 3.5 + TypeScript + Tailwind CSS 4 app configured for [shadcn-vue](https://www.shadcn-vue.com/). Add `"@dads-vue": "http://127.0.0.1:4321/r/vue/{name}.json"` to the `registries` object in its `components.json`, then run:

```sh
nlx shadcn-vue@2.9.0 add @dads-vue/button @dads-vue/combobox
```

Files go directly in `aliases.ui`. For example, with `@/ui` mapped to `src/ui`, import the installed theme once in `src/style.css` and load that stylesheet from the app entry. Unlike the React installer, the Vue registry ships its Tailwind bindings inside this CSS file.

```css
@layer ui-sdk, theme, base, components, utilities;
@import 'tailwindcss';
@import './ui/dads-theme.css';
```

```vue
<script setup lang="ts">
import { ref } from 'vue';
import DadsButton from '@/ui/button.vue';
import DadsCombobox from '@/ui/combobox.vue';

const city = ref<string | null>(null);
</script>

<template>
  <DadsCombobox
    v-model="city"
    mode="selection"
    label="市区町村"
    name="city"
    :options="['札幌', '東京', '大阪']"
  />
  <DadsButton variant="outline" @click="city = null">選択を解除</DadsButton>
</template>
```

Components forward native attributes such as `autocomplete` or `aria-describedby` to their native element. The installed source type-checks with vue-tsc's default `vueCompilerOptions`. To have vue-tsc check those attributes, opt into `"fallthroughAttributes": true`; if you also enable `strictTemplates`, add `"dataAttributes": ["data-*"]`.

`mode="selection"` accepts only listed values; `mode="suggestion"` allows free text. Use the default slot for button content and `#option="{ option }"` for custom option content. See the [working form](tests/vue/ModelForm.vue) for `v-model`, slots and native form submission without React.

## 3. Make a local design system

To change the brand once, override the installed tokens in the app's stylesheet, either at `:root` or on a service-specific container. For example:

```css
:root {
  --color-key-900: #006247;
  --color-key-1000: #004c38;
  --color-key-1200: #003426;
  --dads-radius-md: 1rem;
  --dads-space: 0.375rem;
}
```

The default medium button has a blue fill (`#0017c1`), an 8px radius and 16px inline padding. With those overrides the same button has a green fill, a 16px radius and 24px inline padding. Not all dimensions should scale together: minimum hit areas, focus rings, status colors and media layout have separate requirements.

For a one-off change, pass Tailwind utilities to the component: `<Button className="px-8 rounded-none">保存</Button>`. The button calls `cn(base, variants[variant], sizes[size], className)` so the caller's `px-8` replaces its default `px-4`; no `!important` or CSS override is needed. To change the default across your app, edit the `md` entry of `sizes` in the installed `button.styles.ts` (for example `min-w-24` → `min-w-28`). Both adapters use this same recipe.

For a structural change, edit the installed TSX directly. For example, keep the opening attributes of the self-closing native `<button>` in `Button` and replace its final `/>` with `><span aria-hidden="true">✓ </span>{props.children}</button>`. This preserves `type`, `disabled`, the accessible name and existing event props; test with both a keyboard and pointer. The source registry and other applications are unchanged. Compare screenshots of the [standard](docs/images/standard.png) and [locally edited](docs/images/local.png) app. Review diffs before re-adding or overwriting locally edited files. Retain all installed license notices when redistributing.

## Run the checks

Install Chromium once with `na exec playwright install chromium` (or set `CHROME_PATH` to a compatible executable). No separate dev server is needed for tests.

| Command       | What it checks                                                                                                                                                                                                        |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `nr fmt`      | Format the workspace with oxfmt. Use `nr fmt --check` to verify it or pass paths to format selected files.                                                                                                            |
| `nr check`    | Strict TS/TSX, strict Vue templates and type-aware Oxlint.                                                                                                                                                            |
| `nr test`     | Bun tests for the registry, tokens and tool lifecycle, then Vitest Browser Mode for React and Vue. To run a mounted test alone: `na exec vitest run textarea`.                                                        |
| `nr test:e2e` | Playwright builds and drives the catalogue: page and form interactions, WebMCP, registry URLs, and automated accessibility and overflow checks at 320px and 1280px. For one flow: `nr test:e2e agent-bridge.spec.ts`. |

## Developer references

- [DADS contracts](packages/core/catalog.json) · [upstream sources](packages/core/sources.json) · [framework boundary and next-adapter recipe](docs/architecture.md)
- [App tools and optional WebMCP](docs/agent-tools.md) · [TypeScript conventions](.agents/skills/typescript-best-practices/SKILL.md)
- [Verification workflow](.agents/skills/verify-registry/SKILL.md) · [official specimen comparisons](docs/reference-comparisons.md)
- [Project license](LICENSE) · [upstream licenses and attributions](licenses/NOTICE.md)
