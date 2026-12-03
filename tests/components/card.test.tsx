import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { CardContent } from '@dads-ui/react/card';

test.each([
  ['[&>*]:min-w-8', '32px'],
  ['*:min-w-8', '0px'],
])('CardContent preserves selector priority for %s', async (override, minWidth) => {
  const screen = await render(
    <CardContent className={override}>
      <div>Card child</div>
    </CardContent>,
  );
  await expect.element(screen.getByText('Card child')).toHaveStyle({ minWidth });
});
