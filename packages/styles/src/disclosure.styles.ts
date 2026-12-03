import { cn } from 'cn';
import {
  focusOutline,
  focusHalo,
  focusSurface,
  styleHook,
  linkHover,
  linkActive,
} from './presets.styles';

export const styles = {
  summary: cn(
    styleHook('dads-disclosure__summary'),
    'flex w-fit cursor-default list-none items-baseline justify-start gap-2',
    'hover:underline hover:underline-offset-3',
    focusOutline,
    focusSurface,
    focusHalo,
    `[&::marker]:dads-content-empty`,
    '[&::-webkit-details-marker]:hidden',
  ),
  icon: cn(
    styleHook('dads-disclosure__icon'),
    'relative top-1.5 -mt-1.5 mb-1.5 shrink-0 text-dads-key-1000',
    'forced-colors:text-inherit',
    '[.dads-disclosure[open]>summary>&]:rotate-180',
  ),
  iconCircle: styleHook(
    'dads-disclosure__icon-circle',
    String.raw`[@media(hover:hover)]:[.dads-disclosure\_\_summary:hover_&]:fill-[Canvas]`,
  ),
  iconTriangle: styleHook(
    'dads-disclosure__icon-triangle',
    String.raw`[@media(hover:hover)]:[.dads-disclosure\_\_summary:hover_&]:fill-current`,
  ),
  content: styleHook('dads-disclosure__content', 'mx-0 mt-6 mb-0 ps-8'),
  backLink: cn(
    styleHook('dads-disclosure__back-link'),
    '[&:any-link]:flex [&:any-link]:w-fit [&:any-link]:items-start [&:any-link]:gap-1.5',
    '[&:any-link]:text-dads-blue-1000 [&:any-link]:underline',
    '[&:any-link]:decoration-1 [&:any-link]:underline-offset-3',
    '[&:any-link]:[text-spacing-trim:trim-start]',
    linkHover,
    linkActive,
    focusOutline,
    focusSurface,
    focusHalo,
  ),
  backLinkIcon: styleHook('dads-disclosure__back-link-icon', 'mt-[calc((1lh-1.5rem)/2)] shrink-0'),
};

export const parts = {
  root: styleHook('dads-disclosure'),
};
