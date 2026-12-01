import { cn } from 'cn';

export type StepState = keyof typeof numberStates;

export function stepBadgeClasses(state: StepState, small: boolean) {
  return {
    icon: cn(
      parts.stateIcon,
      small
        ? 'inset-s-[calc(50%+0.25rem)] -top-2.25 [&>svg]:size-5'
        : 'inset-s-[calc(50%+0.375rem)] -top-2.5',
      state === 'completed'
        ? 'forced-colors:[&_circle]:fill-[CanvasText] forced-colors:[&_path]:fill-[Canvas]'
        : 'forced-colors:[&_path]:fill-[CanvasText]',
    ),
    label:
      state === 'editing' || state === 'error'
        ? cn(
            'dads-step-navigation__state-label',
            'absolute -inset-x-full top-[calc(100%+0.5rem)] mx-auto h-[1.2em] w-[4em]',
            'bg-dads-white text-center text-sm/[1.2] font-normal tracking-normal',
          )
        : 'sr-only',
  };
}

export function stepNavigationClasses(
  size: keyof typeof sizes,
  orientation: 'horizontal' | 'vertical',
  className?: string,
) {
  const horizontal = orientation === 'horizontal';
  const variant = sizes[size];
  const header = cn(
    parts.header,
    horizontal ? 'w-full text-center' : 'relative flex items-baseline gap-4 text-start',
  );
  return {
    root: cn(parts.root, horizontal && 'overflow-x-auto py-1.5', className),
    header,
    link: cn(header, parts.a),
    summary: parts.p,
    list: cn(parts.ol, !horizontal && 'flex-col'),
    title: cn(
      parts.title,
      size === 'small' ? 'text-base/[1.7]' : 'text-lg/[1.6]',
      horizontal ? variant.horizontalTitle : variant.verticalTitle,
    ),
    description: cn(
      parts.description,
      horizontal ? ['text-center', variant.horizontalDesc] : variant.verticalDesc,
    ),
    step: cn(
      parts.step,
      horizontal
        ? cn(
            'w-80 min-w-40 px-4',
            'before:inset-e-1/2 before:w-1/2 before:border-b after:inset-s-1/2 after:w-1/2 after:border-b',
          )
        : cn(
            'flex-1 pb-6 last:pb-0',
            'before:top-0 before:h-8 before:border-e after:top-8 after:bottom-0 after:border-e',
          ),
      horizontal ? variant.y : variant.x,
    ),
    number: (state: StepState | undefined, current: boolean, linked: boolean) =>
      cn(
        parts.number,
        variant.number,
        horizontal ? 'mx-auto' : 'shrink-0',
        state && numberStates[state],
        current && [
          'ring-2 ring-dads-white outline-offset-2 outline-dads-gray-800',
          variant.outline,
        ],
        linked &&
          'group-focus-visible/step:ring-2 group-focus-visible/step:ring-dads-yellow-300 group-focus-visible/step:outline-4 group-focus-visible/step:outline-offset-2 group-focus-visible/step:outline-dads-black',
        linked &&
          (state === 'skipped'
            ? 'group-hover/step:border-2'
            : 'group-hover/step:outline group-hover/step:outline-dads-gray-800'),
      ),
  };
}

const sizes = {
  normal: {
    number: 'm-1 h-11 min-w-11 border-2 text-xl/normal',
    outline: 'outline-2',
    x: 'before:inset-s-6.5 after:inset-s-6.5',
    y: 'before:top-6.5 after:top-6.5',
    horizontalTitle: 'mt-6',
    verticalTitle: 'py-3',
    horizontalDesc: 'mt-2',
    verticalDesc: '-mt-1 ps-17',
  },
  small: {
    number: 'm-0.75 h-8 min-w-8 border text-base/normal',
    outline: 'outline',
    x: 'before:inset-s-4.75 after:inset-s-4.75',
    y: 'before:top-4.75 after:top-4.75',
    horizontalTitle: 'mt-4',
    verticalTitle: 'py-1.25',
    horizontalDesc: 'mt-1',
    verticalDesc: '-mt-px ps-13.5',
  },
};

const numberStates = {
  reached:
    'border-dads-gray-800 bg-dads-gray-800 text-dads-white forced-colors:forced-color-adjust-none forced-colors:bg-[CanvasText] forced-colors:text-[Canvas]',
  completed: 'bg-dads-gray-50',
  editing: '',
  error: 'text-dads-error-1',
  skipped: 'border border-dashed',
};

const parts = {
  stateIcon: cn(
    'dads-step-navigation__state-icon',
    'absolute',
    'rounded-full bg-dads-white',
    '[&>svg]:block [&>svg]:max-w-none',
  ),
  header: cn(
    'dads-step-navigation__header group/step',
    'block',
    'border-0 bg-transparent',
    'p-0',
    'text-inherit',
    '[font:inherit]',
    'text-pretty',
  ),
  root: cn(
    'dads-step-navigation',
    'isolate',
    'font-dads text-base/[1.7] font-normal tracking-[0.02em]',
    'wrap-anywhere',
    'text-dads-gray-800',
  ),
  p: 'sr-only',
  ol: 'm-0 flex list-none p-0',
  number: cn(
    'dads-step-navigation__number',
    'relative grid w-fit place-content-center',
    'rounded-full border-current bg-dads-white',
    'px-0.5 pb-0.5',
    'font-bold tracking-[0.02em]',
    '[text-decoration-thickness:inherit] [text-decoration:inherit]',
  ),
  title:
    'dads-step-navigation__title block font-bold tracking-[0.02em] [text-decoration-thickness:inherit]',
  step: cn(
    'dads-step-navigation__step',
    'relative box-border',
    'before:absolute before:-z-1 after:absolute after:-z-1 first:before:hidden last:after:hidden',
  ),
  a: cn(
    'underline decoration-1 underline-offset-3',
    'hover:decoration-3 focus-visible:shadow-none focus-visible:outline-none',
  ),
  description: 'dads-step-navigation__description mx-0 mb-0',
};
