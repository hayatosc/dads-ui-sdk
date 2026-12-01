import { cn } from 'cn';

export const styles = {
  mobile: 'dads-header-container__mobile',
  root: cn(
    'dads-header-container',
    `grid grid-cols-[minmax(0,1fr)_auto_auto] [grid-template-areas:'brand_persistent_trigger'_'panel_panel_panel']`,
    'min-h-18 items-center gap-x-2 px-4 [border-bottom:1px_solid_var(--color-neutral-solid-gray-420)]',
    'bg-dads-white font-dads text-dads-gray-900',
    'md:grid-cols-[auto_minmax(0,1fr)_auto]',
    `md:gap-x-4 md:[grid-template-areas:'brand_persistent_utility'_'navigation_navigation_navigation']`,
    `md:data-[layout='slim']:grid-cols-[auto_auto_minmax(0,1fr)_auto]`,
    `md:data-[layout='slim']:[grid-template-areas:'brand_persistent_navigation_utility']`,
  ),
  brand: 'dads-header-container__brand [grid-area:brand] flex items-center min-h-18 wrap-anywhere',
  persistent: 'dads-header-container__persistent [grid-area:persistent] md:justify-self-end',
  utilities: 'dads-header-container__utilities [grid-area:utility]',
  navigation: 'dads-header-container__navigation [grid-area:navigation] min-w-0',
  trigger: cn(
    'dads-header-container__trigger',
    'inline-flex min-h-11 items-center gap-1 border-0 [grid-area:trigger]',
    'rounded-md bg-transparent px-3 py-1 text-dads-gray-800',
    'font-[inherit] [font-size:inherit] leading-[inherit] [font-weight:inherit] [font-style:inherit]',
    'cursor-pointer',
    'hover:bg-dads-gray-50',
    'focus-visible:bg-dads-yellow-300',
  ),
  panel: cn(
    'dads-header-container__panel',
    'hidden [grid-area:panel]',
    `data-[open='true']:flex data-[open='true']:flex-col data-[open='true']:gap-3`,
    `data-[open='true']:py-4 data-[open='true']:[border-top:1px_solid_var(--color-neutral-solid-gray-200)]`,
    'md:contents',
    `md:data-[open='true']:contents`,
  ),
};
