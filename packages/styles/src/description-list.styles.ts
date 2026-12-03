import { styleHook } from './presets.styles';
import { cn } from 'cn';

export const styles = {
  root: cn(
    styleHook('dads-description-list'),
    'my-4 grid gap-x-0 gap-y-2 wrap-anywhere',
    '[&_dt]:font-bold',
    '[&[data-marker=bullet]_dt]:ms-8 [&[data-marker=bullet]_dt]:list-item [&[data-marker=bullet]_dt]:list-disc',
    '[&[data-marker=custom]_dt>span:first-child]:inline-block [&[data-marker=custom]_dt>span:first-child]:min-w-8',
    '[&_dd]:ms-8',
  ),
};
