# Migrate custom Tailwind utilities and variants

DADS custom utility and variant names now start with `dads-`. This keeps DADS definitions separate from consumer definitions with the same legacy names. Native Tailwind classes, DADS tokens, and component props are unchanged by this naming migration. For local styling, edit the element’s `className` (React) or `:class` (Vue) binding or its adjacent recipe. Marker-only classes are no longer emitted. The `dads-component-defaults` utility explicitly applies scoped DADS spacing, radii, link styles, and keyboard focus styles.

When updating an existing component, update its shared theme and sibling recipes together. For React, also update the Tailwind entry point using the matching registry item; for Vue, keep importing the updated local theme. Port any local class overrides and CSS that target a DADS recipe to the new names. For example, change `enabled-hover:border-dads-black` to `dads-enabled-hover:border-dads-black`. If your stylesheet contains old definitions installed by DADS, remove only those definitions after migrating any usages. Leave your own same-named definitions and their consumers unchanged.

| Previous name                | DADS name                         |
| ---------------------------- | --------------------------------- |
| `any-link-focus`             | `dads-any-link-focus`             |
| `base-select-picker`         | `dads-base-select-picker`         |
| `box-focus`                  | `dads-box-focus`                  |
| `calendar-day-hover`         | `dads-calendar-day-hover`         |
| `carousel-wide-others-open`  | `dads-carousel-wide-others-open`  |
| `checked-before`             | `dads-checked-before`             |
| `checked-enabled`            | `dads-checked-enabled`            |
| `child-anchor-focus`         | `dads-child-anchor-focus`         |
| `child-button-focus`         | `dads-child-button-focus`         |
| `child-input-focus`          | `dads-child-input-focus`          |
| `child-select-focus`         | `dads-child-select-focus`         |
| `content-empty`              | `dads-content-empty`              |
| `current-after`              | `dads-current-after`              |
| `current-hover`              | `dads-current-hover`              |
| `disabled-hover`             | `dads-disabled-hover`             |
| `enabled-active`             | `dads-enabled-active`             |
| `enabled-hover`              | `dads-enabled-hover`              |
| `enabled-not-disabled-hover` | `dads-enabled-not-disabled-hover` |
| `focus-after`                | `dads-focus-after`                |
| `forced-after`               | `dads-forced-after`               |
| `forced-control-disabled`    | `dads-forced-control-disabled`    |
| `forced-data-disabled`       | `dads-forced-data-disabled`       |
| `forced-disabled`            | `dads-forced-disabled`            |
| `forced-disabled-control`    | `dads-forced-disabled-control`    |
| `forced-disabled-hover`      | `dads-forced-disabled-hover`      |
| `forced-switch-hover`        | `dads-forced-switch-hover`        |
| `horizontal-field`           | `dads-horizontal-field`           |
| `hover-after`                | `dads-hover-after`                |
| `hover-child-button`         | `dads-hover-child-button`         |
| `hover-child-button-after`   | `dads-hover-child-button-after`   |
| `hover-enabled`              | `dads-hover-enabled`              |
| `hover-invalid`              | `dads-hover-invalid`              |
| `hover-link`                 | `dads-hover-link`                 |
| `hover-link-after`           | `dads-hover-link-after`           |
| `hover-option`               | `dads-hover-option`               |
| `hover-switch-mode`          | `dads-hover-switch-mode`          |
| `hover-unselected`           | `dads-hover-unselected`           |
| `hover-writable`             | `dads-hover-writable`             |
| `option-focus`               | `dads-option-focus`               |
| `selectable-empty-cell`      | `dads-selectable-empty-cell`      |
| `selectable-empty-checkbox`  | `dads-selectable-empty-checkbox`  |
| `standard-focus`             | `dads-standard-focus`             |
| `tab-idle-hover`             | `dads-tab-idle-hover`             |
