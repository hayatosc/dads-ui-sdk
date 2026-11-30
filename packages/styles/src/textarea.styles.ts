export const styles = {
  root: [
    'dads-textarea',
    'block text-dads-gray-800 font-normal text-base leading-[1.7]',
    'font-dads tracking-[0.02em]',
    String.raw`before:-mb-4 before:block before:h-0 before:pt-4 before:content-['\200B']`,
  ].join(' '),
  textarea: [
    'dads-textarea__textarea',
    'block box-border max-w-full border border-solid border-dads-gray-600',
    'bg-dads-white p-4 rounded-lg text-dads-gray-900',
    '[font-family:inherit] [font-size:inherit] [font-weight:inherit] leading-[inherit] [font-style:inherit]',
    'tracking-[normal] resize-y',
    '[&:read-only:not(:disabled,[aria-disabled=true])]:border-dashed',
    'focus-visible:[outline:0.25rem_solid_var(--color-neutral-black)] focus-visible:outline-offset-2',
    'focus-visible:[box-shadow:0_0_0_0.125rem_var(--color-primitive-yellow-300)]',
    '[@media(hover:hover)]:[&:not(:read-only):hover]:border-dads-black',
    '[&:is(:user-invalid,[aria-invalid=true])]:border-dads-error-1',
    '[@media(hover:hover)]:[&:is(:user-invalid,[aria-invalid=true]):hover]:border-dads-red-1000',
    '[&:is(:disabled,[aria-disabled=true])]:border-dads-gray-300',
    '[&:is(:disabled,[aria-disabled=true])]:bg-dads-gray-50',
    '[&:is(:disabled,[aria-disabled=true])]:text-dads-gray-420',
    '[&:is(:disabled,[aria-disabled=true])]:resize-none',
    '[&:is(:disabled,[aria-disabled=true]):hover]:border-dads-gray-300',
    '[&:is(:disabled,[aria-disabled=true]):hover]:bg-dads-gray-50',
    '[&:is(:disabled,[aria-disabled=true]):hover]:text-dads-gray-420',
    '[&:is(:disabled,[aria-disabled=true]):hover]:resize-none',
    'forced-colors:aria-disabled:border-[GrayText] forced-colors:aria-disabled:text-[GrayText]',
    'forced-colors:aria-disabled:hover:border-[GrayText] forced-colors:aria-disabled:hover:text-[GrayText]',
  ].join(' '),
  counter: [
    'dads-textarea__counter',
    'block mt-2 text-dads-gray-600 text-base leading-none tracking-[0.02em]',
    'data-exceeded:text-dads-error-1',
  ].join(' '),
};

export const parts = {
  span: 'sr-only',
};
