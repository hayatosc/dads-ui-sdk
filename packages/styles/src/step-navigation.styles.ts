import { styleHook, bodyTypography } from './presets.styles';
import { cn } from 'cn';

export type StepState = keyof typeof numberStates;

const badgeStyles = {
  size: {
    small: 'inset-s-[calc(50%+0.25rem)] -top-2.25 [&>svg]:size-5',
    normal: 'inset-s-[calc(50%+0.375rem)] -top-2.5',
  },
  color: {
    complete: 'forced-colors:[&_circle]:fill-[CanvasText] forced-colors:[&_path]:fill-[Canvas]',
    other: 'forced-colors:[&_path]:fill-[CanvasText]',
  },
  visibleLabel: cn(
    styleHook('dads-step-navigation__state-label'),
    'absolute -inset-x-full top-[calc(100%+0.5rem)] mx-auto h-[1.2em] w-[4em]',
    'bg-dads-white text-center text-sm/[1.2] font-normal tracking-normal',
  ),
  hiddenLabel: 'sr-only',
  hover: {
    skipped: 'group-hover/step:border-2',
    other: 'group-hover/step:outline group-hover/step:outline-dads-gray-800',
  },
};

export function stepBadgeClasses(state: StepState, small: boolean) {
  const size = small ? 'small' : 'normal';
  const color = state === 'completed' ? 'complete' : 'other';
  return {
    icon: cn(parts.stateIcon, badgeStyles.size[size], badgeStyles.color[color]),
    label:
      state === 'editing' || state === 'error' ? badgeStyles.visibleLabel : badgeStyles.hiddenLabel,
  };
}

export function stepNavigationClasses(
  size: keyof typeof sizes,
  orientation: 'horizontal' | 'vertical',
  className?: string,
) {
  const variant = sizes[size];
  const layout = orientations[orientation];
  const header = cn(parts.header, layout.header);
  return {
    root: cn(parts.root, layout.root, className),
    header,
    link: cn(header, parts.a),
    summary: parts.p,
    list: cn(parts.ol, layout.list),
    title: cn(parts.title, variant.title, variant[orientation].title),
    description: cn(parts.description, layout.description, variant[orientation].description),
    step: cn(parts.step, layout.step, variant[orientation].step),
    number: (state: StepState | undefined, current: boolean, linked: boolean) => {
      const hover = state === 'skipped' ? 'skipped' : 'other';
      return cn(
        parts.number,
        variant.number,
        layout.number,
        state && numberStates[state],
        current && [
          'ring-2 ring-dads-white outline-offset-2 outline-dads-gray-800',
          variant.outline,
        ],
        linked && linkedNumberFocus,
        linked && badgeStyles.hover[hover],
      );
    },
  };
}

const linkedNumberFocus = cn(
  'group-focus-visible/step:ring-2 group-focus-visible/step:ring-dads-yellow-300',
  'group-focus-visible/step:outline-4 group-focus-visible/step:outline-offset-2',
  'group-focus-visible/step:outline-dads-black',
);

const orientations = {
  horizontal: {
    root: 'overflow-x-auto py-1.5',
    header: 'w-full text-center',
    list: '',
    description: 'text-center',
    step: cn(
      'w-80 min-w-40 px-4',
      'before:inset-e-1/2 before:w-1/2 before:border-b after:inset-s-1/2 after:w-1/2 after:border-b',
    ),
    number: 'mx-auto',
  },
  vertical: {
    root: '',
    header: 'relative flex items-baseline gap-4 text-start',
    list: 'flex-col',
    description: '',
    step: cn(
      'flex-1 pb-6 last:pb-0',
      'before:top-0 before:h-8 before:border-e after:top-8 after:bottom-0 after:border-e',
    ),
    number: 'shrink-0',
  },
};

const sizes = {
  normal: {
    number: 'm-1 h-11 min-w-11 border-2 text-xl/normal',
    outline: 'outline-2',
    title: 'text-lg/[1.6]',
    horizontal: { step: 'before:top-6.5 after:top-6.5', title: 'mt-6', description: 'mt-2' },
    vertical: {
      step: 'before:inset-s-6.5 after:inset-s-6.5',
      title: 'py-3',
      description: '-mt-1 ps-17',
    },
  },
  small: {
    number: 'm-0.75 h-8 min-w-8 border text-base/normal',
    outline: 'outline',
    title: 'text-base/[1.7]',
    horizontal: { step: 'before:top-4.75 after:top-4.75', title: 'mt-4', description: 'mt-1' },
    vertical: {
      step: 'before:inset-s-4.75 after:inset-s-4.75',
      title: 'py-1.25',
      description: '-mt-px ps-13.5',
    },
  },
};

const numberStates = {
  reached: cn(
    'border-dads-gray-800 bg-dads-gray-800 text-dads-white',
    'forced-colors:bg-[CanvasText] forced-colors:text-[Canvas] forced-colors:forced-color-adjust-none',
  ),
  completed: 'bg-dads-gray-50',
  editing: '',
  error: 'text-dads-error-1',
  skipped: 'border border-dashed',
};

const parts = {
  stateIcon: cn(
    styleHook('dads-step-navigation__state-icon'),
    'absolute',
    'rounded-full bg-dads-white',
    '[&>svg]:block [&>svg]:max-w-none',
  ),
  header: cn(
    styleHook('dads-step-navigation__header', 'group/step'),
    'block',
    'border-0 bg-transparent',
    'p-0',
    'text-inherit',
    '[font:inherit]',
    'text-pretty',
  ),
  root: cn(
    styleHook('dads-step-navigation'),
    'isolate',
    bodyTypography,
    'wrap-anywhere',
    'text-dads-gray-800',
  ),
  p: 'sr-only',
  ol: 'm-0 flex list-none p-0',
  number: cn(
    styleHook('dads-step-navigation__number'),
    'relative grid w-fit place-content-center',
    'rounded-full border-current bg-dads-white',
    'px-0.5 pb-0.5',
    'font-bold tracking-[0.02em]',
    '[text-decoration-thickness:inherit] [text-decoration:inherit]',
  ),
  title: styleHook(
    'dads-step-navigation__title',
    'block font-bold tracking-[0.02em] [text-decoration-thickness:inherit]',
  ),
  step: cn(
    styleHook('dads-step-navigation__step'),
    'relative box-border',
    'before:absolute before:-z-1 after:absolute after:-z-1 first:before:hidden last:after:hidden',
  ),
  a: cn(
    'underline decoration-1 underline-offset-3',
    'hover:decoration-3 focus-visible:shadow-none focus-visible:outline-none',
  ),
  description: styleHook('dads-step-navigation__description', 'mx-0 mb-0'),
};
