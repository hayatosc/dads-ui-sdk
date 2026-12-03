import { cn } from 'cn';
import { focusOutline, focusHalo, focusSurface, styleHook } from './presets.styles';

export const styles = {
  root: cn(
    styleHook('dads-utility-link'),
    '[&:any-link]:block [&:any-link]:w-fit [&:any-link]:font-normal [&:any-link]:min-block-6',
    '[&:any-link]:font-dads [&:any-link]:text-base [&:any-link]:leading-[1.3]',
    '[&:any-link]:tracking-normal [&:any-link]:text-pretty [&:any-link]:no-underline',
    focusOutline,
    focusSurface,
    focusHalo,
  ),
  leadIcon: cn(
    styleHook('dads-utility-link__lead-icon'),
    'inline-block size-4 align-[-0.15em] text-dads-gray-900',
  ),
  label: cn(
    styleHook('dads-utility-link__label'),
    'text-dads-gray-800 underline decoration-1 underline-offset-3',
    '[.dads-utility-link:visited_&]:text-dads-gray-800',
    '[@media(hover:hover)]:[.dads-utility-link:hover_&]:text-dads-gray-800',
    '[@media(hover:hover)]:[.dads-utility-link:hover_&]:decoration-3',
    '[.dads-utility-link:active_&]:text-dads-gray-800',
    '[.dads-utility-link:active_&]:decoration-1',
  ),
  tailIcon: cn(
    styleHook('dads-utility-link__tail-icon'),
    'inline-block size-4 align-[-0.15em] text-dads-gray-900',
  ),
};
