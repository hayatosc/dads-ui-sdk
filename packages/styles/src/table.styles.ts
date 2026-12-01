import { cn } from 'cn';

export function tableClasses(
  dense: boolean,
  striped: boolean,
  highlightRows: boolean,
  className?: string,
) {
  return cn(
    styles.table,
    dense ? '[&_:is(td,th)]:py-3' : '[&_:is(td,th)]:py-5',
    striped || highlightRows
      ? '[&_:where(td,th)]:border-dads-gray-500'
      : '[&_:where(td,th)]:border-dads-gray-420',
    striped && '[&_tr:nth-child(even)]:bg-dads-gray-50',
    highlightRows && 'hover:[&_tr:hover]:bg-dads-key-50',
    className,
  );
}

export const sortIcons = {
  none: 'M17 18.11L21.27 14L22 14.7L16.5 20L11 14.7L11.73 14L16 18.12V4H17V18.12ZM8 5.88L12.27 10L13 9.3L7.5 4L2 9.3L2.73 10L7 5.88V20H8V5.88Z',
  ascending:
    'M17 18.12L21.27 14L22 14.7L16.5 20L11 14.7L11.73 14L16 18.12V4H17V18.12ZM14 8.92L11.73 11L9 8.52V20H6V8.52L3.27 11L1 8.93L7.5 3L14 8.93Z',
  descending:
    'M7 5.88L2.73 10L2 9.3L7.5 4L13 9.3L12.27 10L8 5.88V20H7V5.88ZM10 15.08L12.27 13L15 15.48V4H18V15.48L20.73 13L23 15.07L16.5 21L10 15.07Z',
};

export const styles = {
  root: cn(
    'dads-table',
    'm-0 flex flex-col items-start gap-y-4',
    'font-dads text-base/[1.7] tracking-[0.02em] text-dads-gray-800',
    'data-[size=dense]:leading-[1.3]',
    '**:data-[layout=fixed]:table-fixed **:data-[width=full]:w-full',
  ),
  caption: 'dads-table__caption font-bold text-[1.0625rem]',
  table: cn(
    'dads-table__table border-collapse',
    '[&_:is(th,td)]:px-4 [&_:is(th,td)]:text-start [&_:is(th,td)]:align-baseline [&_th]:font-bold',
    '[&_th[scope]]:border-dads-gray-500 [&_th[scope]]:bg-dads-gray-100 [&_th[scope]]:text-dads-gray-900',
    '[&_tr:last-child>th:is([scope=col],[scope=colgroup])]:border-b [&_tr:last-child>th:is([scope=col],[scope=colgroup])]:border-b-dads-black',
    '[&_th:is([scope=row],[scope=rowgroup]):last-of-type]:border-e [&_th:is([scope=row],[scope=rowgroup]):last-of-type]:border-e-dads-black',
    '[&[data-selectable]>:is(thead,tbody,tfoot)>tr>:where(td,th)]:border-dads-gray-500',
    String.raw`selectable-empty-cell:relative`,
    String.raw`selectable-empty-cell:box-border`,
    String.raw`selectable-empty-cell:w-10`,
    String.raw`selectable-empty-cell:p-0`,
    String.raw`selectable-empty-checkbox:absolute`,
    String.raw`selectable-empty-checkbox:inset-0`,
    String.raw`selectable-empty-checkbox:grid`,
    String.raw`selectable-empty-checkbox:w-auto`,
    String.raw`selectable-empty-checkbox:justify-center`,
    String.raw`selectable-empty-checkbox:pt-2.5`,
    '[&[data-selectable]>tbody>tr:has(>:first-child_input[type=checkbox]:checked)>:is(td,th)]:[background:linear-gradient(white,white)_top/100%_1px_no-repeat,linear-gradient(90deg,white,white)_left/0px_100%_no-repeat,var(--color-key-100)]',
    "[&[data-selectable]:is([data-cell-border=''],[data-cell-border~=left])>tbody>tr:has(>:first-child_input[type=checkbox]:checked)>:is(td,th)]:[background:linear-gradient(white,white)_top/100%_1px_no-repeat,linear-gradient(90deg,white,white)_left/1px_100%_no-repeat,var(--color-key-100)]",
    "[&[data-selectable]>tbody:is([data-cell-border=''],[data-cell-border~=left])>tr:has(>:first-child_input[type=checkbox]:checked)>:is(td,th)]:[background:linear-gradient(white,white)_top/100%_1px_no-repeat,linear-gradient(90deg,white,white)_left/1px_100%_no-repeat,var(--color-key-100)]",
    '[&[data-selectable]:is([data-cell-border~=right])>tbody>tr:has(>:first-child_input[type=checkbox]:checked)>:is(td,th)+:is(td,th)]:[background:linear-gradient(white,white)_top/100%_1px_no-repeat,linear-gradient(90deg,white,white)_left/1px_100%_no-repeat,var(--color-key-100)]',
    '[&[data-selectable]>tbody[data-cell-border~=right]>tr:has(>:first-child_input[type=checkbox]:checked)>:is(td,th)+:is(td,th)]:[background:linear-gradient(white,white)_top/100%_1px_no-repeat,linear-gradient(90deg,white,white)_left/1px_100%_no-repeat,var(--color-key-100)]',
    "[&_[data-cell-border='']_:where(td,th)]:border [&:is([data-cell-border=''])_:where(td,th)]:border",
    '[&_[data-cell-border~=bottom]_:where(td,th)]:border-b [&[data-cell-border~=bottom]_:where(td,th)]:border-b',
    '[&_[data-cell-border~=top]_:where(td,th)]:border-t [&[data-cell-border~=top]_:where(td,th)]:border-t',
    '[&_[data-cell-border~=right]_:where(td,th)]:border-e [&[data-cell-border~=right]_:where(td,th)]:border-e',
    '[&_[data-cell-border~=left]_:where(td,th)]:border-s [&[data-cell-border~=left]_:where(td,th)]:border-s',
  ),
  sortHeader: 'dads-table__sort-header [[data-size=dense]_&[data-sort-header]]:py-0',
  sortInner: 'flex items-start justify-between gap-x-1',
  sortLabel: 'min-w-0 py-2 [[data-size=dense]_&]:py-[0.6875rem]',
  sortButton: cn(
    'inline-flex max-w-full cursor-pointer items-start gap-x-1',
    'text-start underline underline-offset-3',
    'hover:decoration-3',
    'focus-visible:rounded-sm focus-visible:bg-dads-yellow-300',
  ),
  sortIcon: 'block size-6 shrink-0 self-start mt-0.5 [[data-size=dense]_&]:-mt-0.5',
  headerAction: '-me-4 shrink-0',
  scroll: cn(
    'dads-table__scroll',
    'relative w-full min-w-0',
    `[&[data-overflow-x]:not([data-at-x-start])::before]:content-empty`,
    '[&[data-overflow-x]:not([data-at-x-start])::before]:absolute',
    '[&[data-overflow-x]:not([data-at-x-start])::before]:z-1',
    '[&[data-overflow-x]:not([data-at-x-start])::before]:inset-y-0',
    '[&[data-overflow-x]:not([data-at-x-start])::before]:w-6',
    '[&[data-overflow-x]:not([data-at-x-start])::before]:pointer-events-none',
    `[&[data-overflow-x]:not([data-at-x-end])::after]:content-empty`,
    '[&[data-overflow-x]:not([data-at-x-end])::after]:absolute',
    '[&[data-overflow-x]:not([data-at-x-end])::after]:z-1',
    '[&[data-overflow-x]:not([data-at-x-end])::after]:inset-y-0',
    '[&[data-overflow-x]:not([data-at-x-end])::after]:w-6',
    '[&[data-overflow-x]:not([data-at-x-end])::after]:pointer-events-none',
    // linear-gradient rejects logical directions, so RTL reverses the physical fade.
    'before:inset-s-0 before:[background:linear-gradient(to_right,var(--color-neutral-opacity-gray-400),transparent)] rtl:before:[background:linear-gradient(to_left,var(--color-neutral-opacity-gray-400),transparent)]',
    'after:inset-e-0 after:[background:linear-gradient(to_left,var(--color-neutral-opacity-gray-400),transparent)] rtl:after:[background:linear-gradient(to_right,var(--color-neutral-opacity-gray-400),transparent)]',
  ),
  viewport: cn(
    'dads-table__viewport',
    'w-full overflow-x-auto',
    'focus-visible:[outline:4px_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:[box-shadow:0_0_0_2px_var(--color-primitive-yellow-300)]',
  ),
};
