import { cn } from '@dads-ui/styles/dads-cn';
import { focusOutline, focusHalo, focusSurface } from './presets.styles';

export const styles = {
  root: cn(
    'dads-component-defaults',
    '[&:any-link]:block [&:any-link]:w-fit [&:any-link]:font-normal [&:any-link]:min-block-6',
    '[&:any-link]:font-dads [&:any-link]:text-base [&:any-link]:leading-[1.3]',
    '[&:any-link]:tracking-normal [&:any-link]:text-pretty [&:any-link]:no-underline',
    focusOutline,
    focusSurface,
    focusHalo,
  ),
  leadIcon: cn('inline-block size-4 align-[-0.15em] text-dads-gray-900'),
  label: cn(
    'text-dads-gray-800 underline decoration-1 underline-offset-3',
    '[a:visited_&]:text-dads-gray-800',
    '[@media(hover:hover)]:[a:hover_&]:text-dads-gray-800',
    '[@media(hover:hover)]:[a:hover_&]:decoration-3',
    '[a:active_&]:text-dads-gray-800',
    '[a:active_&]:decoration-1',
  ),
  tailIcon: cn('inline-block size-4 align-[-0.15em] text-dads-gray-900'),
};
