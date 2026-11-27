export const styles = {
  root: [
    'dads-file-upload',
    'block border-0 p-0 min-w-0 text-dads-gray-800',
    'font-dads text-base font-normal leading-[1.7] tracking-[.02em] wrap-anywhere',
    '[&_legend]:font-bold',
    '[&_p]:m-0',
    String.raw`[&[data-has-error]_:is(.dads-file-upload\_\_drop-area,.dads-button[data-type=outline])]:border-dads-error-1`,
  ].join(' '),
  dropArea: [
    'dads-file-upload__drop-area',
    'mt-2 border border-solid border-dads-gray-536 rounded-lg',
    'bg-dads-gray-50 p-8',
    'data-dragover:bg-dads-green-50',
    'data-dragover:[outline:4px_solid_var(--color-semantic-success-1)] data-dragover:-outline-offset-4',
  ].join(' '),
  picker: 'dads-file-upload__picker mt-2',
  buttonArea:
    'dads-file-upload__button-area flex flex-wrap items-center gap-y-2 gap-x-4 [&_p]:flex-[1_1_12em]',
  choose: [
    'dads-file-upload__choose',
    'relative',
    '[&_input]:absolute [&_input]:inset-0 [&_input]:w-full [&_input]:h-full [&_input]:opacity-0',
    '[&_input]:cursor-pointer',
    '[&:has(:focus-visible)]:[outline:4px_solid_var(--color-neutral-black)]',
    '[&:has(:focus-visible)]:outline-offset-2',
    '[&:has(:focus-visible)]:[box-shadow:0_0_0_2px_var(--color-primitive-yellow-300)]',
    '[&:has(:disabled)]:border-dads-gray-420',
    '[&:has(:disabled)]:text-dads-gray-600',
    '[&_:disabled]:cursor-not-allowed',
  ].join(' '),
  selectSummary: [
    'dads-file-upload__select-summary',
    '[.dads-file-upload_&:not(:empty)]:mt-2 [.dads-file-upload_&:not(:empty)]:mb-0',
    '[.dads-file-upload_&:not(:empty)]:mx-0',
  ].join(' '),
  errorMessages: 'dads-file-upload__error-messages mt-2 mb-0 mx-0 p-0 list-none text-dads-error-2',
  expandDropArea: 'dads-file-upload__expand-drop-area mt-12 -mb-4 -ml-1 mr-0',
  emptyMessage: [
    'dads-file-upload__empty-message',
    '[.dads-file-upload_&]:mt-4 [.dads-file-upload_&]:mb-0 [.dads-file-upload_&]:mx-0',
  ].join(' '),
  fileList:
    'dads-file-upload__file-list mt-4 mb-0 mx-0 p-0 list-none [counter-reset:dads-upload-file]',
  fileItem: [
    'dads-file-upload__file-item',
    'flex items-baseline [counter-increment:dads-upload-file]',
    String.raw`[.dads-file-upload\_\_file-item+&]:mt-1`,
  ].join(' '),
  removeButton: [
    'dads-file-upload__remove-button',
    '[&.dads-button[data-size=xs]]:flex-none [&.dads-button[data-size=xs]]:min-w-12',
    '[&.dads-button[data-size=xs]]:min-h-7.5 [&.dads-button[data-size=xs]]:text-base',
  ].join(' '),
  fileMarker: [
    'dads-file-upload__file-marker',
    'flex-none w-8',
    `before:content-[counter(dads-upload-file)_'.']`,
    '[.dads-file-upload[data-multiple=false]_&]:grid [.dads-file-upload[data-multiple=false]_&]:self-start',
    '[.dads-file-upload[data-multiple=false]_&]:place-items-center',
    '[.dads-file-upload[data-multiple=false]_&]:w-6 [.dads-file-upload[data-multiple=false]_&]:h-7.5',
    `[.dads-file-upload[data-multiple=false]_&::before]:content-['']`,
    '[.dads-file-upload[data-multiple=false]_&::before]:w-1.5',
    '[.dads-file-upload[data-multiple=false]_&::before]:h-1.5',
    '[.dads-file-upload[data-multiple=false]_&::before]:rounded-full',
    '[.dads-file-upload[data-multiple=false]_&::before]:bg-current',
    'forced-colors:[.dads-file-upload[data-multiple=false]_&::before]:bg-[CanvasText]',
  ].join(' '),
  fileInfo: [
    'dads-file-upload__file-info',
    'flex-1 min-w-0',
    String.raw`[.dads-file-upload\_\_file-item[data-error]_&]:[border-left:4px_solid_var(--color-semantic-error-1)]`,
    String.raw`[.dads-file-upload\_\_file-item[data-error]_&]:pl-2`,
    String.raw`[.dads-file-upload\_\_file-item[data-error]_&]:text-dads-error-1`,
  ].join(' '),
  fileName: 'dads-file-upload__file-name mr-4',
  fileMeta: [
    'dads-file-upload__file-meta',
    'text-dads-gray-600',
    String.raw`[.dads-file-upload\_\_file-item[data-error]_&]:text-inherit`,
  ].join(' '),
  viewportOverlay: [
    'dads-file-upload__viewport-overlay',
    'fixed inset-0 z-9999 border-4 border-solid border-dads-success-1',
    'bg-dads-green-50 text-dads-gray-800',
    'font-dads',
  ].join(' '),
  viewportOverlayMessage: [
    'dads-file-upload__viewport-overlay-message',
    'flex items-center justify-center flex-wrap content-center size-full p-[calc(8_*_var(--dads-space)_-_4px)]',
    'text-[clamp(1.125rem,.75rem_+_1.875vw,3rem)] font-bold pointer-events-none',
  ].join(' '),
};

export const parts = {
  area: 'dads-file-upload__area',
  div: 'sr-only',
};
