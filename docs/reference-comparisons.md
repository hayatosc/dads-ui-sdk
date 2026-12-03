# Official HTML vs. the built React catalogue

In the recorded DADS β 2.18.3 comparison, using Chromium 159.0.8154.6 at 1200 × 900 (1400 × 900 for the wide carousel), light, device scale 1, **328 of 336 sampled values matched across 25 patterns**. These are computed CSS values and four measured border-box heights, not a pixel comparison. The pinned [HTML examples](https://github.com/digital-go-jp/design-system-example-components-html/tree/bd70c65891c50cdea00897baebb7f269d3635cb6/src/components) and catalogue use different copy, container widths and page styles. In particular, the comparison samples the textarea and counter, not their labels or row count; table cells, not the caption; and the emergency banner's shell, heading and action styling, not its link destination or external-link icon.

The same 328 readings match before and after replacing component-local style variables with Tailwind utilities. The eight differences are listed below.

| Matched variant/state                                    | Equal / checked | Selected evidence (both sides unless noted)                                                                                       |
| -------------------------------------------------------- | --------------: | --------------------------------------------------------------------------------------------------------------------------------- |
| Button, solid-fill md                                    |           13/13 | Minimum 96 × 48px; fill `#0017c1`; 8px radius                                                                                     |
| Blockquote, one paragraph                                |           10/10 | 8px `#767676` rule; 24px left padding; matching ink and line height                                                               |
| Input text, read-only md                                 |           11/11 | 48px high; 1px dashed `#666`; normal tracking                                                                                     |
| Input text, disabled md                                  |           11/11 | 48px high, solid `#b3b3b3` border and `#f2f2f2` background                                                                        |
| Select control, disabled md                              |           14/14 | Same 48px disabled control treatment; 16px gray chevron                                                                           |
| Textarea, disabled                                       |           11/11 | `resize: none`, 16px padding, matching disabled border, ink and background                                                        |
| Standalone Calendar, month navigation and footer actions |           34/35 | 7-column grid; year selector and month navigation; matching **72px** physical controls row, text Clear and outline Today buttons³ |
| Textarea, empty with counter                             |           18/18 | 16px padding; counter margin 8px; normal field tracking                                                                           |
| Radio, unchecked sm                                      |            8/10 | 20px control; **40.796875px** rendered label height¹                                                                              |
| Checkbox, unchecked sm                                   |            8/10 | 18px control; **40px** rendered label height¹                                                                                     |
| Switch, on/off in off state                              |           10/11 | 56 × 36px track; 24px thumb; pill radius²                                                                                         |
| Language selector, small text opener after Escape        |           18/18 | 36px minimum height, both icons, text tracking and visible focus treatment                                                        |
| Menu list box, open with first command keyboard-focused  |           17/17 | Popup border, padding and shadow; 44px command, inset focus outline, ink and tracking                                             |
| Bullet list, spacing 4                                   |             9/9 | Disc, 32px indentation, 4px vertical item padding                                                                                 |
| Description list, bullet terms                           |           11/11 | 8px row gap, 32px indentation                                                                                                     |
| Divider, solid gray 420                                  |             3/3 | 1px solid `#949494`; margin 0                                                                                                     |
| Chip label, green filled-1 with icon                     |           14/14 | Fill `#e6f5ec`, icon `#197a4b`, min-height 32px                                                                                   |
| Accordion, closed                                        |           14/14 | 52px summary left padding; icon 32 × 32px                                                                                         |
| Disclosure, open with return link                        |           17/17 | 24px icon, 180° rotation, 32px content indentation                                                                                |
| Carousel, wide, first numbered marker                    |             7/7 | 32 × 32px, 50% radius, white on `#333`, 1px outline with 2px offset                                                               |
| Tab, service links, first selected                       |           10/10 | Selected link padding, border and typography; panel padding and background                                                        |
| Tab, native page navigation                              |           10/10 | Current link padding, border and typography; current-page indicator                                                               |
| Tab, application tablist, top, first selected            |           16/18 | 6px `#0017c1` indicator; **58.1875px** rendered tab height¹                                                                       |
| Table, normal striped, bottom border                     |           14/14 | 20px 16px cell padding; second body row `#f2f2f2`                                                                                 |
| Emergency banner, desktop with action                    |           20/20 | 6px `#fb5b01` border; 26px padding; `#ec0000` action                                                                              |

**Differences (official → adapter):**

1. Radio label, checkbox label and selected tab each use `content-box` → `border-box`. Computed CSS heights are `24.7969px` → `40.7969px`, `24px` → `40px`, and `56.1875px` → `58.1875px` respectively. **None is a taller physical target:** `getBoundingClientRect().height` matches for all three (table above).
2. Switch track radius: `9999px` → `3.35544e+07px` (Chromium's computed value for `rounded-full`). Both saturate at the same pill shape on a 36px-high box.

3. The calendar's navigation row has a computed CSS height of `40px` → `72px`; its measured outer height is **72px on both sides**, including the vertical padding.

### Selectable table rows

The [official table guidance](https://design.digital.go.jp/dads/components/table/usage/) calls for a highlight when the checkbox in the first cell selects its row. The [pinned HTML recipe](https://github.com/digital-go-jp/design-system-example-components-html/blob/bd70c65891c50cdea00897baebb7f269d3635cb6/src/components/table/table.css) uses `key-100` for selected cells and `gray-500` for borders. The [React and Vue browser regressions](../tests/browser/table.spec.ts) check both tokens and verify that Space selects and clears the row, including its row header, without changing the neighboring row. Select-all and bulk actions remain application behavior.

### Data table: select all, sorting and column actions

The [official table guide](https://design.digital.go.jp/dads/components/table/usage/) and pinned [selectable](https://github.com/digital-go-jp/design-system-example-components-html/blob/bd70c65891c50cdea00897baebb7f269d3635cb6/src/components/table/selectable-table.html) and [sortable](https://github.com/digital-go-jp/design-system-example-components-html/blob/bd70c65891c50cdea00897baebb7f269d3635cb6/src/components/table/sortable-header.html) HTML specimens were compared with both catalogue adapters. In Chromium light mode, at 1200 × 900, both matched **34 of 34 sampled CSS values** for normal and dense sortable headers, focused sort buttons, and idle column triggers. This includes the normal header's computed 20px block padding (the specimen's generic cell selector overrides its nominal 12px rule), the focus outline, underline offset, and the 44px trigger with a 24px icon. The inactive, ascending and descending sort icons matched all three SVG paths.

In the official selectable example and both adapters, Space on a mixed select-all checkbox selected every row; another Space cleared them. In all three sortable examples, keyboard activation exposed ascending then descending on the header and left focus on its button. The pinned HTML specimen changes the indicator on identical sample rows; the [adapter regressions](../tests/browser/table.spec.ts) additionally verify DOM row order, persistence of selection by ID, and the menu command. The pinned HTML column trigger is illustrative and does not open a popup. The adapters use the existing UI SDK-backed menu, which opens and returns focus on Escape or command execution at 320px.

A follow-up comparison of the selectable example at 1200 × 900 matched **80 of 84 sampled CSS and position values verbatim** in each adapter, across bottom and all-cell borders. The other four serialize the same background origin as a repeated `padding-box` list rather than as a single `padding-box` value; the effective origin of every background layer is the same. The samples cover the 40px checkbox column, the position of the native inputs, and the selected cell paint: a 1px white top inset and a 1px left inset when a vertical cell border is present. The stock selectable specimen has bottom borders; the second measurement applies its existing all-cell-border option to the same fixture. Compact layout is scoped to first cells containing only a DADS checkbox without a visible label.

At 320px and 1280px, axe reported no violations in either catalogue with one row selected and the column menu open; neither page overflowed horizontally. These measurements are not a pixel comparison or a screen-reader audit. The example data, data-column widths, and populated menu differ. The checks cover these table patterns, not every table variant.

### Breadcrumb placement

The [official breadcrumb guidance](https://design.digital.go.jp/dads/components/breadcrumb/) places the trail outside `main`. The [React and Vue catalogue regressions](../tests/browser/breadcrumb.spec.ts) check that the named navigation precedes `main` and that following an ancestor still updates the current page. The installed breadcrumb markup is unchanged.

### Command menu: click, then keyboard

The [pinned HTML command menu](https://github.com/digital-go-jp/design-system-example-components-html/blob/bd70c65891c50cdea00897baebb7f269d3635cb6/src/components/menu-list-box/playground.html), [catalogue example](../app/react/examples/menu-list-box.tsx) and both `shadcn add` installations passed the same keyboard sequence. Click placed focus on the first item, the only item with `tabindex="0"`. Enter invoked that command, closed the menu and restored focus to the opener. Click again, then Down once, moved focus to the second item; Enter invoked the second command and again restored the opener. The HTML emitted `menuitemselect` indices `[0, 1]`; the catalogue sample changed from 16px to 24px and back, and the installed app displayed the result of each selected filter. Before the correction, clicking instead focused the menu container and left every item at `tabindex="-1"`. The [keyboard regressions](../tests/browser/menu-list-box.spec.ts) also exercise arrow-key entry, disabled actions and a native link.

### Numbered carousel navigation

At 1400px, the [fixed official container](https://github.com/digital-go-jp/design-system-example-components-html/blob/bd70c65891c50cdea00897baebb7f269d3635cb6/src/components/carousel/container.html), the [registry example](../app/react/examples/carousel.tsx) and both installed themes ran the same keyboard sequence. Starting on 1, **↓ ↑ ↑ ↓ ← → → ←** selected **2, 1, last, 1, last, 1, 2, 1**. The official and installed fixtures had four slides; the catalogue example had three. At each step the new number held focus, was the sole selected marker and the only marker in the tab sequence. Its number named the sole visible panel and the displayed image changed with it. The [regression](../tests/browser/carousel.spec.ts) also checks individual image names and that pressing Down elsewhere does not change slides. The old distributed code reproduced the failure on the first Down before this fix.

### Three tab patterns

The keyboard comparison ran on three [pinned HTML examples](https://github.com/digital-go-jp/design-system-example-components-html/tree/bd70c65891c50cdea00897baebb7f269d3635cb6/src/components/tab) and the [registry example](../app/react/examples/tab.tsx):

| Mode              | What happened                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Service (default) | Tab focused the second link without selecting it; Left did not move focus. Enter marked it `aria-current="true"`, revealed its fragment target, hid the first panel, and focused its H3 (one level below the list's H2). The page URL did not change.                                                                                                                                                                                                                                                                                             |
| Application       | One tab stop. Right focused and selected the next tab, whose ID named the visible panel; Home returned to the first tab. The [regressions](../tests/browser/tab.spec.ts) also exercise manual selection, disabled items and a vertical list. The pinned HTML wraps at the ends; the [React example](https://github.com/digital-go-jp/design-system-example-components-react/blob/e637c6820a8ceb5b1c28719e3260afdab89c2b57/src/components/Tab/useTabAria.ts) stops. The adapter follows the React default and accepts `loop` to opt into wrapping. |
| Page links        | Ordinary anchors, with `aria-current="page"` on the current link and no tab or panel roles. Enter followed the literal `#` in the official static example. The registry example instead links to a real document: Enter loaded it, its own link became current, and browser Back restored the first page.                                                                                                                                                                                                                                         |

| Official service links                                                                                                        | Registry service links                                                                                                      |
| ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| [![Official Tab-key example with its first panel selected](images/tab-service-official.png)](images/tab-service-official.png) | [![Registry service example with its first panel selected](images/tab-service-adapter.png)](images/tab-service-adapter.png) |

### Fractional progress

The comparison exercised the [pinned spinner and explicit progress demo](https://github.com/digital-go-jp/design-system-example-components-html/tree/bd70c65891c50cdea00897baebb7f269d3635cb6/src/components/progress-indicator) and the [adapter](../app/react/examples/progress-indicator.tsx). The eight inputs were `0`, `0.4`, `99.6`, `100`, `123`, `-7`, unknown, then `99.6` again. Numeric ARIA values, visual text and the 100-unit stroke agreed. At `99.6` both displayed `(100%)` but exposed `aria-valuenow="99.6"` and left `calc(0.4px)` of stroke unfilled. Unknown removed the value and percentage; returning to `99.6` restored them. The SDK also exposed `aria-valuetext="99.6%"` and `data-progressing`, not `data-complete`.

Four explicit phases were checked: start, ongoing, full but still active, and end. The **ongoing** text deliberately says `99.6% 読み込みました。` in the adapter rather than rounding to `100% 読み込みました。` as in the HTML. On both pages the **end** message was reserved for stopping the operation, not merely displaying 100%. See the [progress regressions](../tests/browser/progress-indicator.spec.ts).

### Language selector: keyboard and focus

The [pinned HTML playground](https://github.com/digital-go-jp/design-system-example-components-html/blob/bd70c65891c50cdea00897baebb7f269d3635cb6/src/components/language-selector/playground.html) and the [registry example](../app/react/examples/language-selector.tsx) passed the same 19 key and focus observations. These are links to pages in other languages, not application-menu commands. In particular, this opener behaves differently from a `MenuListBox` opener.

| Keys, starting on the closed opener | On both pages                                                                                                            |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Down, Up                            | Both original, trusted `keydown` events had `defaultPrevented: false`. The list stayed hidden and the opener kept focus. |
| Enter, Down, Down                   | Enter opened the list without moving focus; the arrows moved to 日本語, then English.                                    |
| Up, Up, Down; End, Home             | Focus returned to the first link, wrapped to the last and back, then moved to the last and first links.                  |
| Escape                              | The list closed, `aria-expanded` became false and focus returned to the opener.                                          |
| Space, Up, Escape                   | Space opened without moving focus; Up on the open opener entered at the last link.                                       |
| Enter, Space; Space, Tab, Escape    | Native button activation toggled the list; Tab reached the first link and Escape restored the opener.                    |

The [browser regressions](../tests/browser/language-selector.spec.ts) also test outside dismissal, Tab past the last link and actual navigation to the English page. The installed application repeated the 19 steps on its standard and local themes.

### Standalone Calendar, not the date picker popup

The [official standalone HTML](https://github.com/digital-go-jp/design-system-example-components-html/blob/bd70c65891c50cdea00897baebb7f269d3635cb6/src/components/calendar/playground.html) and the exported [`Calendar`](../packages/react/src/date-picker.tsx) in the [catalogue example](../app/react/examples/date-picker.tsx) were both exercised in Chromium. With the clock set to `2026-11-11T17:30:00Z` in Asia/Tokyo, Enter on Previous displayed October. Enter on **今日** displayed November and selected the local day **12**, not the UTC day 11. Shift+Tab and Space on **削除** cleared the selection on both pages. The official output became empty; the adapter's example renders its `null` value as `未選択`. The [browser regression](../tests/browser/date-picker.spec.ts) additionally asserts focus stays on the action and Clear preserves the displayed month. The paired images are captured after clearing and tabbing back to Today.

| Official HTML                                                                                                         | Registry adapter                                                                                              |
| --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| [![Official standalone calendar after clearing the date](images/calendar-official.png)](images/calendar-official.png) | [![Registry standalone calendar in the same state](images/calendar-adapter.png)](images/calendar-adapter.png) |

### Date picker: popup and input-only layouts

The popup and direct-input comparison exercised three [official playgrounds](https://github.com/digital-go-jp/design-system-example-components-html/tree/bd70c65891c50cdea00897baebb7f269d3635cb6/src/components/date-picker) and the [built registry example](../app/react/examples/date-picker.tsx), separately from the standalone Calendar above. The clock is `2026-11-11T17:30:00Z`, **November 12** in Tokyo. Both popups offer exactly `2025年(令和7年)`, `2026年(令和8年)` and `2027年(令和9年)`.

| Attempted day, no explicit min/max | Official and registry result after a real pointer press     |
| ---------------------------------- | ----------------------------------------------------------- |
| 2025-11-11                         | Unavailable; original date unchanged, popup still open      |
| 2025-11-12 and 2025-11-13          | Available; segments changed to the chosen day, popup closed |
| 2027-11-11                         | Available; segments changed to the chosen day, popup closed |
| 2027-11-12 and 2027-11-13          | Unavailable; original date unchanged, popup still open      |

On both sides only available days show their numbers. The [keyboard regression](../tests/browser/date-picker.spec.ts) also selects every enabled boundary day with Enter and checks focus returns to the opener. The **implicit** upper anniversary is exclusive; an explicit `max` is inclusive.

| Official popup at the upper boundary                                                                                                | Registry popup at the upper boundary                                                                                 |
| ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| [![Official November grid with the last available day on the 11th](images/date-popup-official.png)](images/date-popup-official.png) | [![Registry grid showing the same last available day](images/date-popup-adapter.png)](images/date-popup-adapter.png) |

With no popup, both the consolidated and the separated layouts accepted `2024-02-29`, with zero trigger buttons. Right at the year field's end moved to the month in the consolidated layout only. The official fixtures have **no form**, so no official submission is claimed. Each registry layout produced one native form value, `manual=2024-02-29`, and displayed that same result after Enter.

#### Opening the popup before a day has been entered

The [pinned DatePicker tests](https://github.com/digital-go-jp/design-system-example-components-html/blob/bd70c65891c50cdea00897baebb7f269d3635cb6/src/components/date-picker/date-picker.test.js#L397-L450) distinguish the month to **show** from the day to **select**. For these seven reopen scenarios the clock was June 15, 2025 in Tokyo. On both pages opening preserved the typed segments and left **zero days selected**. ArrowRight then Enter from actual initial focus selected the same day on each page, closed the popup and returned focus to its trigger. The registry form submitted that ISO date, not a placeholder day.

| Input when reopened (day blank)                            | Month actually shown on both pages | Registry form value after the keyboard selection |
| ---------------------------------------------------------- | ---------------------------------- | ------------------------------------------------ |
| Year `2025`, month `03`                                    | March 2025                         | `2025-03-02`                                     |
| Year `2024`, month `03` (before lower bound)               | June 2024                          | `2024-06-16`                                     |
| Year `2026`, month `09` (after upper bound)                | June 2026                          | `2026-06-02`                                     |
| All blank, or only year `2024`, after viewing June         | June 2025 (two cases)              | `2025-06-16`                                     |
| All blank, or only year `2024`, after browsing back to May | May 2025 (two cases)               | `2025-05-02`                                     |

| Official after entering only 2025 / 03                                                                                                              | Registry at the same point                                                                                        |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| [![Official March 2025 grid with keyboard focus on the first day but no selection](images/date-draft-official.png)](images/date-draft-official.png) | [![Registry March 2025 grid before choosing a day](images/date-draft-adapter.png)](images/date-draft-adapter.png) |

The regression also reads native `FormData` **before** choosing: the partial date submits no invented ISO value. Escape preserves the draft. A separate pointer test verifies that pressing a background checkbox dismisses the modal without toggling that checkbox.

### File upload: counts, recovery and window drops

A separate behavioral comparison exercised the [pinned HTML playground](https://github.com/digital-go-jp/design-system-example-components-html/blob/bd70c65891c50cdea00897baebb7f269d3635cb6/src/components/file-upload/playground.html) and [registry example](../app/react/examples/file-upload.tsx) in real Chromium. All 12 normalized states match; these are behavioral checks, not additional CSS samples in the table above.

- Enter on the chooser selects **five** native files. Dropping a sixth reports the count overflow; removing it restores exactly the first five. Two **5 MiB** files pass. Adding **one byte** trips the total-size limit independently of count; removing it clears the error.
- With `keep.pdf`, `wrong.txt` and an oversized `big.pdf` in a single drop, all three rows remain. The latter two report their own format and size errors respectively. Activating their named remove buttons keeps `keep.pdf` (**23 bytes**, `application/pdf`). The adapter's form submits that same native file, not a filename string.
- A hit-tested drop outside the local zone is ignored. Space on the expansion checkbox makes the overlay cover that same point, and dropping there adds `outside.pdf`. Space again disables it; the next outside drop leaves the selection unchanged.

| Official mixed selection                                                                                                   | Registry mixed selection                                                                                   |
| -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| [![Official upload with a valid file and two distinct row errors](images/upload-official.png)](images/upload-official.png) | [![Registry upload preserving the same three files](images/upload-adapter.png)](images/upload-adapter.png) |

The [browser regression](../tests/browser/file-upload.spec.ts) also checks blocked invalid form submission, removal focus, two independent pickers competing for window drops, non-file content, an inactive ancestor fieldset, and restoring a persisted ID after a single-file form reset.

## Repeat a comparison

Use the HTML revision and specimen paths in [the source manifest](../packages/core/sources.json). Serve the unmodified upstream specimen locally alongside `nr dev`; use the same viewport, scale, clock, fonts and input sequence for both pages. Compare computed styles and physical bounding boxes separately. The results above describe the recorded states, not general visual or accessibility conformance. `nr test:e2e` runs the adapter regressions; it does not rerun the historical upstream measurements.
