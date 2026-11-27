# Verification by component

DADS β 2.18.3. The production catalogue ran in Chromium 159.0.8154.6, with axe-core 4.14.1. 28 Vitest Browser Mode tests passed against mounted components in Chromium; 113 Playwright E2E tests passed against the built catalogue and its test-only fixtures. The index, all 49 entries and the optional agent bridge passed the narrow and wide inspections (102 route/width pairs).

Each “pass” means the registry item loaded, the example rendered at 320px and 1280px, axe reported no violations in the inspected initial state, and there was no uncaught page error or horizontal page overflow. The linked specs show the states and keyboard paths actually exercised, not just a screenshot. These results describe the tested build, not all applications or all WCAG criteria.

| Item | Group | Browser tests passed | 320px / 1280px | Evidence |
|---|---|---:|---|---|
| [accordion](../examples/accordion.tsx) | interaction | 3 | pass / pass | [Scenarios](#accordion) |
| [image-slider](../examples/image-slider.tsx) | interaction | 4 | pass / pass | [Scenarios](#image-slider) |
| [input-text](../examples/input-text.tsx) | forms | 2 | pass / pass | [Scenarios](#input-text) |
| [blockquote](../examples/blockquote.tsx) | display | 1 | pass / pass | [Scenarios](#blockquote) |
| [card](../examples/card.tsx) | display | 1 | pass / pass | [Scenarios](#card) |
| [list](../examples/list.tsx) | display | 1 | pass / pass | [Scenarios](#list) |
| [image](../examples/image.tsx) | display | 2 | pass / pass | [Scenarios](#image) |
| [carousel](../examples/carousel.tsx) | interaction | 4 | pass / pass | [Scenarios](#carousel) |
| [emergency-banner](../examples/emergency-banner.tsx) | display | 1 | pass / pass | [Scenarios](#emergency-banner) |
| [search-box](../examples/search-box.tsx) | forms | 3 | pass / pass | [Scenarios](#search-box) |
| [combobox](../examples/combobox.tsx) | forms | 12 | pass / pass | [Scenarios](#combobox) |
| [switch](../examples/switch.tsx) | forms | 4 | pass / pass | [Scenarios](#switch) |
| [horizontal-menu](../examples/horizontal-menu.tsx) | interaction | 1 | pass / pass | [Scenarios](#horizontal-menu) |
| [scroll-top-button](../examples/scroll-top-button.tsx) | interaction | 2 | pass / pass | [Scenarios](#scroll-top-button) |
| [step-navigation](../examples/step-navigation.tsx) | interaction | 2 | pass / pass | [Scenarios](#step-navigation) |
| [description-list](../examples/description-list.tsx) | display | 1 | pass / pass | [Scenarios](#description-list) |
| [select](../examples/select.tsx) | forms | 2 | pass / pass | [Scenarios](#select) |
| [tab](../examples/tab.tsx) | interaction | 4 | pass / pass | [Scenarios](#tab) |
| [checkbox](../examples/checkbox.tsx) | forms | 1 | pass / pass | [Scenarios](#checkbox) |
| [chip-tag](../examples/chip-tag.tsx) | forms | 2 | pass / pass | [Scenarios](#chip-tag) |
| [chip-label](../examples/chip-label.tsx) | display | 1 | pass / pass | [Scenarios](#chip-label) |
| [notice-block](../examples/notice-block.tsx) | display | 2 | pass / pass | [Scenarios](#notice-block) |
| [disclosure](../examples/disclosure.tsx) | interaction | 1 | pass / pass | [Scenarios](#disclosure) |
| [divider](../examples/divider.tsx) | display | 1 | pass / pass | [Scenarios](#divider) |
| [table-control](../examples/table-control.tsx) | forms | 2 | pass / pass | [Scenarios](#table-control) |
| [table](../examples/table.tsx) | display | 2 | pass / pass | [Scenarios](#table) |
| [textarea](../examples/textarea.tsx) | forms | 4 | pass / pass | [Scenarios](#textarea) |
| [drawer](../examples/drawer.tsx) | interaction | 3 | pass / pass | [Scenarios](#drawer) |
| [notification-banner](../examples/notification-banner.tsx) | display | 6 | pass / pass | [Scenarios](#notification-banner) |
| [breadcrumb](../examples/breadcrumb.tsx) | interaction | 1 | pass / pass | [Scenarios](#breadcrumb) |
| [hamburger-menu-button](../examples/hamburger-menu-button.tsx) | interaction | 1 | pass / pass | [Scenarios](#hamburger-menu-button) |
| [date-picker](../examples/date-picker.tsx) | forms | 17 | pass / pass | [Scenarios](#date-picker) |
| [file-upload](../examples/file-upload.tsx) | forms | 5 | pass / pass | [Scenarios](#file-upload) |
| [progress-indicator](../examples/progress-indicator.tsx) | display | 2 | pass / pass | [Scenarios](#progress-indicator) |
| [page-navigation](../examples/page-navigation.tsx) | interaction | 1 | pass / pass | [Scenarios](#page-navigation) |
| [header-container](../examples/header-container.tsx) | interaction | 5 | pass / pass | [Scenarios](#header-container) |
| [button](../examples/button.tsx) | interaction | 4 | pass / pass | [Scenarios](#button) |
| [bottom-navigation](../examples/bottom-navigation.tsx) | interaction | 2 | pass / pass | [Scenarios](#bottom-navigation) |
| [heading](../examples/heading.tsx) | display | 2 | pass / pass | [Scenarios](#heading) |
| [mega-menu](../examples/mega-menu.tsx) | interaction | 4 | pass / pass | [Scenarios](#mega-menu) |
| [menu-list](../examples/menu-list.tsx) | interaction | 1 | pass / pass | [Scenarios](#menu-list) |
| [menu-list-box](../examples/menu-list-box.tsx) | interaction | 2 | pass / pass | [Scenarios](#menu-list-box) |
| [modal-dialog](../examples/modal-dialog.tsx) | interaction | 2 | pass / pass | [Scenarios](#modal-dialog) |
| [toc](../examples/toc.tsx) | display | 1 | pass / pass | [Scenarios](#toc) |
| [mobile-menu](../examples/mobile-menu.tsx) | interaction | 3 | pass / pass | [Scenarios](#mobile-menu) |
| [utility-link](../examples/utility-link.tsx) | interaction | 2 | pass / pass | [Scenarios](#utility-link) |
| [radio](../examples/radio.tsx) | forms | 1 | pass / pass | [Scenarios](#radio) |
| [language-selector](../examples/language-selector.tsx) | interaction | 2 | pass / pass | [Scenarios](#language-selector) |
| [resource-list](../examples/resource-list.tsx) | display | 3 | pass / pass | [Scenarios](#resource-list) |
| [agent-bridge](../examples/agent-bridge.tsx) | optional tool | 5 | pass / pass | [Scenarios](#agent-bridge) |

Reproduce with the [verification workflow](../.agents/skills/verify-registry/SKILL.md), then run `node scripts/verification-matrix.mjs`. It reads the registry index, both browser test reports and the catalogue scan. Both reports must pass and contain every spec file.

## Scenarios and outcomes

Each linked scenario below passed in the full run. Where an interaction records individual readings, the expected and observed values are decoded from the Playwright attachment, not transcribed from the implementation. `null` means the attribute or entry was absent; `\n` preserves a line break.

### accordion

Contract:
- Operate the summary with Enter and Space
- Collapsed content is outside the tab sequence

Passed in Chromium:
- Component: [each chevron follows its own native disclosure, including when nested](../tests/components/accordion.test.tsx#L6)
- Component: [a local spacing override scales the chevron without changing a sibling accordion](../tests/components/accordion.test.tsx#L21)
- E2E: [native heading summaries expand independently and return focus from the content](../tests/browser/accordion.spec.ts#L3)

### image-slider

Contract:
- Navigate between 2–6 labelled images in both directions
- Expand all images and hide pagination; collapse without losing position

Passed in Chromium:
- E2E: [titled image slider wraps, exposes image descriptions and expands in reading order](../tests/browser/image-slider.spec.ts#L3)
- E2E: [wide article slots retain the narrow controls and dragging does not advance](../tests/browser/image-slider.spec.ts#L33)
- E2E: [both directions reach every labelled image at the 2-image boundary](../tests/browser/image-slider.spec.ts#L47)
- E2E: [both directions reach every labelled image at the 6-image boundary](../tests/browser/image-slider.spec.ts#L47)

### input-text

Contract:
- Click the label to focus the input
- Associate hint and error text with the input
- Disabled and invalid states remain distinguishable

Passed in Chromium:
- E2E: [clicking the visible label focuses the input; invalid stays editable while disabled is not submitted](../tests/browser/input-text.spec.ts#L4)
- E2E: [native email validity, correction, readonly values and keyboard focus](../tests/browser/input-text.spec.ts#L33)

| Action or reading | Expected | Observed |
|---|---|---|
| Click the visible email label: focused control name | `"email"` | `"email"` |
| Type an invalid email and leave the field: aria-invalid | `"true"` | `"true"` |
| Invalid email can still be edited | `true` | `true` |
| Invalid email border | `"rgb(236, 0, 0)"` | `"rgb(236, 0, 0)"` |
| Disabled field is not marked invalid | `null` | `null` |
| Disabled field border | `"rgb(179, 179, 179)"` | `"rgb(179, 179, 179)"` |
| Click then type on disabled contact: retained value | `"office@example.jp"` | `"office@example.jp"` |
| Disabled contact included in FormData | `false` | `false` |

### blockquote

Contract:
- Render a blockquote rather than indenting ordinary text
- When provided, expose the attribution and its destination

Passed in Chromium:
- Component: [keeps attribution outside the quoted text and matches its cite URL](../tests/components/blockquote.test.tsx#L5)

### card

Contract:
- Associate title, description and optional media
- Keyboard focus reaches the card destination once

Passed in Chromium:
- E2E: [offers separate primary and footer destinations in DOM and keyboard order](../tests/browser/card.spec.ts#L3)

### list

Contract:
- List items remain discoverable when nested
- Ordered and unordered markers remain visible under Tailwind preflight

Passed in Chromium:
- Component: [nests the numbered items inside their bullet parent and retains copyable fixed markers](../tests/components/list.test.tsx#L5)

### image

Contract:
- Meaningful images expose their alt text
- Decorative images have an empty alt
- A caption stays associated with the image

Passed in Chromium:
- Component: [keeps a decorative image visible without exposing an image name or role](../tests/components/image.test.tsx#L5)
- E2E: [keeps a responsive linked image, its caption, and keyboard destination usable on mobile](../tests/browser/image.spec.ts#L3)

### carousel

Contract:
- Previous and next wrap and communicate the new position
- All slides can be inspected without repeated navigation
- On the wide numbered navigation, Down/Right select the next slide and Up/Left the previous, wrapping at both ends; focus, the sole selected marker and visible named panel stay in sync

Passed in Chromium:
- E2E: [wide carousel uses numbered tabs, a preview button and a cyclic expanded list](../tests/browser/carousel.spec.ts#L3)
- E2E: [all four numbering keys synchronize focus, selection and the visible slide across both ends](../tests/browser/carousel.spec.ts#L33)
- E2E: [container width switches the controls without losing the current slide](../tests/browser/carousel.spec.ts#L59)
- E2E: [one key visual remains a plain image link without slide controls](../tests/browser/carousel.spec.ts#L73)

### emergency-banner

Contract:
- Expose the emergency heading in reading order
- Make the message and action understandable without color

Passed in Chromium:
- E2E: [identifies the non-dismissible alert and links only the explicit action](../tests/browser/emergency-banner.spec.ts#L3)

### search-box

Contract:
- Enter submits the same query as the search button
- The input has a persistent accessible name
- Optional search controls do not intercept normal typing

Passed in Chromium:
- E2E: [submits the search term, scope and expanded detail options with real results](../tests/browser/search-box.spec.ts#L3)
- E2E: [a narrow form with details open submits the typed query by Enter](../tests/browser/search-box.spec.ts#L35)
- E2E: [a narrow form with details open submits the typed query by button](../tests/browser/search-box.spec.ts#L35)

### combobox

Contract:
- Type to filter the list and inspect its expanded state
- Arrow and Enter select; Escape dismisses
- Selection assistance rejects unlisted text; input assistance retains it

Passed in Chromium:
- E2E: [searchable selection accepts only options and restores keyboard focus](../tests/browser/combobox.spec.ts#L3)
- E2E: [suggestion offers matching options and submits unlisted text](../tests/browser/combobox.spec.ts#L29)
- E2E: [controlled selection rejects an unlisted default and a removed choice](../tests/browser/combobox.spec.ts#L47)
- E2E: [controlled selection resets only to an available default](../tests/browser/combobox.spec.ts#L83)
- E2E: [controlled suggestion submits the focused draft and resets to its default](../tests/browser/combobox.spec.ts#L102)
- E2E: [uncontrolled selection rejects an unlisted default and a removed choice](../tests/browser/combobox.spec.ts#L47)
- E2E: [uncontrolled selection resets only to an available default](../tests/browser/combobox.spec.ts#L83)
- E2E: [uncontrolled suggestion submits the focused draft and resets to its default](../tests/browser/combobox.spec.ts#L102)
- E2E: [selection disabled by prop is omitted and does not block submission](../tests/browser/combobox.spec.ts#L123)
- E2E: [selection disabled by fieldset is omitted and does not block submission](../tests/browser/combobox.spec.ts#L123)
- E2E: [suggestion disabled by prop is omitted and does not block submission](../tests/browser/combobox.spec.ts#L123)
- E2E: [suggestion disabled by fieldset is omitted and does not block submission](../tests/browser/combobox.spec.ts#L123)

### switch

Contract:
- Activate with Space and inspect checked state
- Observe the effect without pressing a separate submit button
- A disabled switch cannot change

Passed in Chromium:
- E2E: [binary switch changes presentation immediately without submitting its form](../tests/browser/switch.spec.ts#L3)
- E2E: [both mode switches have complementary states and change the preview](../tests/browser/switch.spec.ts#L27)
- E2E: [a locked unchecked preference remains off without blocking submission](../tests/browser/switch.spec.ts#L44)
- E2E: [a disabled preference stays on but only its read-only peer is focusable and successful](../tests/browser/switch.spec.ts#L58)

### horizontal-menu

Contract:
- Distinguish the current page programmatically and visually
- Tab to a link and follow its actual URL

Passed in Chromium:
- E2E: [horizontal menu opens by activation, restores focus, and follows grouped links](../tests/browser/horizontal-menu.spec.ts#L3)

### scroll-top-button

Contract:
- Identify the upward action without interpreting an icon
- Activate with the keyboard
- The standard application does not install this control by default

Passed in Chromium:
- E2E: [legacy scroll-top button returns both viewport and keyboard focus to the top](../tests/browser/scroll-top-button.spec.ts#L3)
- E2E: [the catalogue links to the deprecated example without mounting the control](../tests/browser/scroll-top-button.spec.ts#L17)

### step-navigation

Contract:
- Identify the current step and completed/error states without color
- Do not present future unavailable steps as active links

Passed in Chromium:
- Component: [an error step has a visible text label and a link name distinct from the current step](../tests/components/step-navigation.test.tsx#L5)
- E2E: [step navigation describes progress without making future steps actionable](../tests/browser/step-navigation.spec.ts#L3)

### description-list

Contract:
- Each term precedes its associated description
- Preserve meaningful grouping with multiple pairs

Passed in Chromium:
- Component: [groups each bullet term with its own definition and indents their text equally](../tests/components/description-list.test.tsx#L5)

### select

Contract:
- Change the selected value with the keyboard
- Expose submitted value, disabled state and associated field error

Passed in Chromium:
- E2E: [a disabled select, not just a disabled option, skips focus, rejects choice changes and is omitted on submission](../tests/browser/select.spec.ts#L4)
- E2E: [native selection supports grouped options, validity and keyboard selection](../tests/browser/select.spec.ts#L30)

| Action or reading | Expected | Observed |
|---|---|---|
| Down on the enabled select: submitted preference | `"tokyo"` | `"tokyo"` |
| Tab from the enabled select skips the disabled control | `"部品の一覧に戻る"` | `"部品の一覧に戻る"` |
| Native select itself is disabled | `true` | `true` |
| Click the disabled select then press Down: value | `"counter"` | `"counter"` |
| Disabled selection included in FormData | `false` | `false` |

### tab

Contract:
- Tab to each service link without selecting it; Enter sets aria-current, reveals its target panel and focuses its heading one level below the section
- Application Tab enters the group once; arrow navigation moves focus, with selection following automatically or only after manual activation
- The selected application tab labels its single visible panel; a disabled tab cannot be activated
- Page links have real destinations and aria-current=page on the current page; Enter and browser Back navigate without switching local panels

Passed in Chromium:
- E2E: [arrow keys choose the associated panel but cannot activate a disabled tab](../tests/browser/tab.spec.ts#L3)
- E2E: [vertical manual tabs separate moving focus from activation](../tests/browser/tab.spec.ts#L37)
- E2E: [service links are separate Tab stops and activation focuses the revealed heading](../tests/browser/tab.spec.ts#L70)
- E2E: [page links navigate to different documents and expose only the current page](../tests/browser/tab.spec.ts#L104)

### checkbox

Contract:
- Space toggles a focused checkbox
- Selected values are included in form data
- Disabled and mixed states are not confused with checked

Passed in Chromium:
- E2E: [mixed selection, group feedback and successful checkbox values](../tests/browser/checkbox.spec.ts#L3)

### chip-tag

Contract:
- Removing one chip leaves the other selections unchanged
- Use a labelled keyboard-accessible removal button
- Do not use this action for irreversible deletion

Passed in Chromium:
- E2E: [selected condition can be removed by keyboard and selected again](../tests/browser/chip-tag.spec.ts#L3)
- E2E: [removing a condition preserves the other chip and its selected value](../tests/browser/chip-tag.spec.ts#L18)

### chip-label

Contract:
- Status text is present even without color
- The label does not add a tab stop

Passed in Chromium:
- Component: [uses noninteractive text and a decorative icon for application status](../tests/components/chip-label.test.tsx#L5)

### notice-block

Contract:
- Expose the body with or without a heading
- Keep required information visible
- Leading accent and fill distinguish the configured variant

Passed in Chromium:
- Component: [relates supplemental examples to the field and discloses extra guidance](../tests/components/notice-block.test.tsx#L7)
- Component: [headingless help can be collapsed without hiding the required format](../tests/components/notice-block.test.tsx#L22)

### disclosure

Contract:
- Toggle with the keyboard
- A closed disclosure does not expose focusable descendants

Passed in Chromium:
- E2E: [details reveals supplementary information and supports keyboard return and collapse](../tests/browser/disclosure.spec.ts#L3)

### divider

Contract:
- A thematic break has separator semantics
- Changing the line style does not introduce a focus stop

Passed in Chromium:
- Component: [only the thematic break has separator semantics and neither divider takes focus](../tests/components/divider.test.tsx#L6)

### table-control

Contract:
- Filtering changes displayed rows and result count
- Reset restores results
- Keep sorting and row selection with the table, not remote unlabeled controls

Passed in Chromium:
- E2E: [page navigation and page size change the actual displayed rows](../tests/browser/table-control.spec.ts#L3)
- E2E: [submitted keywords filter all rows; reset recovers an empty search](../tests/browser/table-control.spec.ts#L29)

### table

Contract:
- The table has an accessible name or caption
- Headers remain associated with data cells
- Wide content can be reached on a narrow viewport

Passed in Chromium:
- Component: [names the table from the caption and associates headers with both axes and totals](../tests/components/table.test.tsx#L5)
- E2E: [scrolls the labelled region with the keyboard without scrolling the page horizontally](../tests/browser/table.spec.ts#L3)

### textarea

Contract:
- Preserve line breaks and native form value
- Identify errors in text as well as by color
- Disabled fields do not accept editing

Passed in Chromium:
- Component: [counts multiline text without truncating it and clears excess validity on correction](../tests/components/textarea.test.tsx#L16)
- Component: [does not validate or announce in-progress IME composition](../tests/components/textarea.test.tsx#L40)
- Component: [counter preserves a consumer custom error across renders and corrections](../tests/components/textarea.test.tsx#L55)
- E2E: [disabled textarea skips Tab and refuses a physical click and typing; only the enabled note is submitted](../tests/browser/textarea.spec.ts#L4)

| Action or reading | Expected | Observed |
|---|---|---|
| Tab from the editable note skips the disabled textarea | `"部品の一覧に戻る"` | `"部品の一覧に戻る"` |
| Native disabled textarea is editable | `false` | `false` |
| Click then type and backspace in the disabled textarea: value | `"受付済み\n担当者が確認中です。"` | `"受付済み\n担当者が確認中です。"` |
| Enabled note in FormData retains its line break | `"転居\n届出"` | `"転居\n届出"` |
| Disabled textarea included in FormData | `false` | `false` |

### drawer

Contract:
- Identify the open drawer and its close control
- Dismiss with Escape and restore focus
- Modal content prevents interaction with the background

Passed in Chromium:
- E2E: [a right drawer blocks the page and restores its keyboard invoker](../tests/browser/drawer.spec.ts#L3)
- E2E: [Escape unwinds nested modal layers one invoker at a time](../tests/browser/drawer.spec.ts#L27)
- E2E: [a non-dismissing modal action does not replace the close button](../tests/browser/drawer.spec.ts#L44)

### notification-banner

Contract:
- Expose a heading/message for each severity
- An optional close action is named and keyboard accessible
- Do not force focus to routine notices

Passed in Chromium:
- Component: [success exposes a heading, named severity icon and message](../tests/components/notification-banner.test.tsx#L12)
- Component: [error exposes a heading, named severity icon and message](../tests/components/notification-banner.test.tsx#L12)
- Component: [warning exposes a heading, named severity icon and message](../tests/components/notification-banner.test.tsx#L12)
- Component: [info-1 exposes a heading, named severity icon and message](../tests/components/notification-banner.test.tsx#L12)
- Component: [info-2 exposes a heading, named severity icon and message](../tests/components/notification-banner.test.tsx#L12)
- E2E: [announces dismissal, remembers it and supports keyboard restoration](../tests/browser/notification-banner.spec.ts#L3)

### breadcrumb

Contract:
- Ancestors link to real destinations
- The current page is identifiable
- Decorative separators do not become extra links

Passed in Chromium:
- E2E: [breadcrumb names the hierarchy and links back to an ancestor](../tests/browser/breadcrumb.spec.ts#L3)

### hamburger-menu-button

Contract:
- Accessible name describes the available action
- Expanded state changes with the menu
- The target menu can be identified

Passed in Chromium:
- Component: [the labelled hamburger toggles the controlled navigation using native button keys](../tests/components/hamburger-menu-button.test.tsx#L6)

### date-picker

Contract:
- Choose a date using a keyboard and observe the input value
- Navigate across a month boundary
- Reject or explain invalid dates
- Dismiss and return focus
- In the standalone grid, use the keyboard to select Today from another month and Clear to return to no selection
- Do not select Today outside an explicit date range or when disabled
- In the popup, compare year options and selection immediately before, on and after each default boundary; an explicit max remains inclusive
- Open a year/month draft with no day at that month or the nearest allowed month; do not select or submit a day until the user chooses it
- Submit valid direct input in either layout without rendering a calendar trigger or applying the implicit navigation range

Passed in Chromium:
- E2E: [typed segments preserve focus, reject impossible dates and submit an ISO date](../tests/browser/date-picker.spec.ts#L3)
- E2E: [calendar supports month navigation, keyboard selection, clear and Escape](../tests/browser/date-picker.spec.ts#L38)
- E2E: [the modal calendar consumes an outside press, restores focus and leaves the background control untouched](../tests/browser/date-picker.spec.ts#L68)
- E2E: [Tab wraps in both directions when Today is available](../tests/browser/date-picker.spec.ts#L250)
- E2E: [Tab wraps in both directions when Today is unavailable](../tests/browser/date-picker.spec.ts#L250)
- E2E: [separated fields keep arrow keys within each textbox](../tests/browser/date-picker.spec.ts#L268)
- E2E: [locking an open picker as read-only preserves its date](../tests/browser/date-picker.spec.ts#L283)
- E2E: [locking an open picker as disabled preserves its date](../tests/browser/date-picker.spec.ts#L283)
- E2E: [reset uses the current range and respects a canceled native reset](../tests/browser/date-picker.spec.ts#L304)
- E2E: [the popup offers only the reference years and enforces both default date boundaries](../tests/browser/date-picker.spec.ts#L93)
- E2E: [a 2025-03 draft opens 2025-03 without committing a day](../tests/browser/date-picker.spec.ts#L135)
- E2E: [a 2020-03 draft opens 2024-06 without committing a day](../tests/browser/date-picker.spec.ts#L135)
- E2E: [a 2030-12 draft opens 2026-06 without committing a day](../tests/browser/date-picker.spec.ts#L135)
- E2E: [consolidated without a calendar has no trigger and submits a valid historical date](../tests/browser/date-picker.spec.ts#L169)
- E2E: [separated without a calendar has no trigger and submits a valid historical date](../tests/browser/date-picker.spec.ts#L169)
- E2E: [Today selects the local day from another month and Clear empties the controlled value by keyboard](../tests/browser/date-picker.spec.ts#L195)
- E2E: [an uncontrolled selection can be cleared; a disabled calendar or out-of-range Today cannot change it](../tests/browser/date-picker.spec.ts#L230)

### file-upload

Contract:
- Choose files by keyboard and receive the same selection from a drop
- Keep good and invalid files from a mixed batch, identify errors on each affected row and remove just that file
- Enforce count and total size across batches, accept exact limits and recover after removal
- Toggle whole-window drops, announce the active drop area and never consume non-file content
- Restore the next remove button or the chooser after removal; submit the remaining native files

Passed in Chromium:
- E2E: [a keyboard chooser and local drop retain good and invalid rows, focus and native submission](../tests/browser/file-upload.spec.ts#L26)
- E2E: [limits are inclusive, apply across batches and recover after the offending extra file is removed](../tests/browser/file-upload.spec.ts#L69)
- E2E: [whole-window drops are opt-in and exclusive, without intercepting text or drops after uncheck](../tests/browser/file-upload.spec.ts#L88)
- E2E: [without a drop zone a required single attachment can replace a stored ID and reset the form](../tests/browser/file-upload.spec.ts#L115)
- E2E: [ancestor fieldset blocks drops and chooser changes without retaining files](../tests/browser/file-upload.spec.ts#L141)

### progress-indicator

Contract:
- Expose a named progressbar without aria-valuenow when indeterminate
- At 99.6, expose 99.6 and render a 99.6% fill even if the printed label is 100%; reserve the completion announcement for the end of the task
- Check fractional values, both bounds, indeterminate transitions and reduced motion

Passed in Chromium:
- Component: [rounds only the visible percentage across determinate and indeterminate readings](../tests/components/progress-indicator.test.tsx#L5)
- E2E: [announces fractional progress explicitly and announces completion only when the operation ends](../tests/browser/progress-indicator.spec.ts#L3)

### page-navigation

Contract:
- Identify the current page and adjacent destinations
- First and last pages do not lead outside the range

Passed in Chromium:
- E2E: [page navigation follows real page URLs and omits unavailable controls](../tests/browser/page-navigation.spec.ts#L3)

### header-container

Contract:
- Wide and compact layouts retain the same destinations
- A compact menu trigger reveals displaced items
- Closed compact content is not tabbable

Passed in Chromium:
- E2E: [full header places the brand and utility above the navigation](../tests/browser/header-container.spec.ts#L3)
- E2E: [narrow disclosure includes the displaced utilities and navigation](../tests/browser/header-container.spec.ts#L25)
- E2E: [Escape dismisses a compact navigation drawer before its enclosing disclosure](../tests/browser/header-container.spec.ts#L55)
- E2E: [changing navigation layout unmounts the outgoing variant and clears modality](../tests/browser/header-container.spec.ts#L72)
- E2E: [only displaced header slots have a compact disclosure](../tests/browser/header-container.spec.ts#L95)

### button

Contract:
- Activate with Enter or Space; normal actions do not submit an enclosing form
- A disabled action cannot run
- Check key color, focus outline and touch target in the default theme

Passed in Chromium:
- Component: [defaults to a non-submit button with the DADS medium appearance](../tests/components/button.test.tsx#L6)
- Component: [caller utilities replace conflicting defaults and preserve the rest of the button variant](../tests/components/button.test.tsx#L13)
- Component: [disabled ButtonLink exposes no destination and cannot activate](../tests/components/button.test.tsx#L21)
- E2E: [native save actions, a disabled submit and a keyboard link work together in the form](../tests/browser/button.spec.ts#L3)

### bottom-navigation

Contract:
- Expose named links in a navigation landmark
- Indicate the current destination without color
- Do not obscure content or include this pattern in the standard application

Passed in Chromium:
- E2E: [legacy bottom navigation stays in flow and identifies the selected destination](../tests/browser/bottom-navigation.spec.ts#L3)
- E2E: [the catalogue links to the deprecated example without mounting the control](../tests/browser/bottom-navigation.spec.ts#L23)

### heading

Contract:
- The requested rank exists in the accessibility tree
- Shoulder text is not a second heading
- Changing decoration does not change rank

Passed in Chromium:
- Component: [keeps the shoulder out of the heading name and separates visual scale from heading level](../tests/components/heading.test.tsx#L5)
- Component: [changing the decoration preserves the requested heading rank](../tests/components/heading.test.tsx#L22)

### mega-menu

Contract:
- Hover alone does not open the panel
- Keyboard activation and dismissal work
- All listed destinations are links

Passed in Chromium:
- E2E: [a panel opens on activation and exposes its overview and every child destination](../tests/browser/mega-menu.spec.ts#L3)
- E2E: [keyboard opens and traverses panels, Escape returns to the trigger](../tests/browser/mega-menu.spec.ts#L29)
- E2E: [the compact header has a usable mobile route to the same destinations](../tests/browser/mega-menu.spec.ts#L51)
- E2E: [switching to a compact viewport removes an open desktop panel from the tab order](../tests/browser/mega-menu.spec.ts#L62)

### menu-list

Contract:
- Links have identifiable destinations
- Current-item and expanded states are distinguishable
- Tab order follows reading order

Passed in Chromium:
- E2E: [navigation links stay links while a disclosure toggles a nested list](../tests/browser/menu-list.spec.ts#L3)

### menu-list-box

Contract:
- Click focuses the first item, the only item with tabindex=0; Down moves to the second and Enter executes it, closes and restores the opener
- Open with Down or Up at the first or last item; navigate, dismiss with Escape and follow native links
- Communicate open/closed state and keep disabled commands from executing

Passed in Chromium:
- E2E: [click enters the first item; Down followed by Enter invokes the second and restores the opener](../tests/browser/menu-list-box.spec.ts#L3)
- E2E: [the menu button supports roving focus, disabled actions, selection and native links](../tests/browser/menu-list-box.spec.ts#L32)

### modal-dialog

Contract:
- Focus enters and stays in the dialog until dismissal
- Escape or an explicit close button dismisses it
- Focus returns to the invoker

Passed in Chromium:
- E2E: [confirmation is genuinely modal, with non-destructive Escape and a working action](../tests/browser/modal-dialog.spec.ts#L3)
- E2E: [a false conditional action still leaves a pointer-operated dismissal](../tests/browser/modal-dialog.spec.ts#L38)

### toc

Contract:
- Each link targets a real unique heading ID
- The visible heading labels the navigation
- Nested sections preserve list hierarchy

Passed in Chromium:
- E2E: [names the navigation and links to matching headings at each level](../tests/browser/toc.spec.ts#L3)

### mobile-menu

Contract:
- Reach a nested destination using only a keyboard
- Back or collapse returns to the correct level
- Closing the drawer restores the opener

Passed in Chromium:
- E2E: [drill-down moves focus into the new level and back to its exact opener](../tests/browser/mobile-menu.spec.ts#L5)
- E2E: [inline expansion leaves sibling links in place and Escape restores focus](../tests/browser/mobile-menu.spec.ts#L31)
- E2E: [refreshing item data keeps focus on the same link in the active section](../tests/browser/mobile-menu.spec.ts#L51)

### utility-link

Contract:
- Every link has a readable name and real URL
- Keyboard focus remains visible next to separators

Passed in Chromium:
- Component: [keyboard focus has a visible outline on either side of a decorative separator](../tests/components/utility-link.test.tsx#L6)
- E2E: [utility link distinguishes a new tab and a keyboard-activatable local link](../tests/browser/utility-link.spec.ts#L3)

### radio

Contract:
- Arrow keys change selection within one group
- The submitted value matches the single selected item
- Disabled choices cannot be selected

Passed in Chromium:
- E2E: [validates the labeled set; arrow keys move the single successful choice](../tests/browser/radio.spec.ts#L3)

### language-selector

Contract:
- Closed Up/Down keep the opener focused and do not prevent the browser default
- While open, Down/Up on the opener enter the first/last link; arrows wrap and Home/End move to the extremes
- Escape closes and restores opener focus; Tab follows the links in reading order
- Identify the current language, visible autonyms and target languages; native link activation follows its destination

Passed in Chromium:
- E2E: [closed arrows belong to the browser; Enter and Space toggle the language list](../tests/browser/language-selector.spec.ts#L3)
- E2E: [language links expose autonyms, follow Tab order and navigate to their native destinations](../tests/browser/language-selector.spec.ts#L47)

### resource-list

Contract:
- Identify each resource and its destination or action
- Status is conveyed in text
- Avoid nested interactive elements

Passed in Chromium:
- E2E: [keeps resource navigation, row selection, and disabled resources distinct](../tests/browser/resource-list.spec.ts#L3)
- E2E: [inline selection responds to the control gutter and title but not supporting text](../tests/browser/resource-list.spec.ts#L32)
- E2E: [long resource metadata wraps without crowding the title or pushing the action offscreen](../tests/browser/resource-list.spec.ts#L49)

### agent-bridge

Passed in Chromium:
- E2E: [app: only the opted-in public tab and finite action are accessible](../tests/browser/agent-bridge.spec.ts#L41)
- E2E: [native: only the opted-in public tab and finite action are accessible](../tests/browser/agent-bridge.spec.ts#L41)
- E2E: [a conflicting native tool registration can be retried after the owner withdraws it](../tests/browser/agent-bridge.spec.ts#L101)
- E2E: [a delayed native acknowledgement cannot update the next bridge session](../tests/browser/agent-bridge.spec.ts#L127)
- E2E: [explicit registration reports absence without disabling the application tool](../tests/browser/agent-bridge.spec.ts#L155)
