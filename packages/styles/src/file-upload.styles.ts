import { styleHook } from './presets.styles';
import { cn } from 'cn';

export const styles = {
  root: cn(
    styleHook('dads-file-upload'),
    'block min-w-0 border-0 p-0 text-dads-gray-800',
    'font-dads text-base/[1.7] font-normal tracking-[.02em] wrap-anywhere',
    '[&_legend]:font-bold',
    '[&_p]:m-0',
    String.raw`[&[data-has-error]_:is(.dads-file-upload\_\_drop-area,.dads-button[data-type=outline])]:border-dads-error-1`,
  ),
  dropArea: cn(
    styleHook('dads-file-upload__drop-area'),
    'mt-2 rounded-lg border border-solid border-dads-gray-536',
    'bg-dads-gray-50 p-8',
    'data-dragover:bg-dads-green-50',
    'data-dragover:[outline:4px_solid_var(--color-semantic-success-1)] data-dragover:-outline-offset-4',
  ),
  picker: styleHook('dads-file-upload__picker', 'mt-2'),
  buttonArea: styleHook(
    'dads-file-upload__button-area',
    'flex flex-wrap items-center gap-x-4 gap-y-2 [&_p]:flex-[1_1_12em]',
  ),
  choose: cn(
    styleHook('dads-file-upload__choose'),
    'relative',
    '[&_input]:absolute [&_input]:inset-0 [&_input]:size-full [&_input]:opacity-0',
    '[&_input]:cursor-pointer',
    'has-focus-visible:[outline:4px_solid_var(--color-neutral-black)]',
    'has-focus-visible:outline-offset-2',
    'has-focus-visible:[box-shadow:0_0_0_2px_var(--color-primitive-yellow-300)]',
    'has-disabled:border-dads-gray-420',
    'has-disabled:text-dads-gray-600',
    '**:disabled:cursor-not-allowed',
  ),
  selectSummary: cn(
    styleHook('dads-file-upload__select-summary'),
    '[.dads-file-upload_&:not(:empty)]:mt-2 [.dads-file-upload_&:not(:empty)]:mb-0',
    '[.dads-file-upload_&:not(:empty)]:mx-0',
  ),
  errorMessages: styleHook(
    'dads-file-upload__error-messages',
    'mx-0 mt-2 mb-0 list-none p-0 text-dads-error-2',
  ),
  expandDropArea: styleHook('dads-file-upload__expand-drop-area', '-ms-1 me-0 mt-12 -mb-4'),
  emptyMessage: cn(
    styleHook('dads-file-upload__empty-message'),
    String.raw`[&.dads-file-upload\_\_empty-message]:mx-0 [&.dads-file-upload\_\_empty-message]:mt-4 [&.dads-file-upload\_\_empty-message]:mb-0`,
  ),
  fileList: styleHook(
    'dads-file-upload__file-list',
    'mx-0 mt-4 mb-0 list-none p-0 [counter-reset:dads-upload-file]',
  ),
  fileItem: cn(
    styleHook('dads-file-upload__file-item'),
    'flex items-baseline [counter-increment:dads-upload-file]',
    String.raw`[.dads-file-upload\_\_file-item+&]:mt-1`,
  ),
  removeButton: cn(
    styleHook('dads-file-upload__remove-button'),
    '[&.dads-button[data-size=xs]]:min-w-12 [&.dads-button[data-size=xs]]:flex-none',
    '[&.dads-button[data-size=xs]]:min-h-7.5 [&.dads-button[data-size=xs]]:text-base',
  ),
  fileMarker: cn(
    styleHook('dads-file-upload__file-marker'),
    'w-8 flex-none',
    `before:content-[counter(dads-upload-file)_'.']`,
    '[.dads-file-upload[data-multiple=false]_&]:grid [.dads-file-upload[data-multiple=false]_&]:self-start',
    '[.dads-file-upload[data-multiple=false]_&]:place-items-center',
    '[.dads-file-upload[data-multiple=false]_&]:h-7.5 [.dads-file-upload[data-multiple=false]_&]:w-6',
    `[.dads-file-upload[data-multiple=false]_&::before]:dads-content-empty`,
    '[.dads-file-upload[data-multiple=false]_&::before]:w-1.5',
    '[.dads-file-upload[data-multiple=false]_&::before]:h-1.5',
    '[.dads-file-upload[data-multiple=false]_&::before]:rounded-full',
    '[.dads-file-upload[data-multiple=false]_&::before]:bg-current',
    'forced-colors:[.dads-file-upload[data-multiple=false]_&::before]:bg-[CanvasText]',
  ),
  fileInfo: cn(
    styleHook('dads-file-upload__file-info'),
    'min-w-0 flex-1',
    String.raw`[.dads-file-upload\_\_file-item[data-error]_&]:[border-inline-start:4px_solid_var(--color-semantic-error-1)]`,
    String.raw`[.dads-file-upload\_\_file-item[data-error]_&]:ps-2`,
    String.raw`[.dads-file-upload\_\_file-item[data-error]_&]:text-dads-error-1`,
  ),
  fileName: styleHook('dads-file-upload__file-name', 'me-4'),
  fileMeta: cn(
    styleHook('dads-file-upload__file-meta'),
    'text-dads-gray-600',
    String.raw`[.dads-file-upload\_\_file-item[data-error]_&]:text-inherit`,
  ),
  viewportOverlay: cn(
    styleHook('dads-file-upload__viewport-overlay'),
    'fixed inset-0 z-9999 border-4 border-solid border-dads-success-1',
    'bg-dads-green-50 text-dads-gray-800',
    'font-dads',
  ),
  viewportOverlayMessage: cn(
    styleHook('dads-file-upload__viewport-overlay-message'),
    'flex size-full flex-wrap place-content-center items-center p-[calc(8*var(--dads-space)-4px)]',
    'pointer-events-none text-[clamp(1.125rem,.75rem+1.875vw,3rem)] font-bold',
  ),
};

export const parts = {
  area: styleHook('dads-file-upload__area'),
  div: 'sr-only',
};
