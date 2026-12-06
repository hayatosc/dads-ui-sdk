import { cn } from '@dads-ui/styles/dads-cn';
import { focusOutline, focusHalo, focusSurface, linkHover, linkActive } from './presets.styles';

export const styles = {
  hiddenLabel: 'sr-only',
  root: cn(
    'dads-component-defaults',
    'flex gap-x-1 font-sans text-std-16N-170 text-solid-gray-800',
  ),
  label: `shrink-0 after:content-['：']`,
  list: 'm-0 p-0',
  item: 'inline wrap-break-word',
  link: cn(
    '[&:any-link]:text-blue-1000 [&:any-link]:underline',
    '[&:any-link]:decoration-1 [&:any-link]:underline-offset-3',
    linkHover,
    linkActive,
    focusOutline,
    focusSurface,
    focusHalo,
  ),
  separator: `before:content-['_'] after:content-['_']`,
  separatorIcon: cn('mx-0.25 inline-block size-3 align-middle', 'text-solid-gray-900'),
};
