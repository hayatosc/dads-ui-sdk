# DADS UI registry

A source-owned React 19 and Tailwind CSS 4 component registry for the [Digital Agency Design System (DADS)](https://design.digital.go.jp/dads/). Add a button, a date picker or any of the [49 guide entries](docs/inventory.md) to an application with the shadcn CLI. The resulting TSX and CSS belong to the application; there is no DADS runtime package to subclass. Coordinated interactions use [Vercel UI SDK](https://ui-sdk.dev/docs). Native elements remain native where they already do the job.

This is an **unofficial** implementation of DADS β 2.18.3, not a Digital Agency product or an accessibility certification. React is the first adapter; the [contracts and tokens](docs/architecture.md) do not require React.

## 1. Serve the registry

Use Node ≥24.12. The repository pins its package manager and dependency versions. The commands below use the `@antfu/ni` tools. From this checkout:

```sh
ni --frozen-lockfile
nr build:registry
nr serve:registry
```

Keep that terminal open. `http://127.0.0.1:4321/r/registry.json` lists the items. In a second terminal, run `nr dev` and open the address Vite prints to visit the searchable Japanese specimen catalogue. For example, `/?component=date-picker` shows both exports of `@dads/date-picker`: `DatePicker` for entering or choosing a date, and `Calendar` for a standalone grid with Today (`今日`) and Clear (`削除`). `/?component=agent-bridge` demonstrates explicit, revocable app/browser tool access. Nothing is published remotely.

## 2. Install into your app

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

The CLI copies `button.tsx`, the shared `dads-theme.css` and the notices into `dads/` under your configured UI directory. There is no per-component stylesheet: edit the Tailwind utilities in the copied TSX. For example, if the UI alias is `@/components/ui` and `@` maps to `src`, the destination is `src/components/ui/dads/`. A single button adds just [`cn`](https://github.com/shadcn-ui/cn) to an existing React app, not the UI SDK or other components. `nlx shadcn@4.23.1 add @dads/tab` also installs the matching UI SDK packages. Each item's `registryDependencies` resolves its shared files. The catalogue includes two explicitly deprecated items (`bottom-navigation`, `scroll-top-button`) so legacy apps can opt in; do not start new designs with them.

In the app's global stylesheet, establish the cascade order **before** importing Tailwind. The installed TSX imports the shared tokens. `shadcn add` adds the `@theme inline` bindings to the stylesheet configured in `components.json`, enabling utilities such as `bg-dads-key-900` and `font-dads`. Standard spacing and radius utilities such as `px-4` and `rounded-lg` follow the DADS tokens inside each component. Keep those bindings when editing the file. Import the global stylesheet once from the app entry and keep the installed TSX within Tailwind's source scan.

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

[`@dads/tab`](examples/tab.tsx) offers three distinct interactions. Omit `mode` for service content: Tab visits each link, and Enter reveals the selected panel and focuses its heading. Use `mode="application"` for an arrow-key tablist inside a tool, and `mode="links"` with `href` values and `currentValue` for navigation between actual pages. Do not use a tablist to imitate page links.

For [`@dads/progress-indicator`](examples/progress-indicator.tsx), pass `null` for an unknown amount. A numeric `value={99.6}` is still in progress: the printed `100%` is rounded, but assistive technology and the graphic retain `99.6`. For announced work, keep the component mounted and set `active={false}` when the operation actually ends.

[`@dads/date-picker`](examples/date-picker.tsx) defaults to direct input with no calendar trigger. Set `layout="separated"` for separate boxes or pass `withCalendar` to either layout for a popup. Without explicit limits the grid starts on today's local anniversary one year ago and ends **the day before** the anniversary one year ahead. With year and month typed but day blank, opening the popup shows that month (or the nearest available month). Opening does not choose a day. This default range is not a restriction on typed dates: use explicit `min` and `max` (both inclusive) if the form should enforce a range.

For attachments, `nlx shadcn@4.23.1 add @dads/file-upload` installs the native chooser and editable validation/drop behavior. The [working example](examples/file-upload.tsx) allows five files, at most 5 MiB per file and 10 MiB in total. Good and invalid rows stay together so a user can correct one without reselecting the rest. Window-wide drops require a separate checkbox; set `dropArea="local"` or `dropArea="none"` to omit that option. Validate uploads independently on the server.

See [`examples/`](examples/) for an actual use of every item. In code copied from this checkout, change `../registry/react/…` to the application's UI alias. The complete [consumer proof](scripts/consumer-proof.mjs) creates a new app, runs the real CLI, builds it and drives it in Chromium.

## 3. Make a local design system

To change the brand once, override the installed tokens in the app's stylesheet, either at `:root` or on a service-specific container. For example:

```css
:root {
  --color-key-900: #006247;
  --color-key-1000: #004c38;
  --color-key-1200: #003426;
  --dads-radius-md: 1rem;
  --dads-space: .375rem;
}
```

The default medium button has a blue fill (`#0017c1`), an 8px radius and 16px inline padding. With those overrides the same button has a green fill, a 16px radius and 24px inline padding. Not all dimensions should scale together: minimum hit areas, focus rings, status colors and media layout have separate requirements.

For a one-off change, pass Tailwind utilities to the component: `<Button className="px-8 rounded-none">保存</Button>`. The button calls `cn(base, variants[variant], sizes[size], className)` so the caller's `px-8` replaces its default `px-4`; no `!important` or CSS override is needed. To change the default across your app, edit the `md` entry of `sizes` in the installed `button.tsx` (for example `min-w-24` → `min-w-28`).

For a structural change, edit the installed TSX directly. For example, keep the opening attributes of the self-closing native `<button>` in `Button` and replace its final `/>` with `><span aria-hidden="true">✓ </span>{props.children}</button>`. This preserves `type`, `disabled`, the accessible name and existing event props; test with both a keyboard and pointer. The source registry and other applications are unchanged. Compare [the actual standard and locally edited application](docs/verification.md#a-fresh-application-before-and-after-a-local-edit). Review diffs before re-adding or overwriting locally edited files. Retain all installed license notices when redistributing.

## Run the tests

Install Chromium once with `na playwright install chromium`. Both browser suites use the pinned Playwright Chromium (or `CHROME_PATH`); neither uses jsdom or needs a running dev server.

| Command | What runs |
|---|---|
| `nr test:browser` | Vitest Browser Mode: mount React components with the consumer stylesheet; check props, roles, styles and local keyboard behavior. Use `nr test:browser textarea` for a single component. |
| `nr test:e2e` | Playwright E2E: build and exercise the catalogue for page navigation, form flows, responsive layouts and WebMCP. Use `nr test:e2e agent-bridge.spec.ts` for a single flow. |
| `nr test:node` | Node tests for the registry, framework-neutral contracts and tool lifecycle. |

`nr test` runs the Node and Vitest component suites. For the full test run, use `nr test && nr test:e2e`.

## Developer references

- [Coverage, source pins and DADS links](docs/inventory.md) · [framework boundary and next-adapter recipe](docs/architecture.md)
- [App tools and optional WebMCP](docs/agent-tools.md) · [TypeScript conventions](.agents/skills/typescript-best-practices/SKILL.md)
- [Verification workflow](.agents/skills/verify-registry/SKILL.md) · [verification results](docs/verification.md) · [official specimen comparisons](docs/reference-comparisons.md)
- [Project license](LICENSE) · [upstream licenses and attributions](licenses/NOTICE.md)
