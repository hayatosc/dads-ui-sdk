import { cn } from 'cn';
import type { ReactNode } from 'react';
import './dads-theme.css';

const sizes = {
  normal: {
    number: 'm-1 h-11 min-w-11 border-2 text-xl/normal',
    outline: 'outline-2',
    x: 'before:left-6.5 after:left-6.5',
    y: 'before:top-6.5 after:top-6.5',
    horizontalTitle: 'mt-6',
    verticalTitle: 'py-3',
    horizontalDesc: 'mt-2',
    verticalDesc: '-mt-1 pl-17',
  },
  small: {
    number: 'm-0.75 h-8 min-w-8 border text-base/normal',
    outline: 'outline',
    x: 'before:left-4.75 after:left-4.75',
    y: 'before:top-4.75 after:top-4.75',
    horizontalTitle: 'mt-4',
    verticalTitle: 'py-1.25',
    horizontalDesc: 'mt-1',
    verticalDesc: '-mt-px pl-13.5',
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

const stateLabels = {
  reached: '到達済み',
  completed: '完了',
  editing: '編集中',
  error: 'エラー',
  skipped: 'スキップされました',
};
type StepState = keyof typeof stateLabels;

export interface NavigationStep {
  id: string;
  title?: ReactNode;
  description?: ReactNode;
  state?: StepState;
  href?: string;
}

export interface StepNavigationProps {
  steps: readonly NavigationStep[];
  currentId: string;
  label?: string;
  summary?: string;
  orientation?: 'vertical' | 'horizontal';
  size?: 'normal' | 'small';
  className?: string;
}

function StepBadge({ state, small }: { state: StepState; small: boolean }) {
  return (
    <>
      {(state === 'completed' || state === 'editing' || state === 'error') && (
        <span
          className={cn(
            'dads-step-navigation__state-icon absolute rounded-full bg-dads-white [&>svg]:block [&>svg]:max-w-none',
            small
              ? '-top-2.25 left-[calc(50%+0.25rem)] [&>svg]:size-5'
              : '-top-2.5 left-[calc(50%+0.375rem)]',
            state === 'completed'
              ? 'forced-colors:[&_circle]:fill-[CanvasText] forced-colors:[&_path]:fill-[Canvas]'
              : 'forced-colors:[&_path]:fill-[CanvasText]',
          )}
        >
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24">
            {state === 'completed' ? (
              <>
                <circle cx="12" cy="12" r="12" fill="var(--color-neutral-solid-gray-600)" />
                <path
                  d="M10 17.5 19.8 8l-1.5-1.5-8.1 8-4.1-4L4.5 12l5.6 5.5Z"
                  fill="var(--color-neutral-white)"
                />
              </>
            ) : state === 'editing' ? (
              <path
                fill="currentColor"
                d="M5.8 20c-.5 0-1-.2-1.3-.5-.3-.4-.5-.8-.5-1.3V5.6c0-.5.2-.9.5-1.3.4-.3.8-.5 1.3-.5h8L12 5.6H5.8v12.6h12.6V12l1.8-1.8v8c0 .5-.2 1-.5 1.3-.4.3-.8.5-1.3.5H5.8Zm3.6-5.4v-3.8l8.3-8.3a1.8 1.8 0 0 1 2.5 0l1.3 1.3.4.6a1.7 1.7 0 0 1 0 1.3c-.1.3-.2.5-.4.6l-8.3 8.3H9.4Zm1.8-1.8h1.3l5.2-5.2L17 7l-.7-.7-5.2 5.2v1.3Z"
              />
            ) : (
              <path
                fill="currentColor"
                d="M1 21 12 2l11 19H1Zm3.5-2h15L12 6 4.5 19Zm7.5-1c.3 0 .5-.1.7-.3.2-.2.3-.4.3-.7a1 1 0 0 0-.3-.7 1 1 0 0 0-.7-.3 1 1 0 0 0-.7.3 1 1 0 0 0-.3.7c0 .3.1.5.3.7.2.2.4.3.7.3Zm-1-3h2v-5h-2v5Z"
              />
            )}
          </svg>
        </span>
      )}
      <span
        className={
          state === 'editing' || state === 'error'
            ? 'dads-step-navigation__state-label absolute inset-x-[-100%] top-[calc(100%+0.5rem)] mx-auto h-[1.2em] w-[4em] bg-dads-white text-center text-sm/[1.2] font-normal tracking-normal'
            : 'sr-only'
        }
      >
        {stateLabels[state]}
      </span>
    </>
  );
}

export function StepNavigation({
  steps,
  currentId,
  label = '手続きのステップ',
  summary,
  orientation = 'horizontal',
  size = 'normal',
  className = '',
}: StepNavigationProps) {
  const Root = steps.some((step) => step.href) ? 'nav' : 'section';
  const horizontal = orientation === 'horizontal';
  const variant = sizes[size];
  const headerClass = cn(
    'dads-step-navigation__header group/step block border-0 bg-transparent p-0 text-inherit [font:inherit] text-pretty',
    horizontal ? 'w-full text-center' : 'relative flex items-baseline gap-4 text-left',
  );
  const index = steps.findIndex((step) => step.id === currentId);
  return (
    <Root
      aria-label={label}
      className={cn(
        'dads-step-navigation isolate font-dads text-base/[1.7] font-normal tracking-[0.02em] wrap-anywhere text-dads-gray-800',
        horizontal && 'overflow-x-auto py-1.5',
        className,
      )}
      data-size={size}
      data-orientation={orientation}
    >
      <p className="sr-only">
        {summary ??
          (index >= 0
            ? `全${steps.length}ステップ中、現在は${index + 1}ステップ目`
            : `全${steps.length}ステップ`)}
      </p>
      <ol role="list" className={cn('m-0 flex list-none p-0', !horizontal && 'flex-col')}>
        {steps.map((step, i) => {
          const current = step.id === currentId;
          const state = step.state ?? (current ? 'reached' : undefined);
          const header = (
            <>
              <span className="sr-only">ステップ</span>
              <span
                className={cn(
                  'dads-step-navigation__number relative grid w-fit place-content-center rounded-full border-current bg-dads-white px-0.5 pb-0.5 font-bold tracking-[0.02em] [text-decoration:inherit] [text-decoration-thickness:inherit]',
                  variant.number,
                  horizontal ? 'mx-auto' : 'shrink-0',
                  state && numberStates[state],
                  current && [
                    'outline-dads-gray-800 outline-offset-2 ring-2 ring-dads-white',
                    variant.outline,
                  ],
                  step.href &&
                    'group-focus-visible/step:outline-4 group-focus-visible/step:outline-offset-2 group-focus-visible/step:outline-dads-black group-focus-visible/step:ring-2 group-focus-visible/step:ring-dads-yellow-300',
                  step.href &&
                    (state === 'skipped'
                      ? 'group-hover/step:border-2'
                      : 'group-hover/step:outline group-hover/step:outline-dads-gray-800'),
                )}
              >
                {i + 1}
                {state && <StepBadge state={state} small={size === 'small'} />}
              </span>
              {step.title && (
                <span
                  className={cn(
                    'dads-step-navigation__title block font-bold tracking-[0.02em] [text-decoration-thickness:inherit]',
                    size === 'small' ? 'text-base/[1.7]' : 'text-lg/[1.6]',
                    horizontal ? variant.horizontalTitle : variant.verticalTitle,
                  )}
                >
                  {step.title}
                </span>
              )}
            </>
          );
          return (
            <li
              className={cn(
                'dads-step-navigation__step relative box-border before:absolute before:-z-1 after:absolute after:-z-1 first:before:hidden last:after:hidden',
                horizontal
                  ? 'w-80 min-w-40 px-4 before:right-1/2 before:w-1/2 before:border-b after:left-1/2 after:w-1/2 after:border-b'
                  : 'flex-1 pb-6 last:pb-0 before:top-0 before:h-8 before:border-r after:top-8 after:bottom-0 after:border-r',
                horizontal ? variant.y : variant.x,
              )}
              key={step.id}
              data-state={state}
              aria-current={current ? 'step' : undefined}
              data-first={i === 0 || undefined}
              data-last={i === steps.length - 1 || undefined}
            >
              {step.href ? (
                <a
                  className={cn(
                    headerClass,
                    'underline decoration-1 underline-offset-3 hover:decoration-3 focus-visible:outline-none focus-visible:shadow-none',
                  )}
                  href={step.href}
                >
                  {header}
                </a>
              ) : (
                <span className={headerClass}>{header}</span>
              )}
              {step.description && (
                <p
                  className={cn(
                    'dads-step-navigation__description mx-0 mb-0',
                    horizontal ? ['text-center', variant.horizontalDesc] : variant.verticalDesc,
                  )}
                >
                  {step.description}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </Root>
  );
}
