import { cn } from 'cn';
import {
  focusOutline,
  focusHalo,
  focusSurface,
  styleHook,
  linkHover,
  linkActive,
  trackedFont,
} from './presets.styles';

export const styles = {
  hiddenLabel: 'sr-only',
  root: cn(
    styleHook('dads-breadcrumb'),
    'flex gap-x-1 text-base/[1.7] font-normal text-dads-gray-800',
    trackedFont,
  ),
  label: styleHook('dads-breadcrumb__label', `shrink-0 after:content-['：']`),
  list: styleHook('dads-breadcrumb__list', 'm-0 p-0'),
  item: styleHook('dads-breadcrumb__item', 'inline wrap-break-word'),
  link: cn(
    styleHook('dads-breadcrumb__link'),
    '[&:any-link]:text-dads-blue-1000 [&:any-link]:underline',
    '[&:any-link]:decoration-1 [&:any-link]:underline-offset-3',
    linkHover,
    linkActive,
    focusOutline,
    focusSurface,
    focusHalo,
  ),
  separator: styleHook('dads-breadcrumb__separator', `before:content-['_'] after:content-['_']`),
  separatorIcon: cn(
    styleHook('dads-breadcrumb__separator-icon'),
    'mx-0.25 inline-block size-3 align-middle',
    'text-dads-gray-900',
  ),
};
