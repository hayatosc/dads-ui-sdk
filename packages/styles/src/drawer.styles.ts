export const styles = {
  root: [
    'dads-drawer',
    'm-[unset] max-w-full max-h-[unset] box-border w-72 h-dvh [box-shadow:var(--elevation-2)]',
    'bg-dads-white border-0 p-0 text-dads-gray-800 font-normal',
    'text-base leading-[1.7] font-dads tracking-[0.02em]',
    'data-[placement=right]:left-auto data-[placement=right]:[border-left:1px_solid_transparent]',
    'data-[placement=left]:right-auto data-[placement=left]:[border-right:1px_solid_transparent]',
    `[&[open]]:grid [&[open]]:[grid-template:'header'_auto_'body'_1fr_/_1fr]`,
    '[&::backdrop]:bg-dads-opacity-gray-100',
    'forced-colors:[&::backdrop]:bg-[#000b]',
    'data-[placement=full]:w-full',
  ].join(' '),
  header: [
    'dads-drawer__header',
    'flex [grid-area:header] py-5 px-4',
    '[.dads-drawer[data-placement=right]_&]:justify-end',
    '[.dads-drawer[data-placement=left]_&]:justify-start',
  ].join(' '),
  body: 'dads-drawer__body [grid-area:body] overflow-auto overscroll-contain [scrollbar-gutter:stable]',
};

export const parts = {
  h2: "sr-only",
};
